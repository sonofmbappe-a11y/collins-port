import React, { useState, useEffect, useCallback } from 'react';
import {
  ArrowLeft,
  LogOut,
  Plus,
  Pencil,
  Trash2,
  RefreshCw,
  Mail,
  Copy,
  Check,
} from 'lucide-react';
import {
  Article,
  ArticleCategory,
  Inquiry,
  InquiryStatus,
  Project,
  ProjectCategory,
  SiteProfile,
} from '../types';
import { sanitizeHref, sanitizeMailto, sanitizePhoneHref, sanitizeWhatsAppHref } from '../utils/safeUrl';
import {
  ADMIN_EMAIL,
  auth,
  collection,
  db,
  deleteDoc,
  doc,
  EmailAuthProvider,
  getDocs,
  googleProvider,
  handleFirestoreError,
  limit,
  onAuthStateChanged,
  OperationType,
  orderBy,
  query,
  reauthenticateWithCredential,
  sendEmailVerification,
  sendPasswordResetEmail,
  serverTimestamp,
  setDoc,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateDoc,
  updatePassword,
  type User,
} from '../firebase';
import { INITIAL_ARTICLES, INITIAL_PROJECTS } from '../data/mockData';

interface AdminCMSViewProps {
  profile: SiteProfile;
  onExitToSite: () => void;
  onDataChanged: () => Promise<void>;
  onToast: (message: string) => void;
}

type AdminTab = 'inquiries' | 'projects' | 'articles' | 'profile';

const slugify = (val: string) =>
  val
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 120) || 'item';

const normalizeUrlInput = (raw: string): string => {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) return trimmed;
  if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed)) return trimmed;
  // Auto-prepend https:// for bare domains like "github.com/username"
  if (/^[a-zA-Z0-9-]+(\.[a-zA-Z0-9-]+)+(\/[^\s]*)?$/.test(trimmed)) {
    return `https://${trimmed}`;
  }
  return trimmed;
};

export const AdminCMSView: React.FC<AdminCMSViewProps> = ({
  profile,
  onExitToSite,
  onDataChanged,
  onToast,
}) => {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isEmailVerified, setIsEmailVerified] = useState(false);
  const [authError, setAuthError] = useState('');
  const [authNotice, setAuthNotice] = useState('');
  const [signingIn, setSigningIn] = useState(false);
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [sendingReset, setSendingReset] = useState(false);
  const [sendingVerify, setSendingVerify] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordStatus, setPasswordStatus] = useState<{ type: 'error' | 'success'; text: string } | null>(null);
  const [updatingPassword, setUpdatingPassword] = useState(false);
  const [copiedUid, setCopiedUid] = useState(false);
  const isInIframe = (() => {
    try {
      return typeof window !== 'undefined' && window.self !== window.top;
    } catch {
      return true;
    }
  })();

  const [tab, setTab] = useState<AdminTab>('inquiries');
  const [loading, setLoading] = useState(false);
  const [actionError, setActionError] = useState('');

  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [articles, setArticles] = useState<Article[]>([]);

  // Project editor state
  const [editingProjectId, setEditingProjectId] = useState<string | null>(null);
  const [projTitle, setProjTitle] = useState('');
  const [projCategory, setProjCategory] = useState<ProjectCategory>('Cyber Security');
  const [projYear, setProjYear] = useState(String(new Date().getFullYear()));
  const [projRole, setProjRole] = useState('');
  const [projSummary, setProjSummary] = useState('');
  const [projChallenge, setProjChallenge] = useState('');
  const [projSolution, setProjSolution] = useState('');
  const [projOutcomes, setProjOutcomes] = useState('');
  const [projStack, setProjStack] = useState('');
  const [projImageUrl, setProjImageUrl] = useState('');
  const [projGithubUrl, setProjGithubUrl] = useState('');
  const [projLiveUrl, setProjLiveUrl] = useState('');
  const [projFeatured, setProjFeatured] = useState(false);
  const [projOrder, setProjOrder] = useState('1');
  const [showProjectForm, setShowProjectForm] = useState(false);

  // Article editor state
  const [editingArticleId, setEditingArticleId] = useState<string | null>(null);
  const [artTitle, setArtTitle] = useState('');
  const [artCategory, setArtCategory] = useState<ArticleCategory>('Cyber Security');
  const [artDateLabel, setArtDateLabel] = useState('April 2026');
  const [artReadTime, setArtReadTime] = useState('5 min read');
  const [artSummary, setArtSummary] = useState('');
  const [artBody, setArtBody] = useState('');
  const [artImageUrl, setArtImageUrl] = useState('');
  const [artPublished, setArtPublished] = useState(true);
  const [artOrder, setArtOrder] = useState('1');
  const [showArticleForm, setShowArticleForm] = useState(false);

  // Profile editor state
  const [profForm, setProfForm] = useState<SiteProfile>(profile);
  const [profileStatus, setProfileStatus] = useState<{ type: 'error' | 'success'; text: string } | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setProfForm(profile);
  }, [profile]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setIsEmailVerified(Boolean(currentUser?.emailVerified));
      setAuthReady(true);
    });
    return unsub;
  }, []);

  const isAdmin =
    Boolean(user) &&
    user?.email?.toLowerCase() === ADMIN_EMAIL &&
    isEmailVerified;

  const loadAll = useCallback(async () => {
    if (!isAdmin) return;
    setLoading(true);
    setActionError('');
    try {
      const [inqSnap, projSnap, artSnap] = await Promise.all([
        getDocs(query(collection(db, 'inquiries'), orderBy('createdAt', 'desc'), limit(50))),
        getDocs(query(collection(db, 'projects'), orderBy('order', 'asc'), limit(50))),
        getDocs(query(collection(db, 'articles'), orderBy('order', 'asc'), limit(50))),
      ]);

      setInquiries(inqSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Inquiry, 'id'>) })));
      setProjects(projSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Project, 'id'>) })));
      setArticles(artSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Article, 'id'>) })));
    } catch (error) {
      const detail = error instanceof Error ? error.message : String(error);
      try {
        handleFirestoreError(error, OperationType.LIST, 'admin-dashboard');
      } catch {
        setActionError(`Unable to load records from Firestore (${detail}).`);
      }
    } finally {
      setLoading(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    if (isAdmin) {
      loadAll();
    }
  }, [isAdmin, loadAll]);

  const formatAuthError = (error: unknown): string => {
    const code =
      typeof error === 'object' && error !== null && 'code' in error
        ? String((error as { code?: unknown }).code)
        : '';
    const message = error instanceof Error ? error.message : 'Sign-in was cancelled or failed.';

    if (code === 'auth/unauthorized-domain') {
      const host = window.location.hostname || 'this domain';
      return `Domain "${host}" is not authorized for Firebase sign-in. Add it in Firebase Console → Authentication → Settings → Authorized domains.`;
    }
    if (code === 'auth/operation-not-allowed') {
      return 'Email/Password sign-in is not enabled yet. Enable it in Firebase Console → Authentication → Sign-in method → Email/Password.';
    }
    if (
      code === 'auth/invalid-credential' ||
      code === 'auth/wrong-password' ||
      code === 'auth/user-not-found'
    ) {
      return 'Invalid email or password. If you have not created your password yet, set it in Firebase Console or use Forgot password.';
    }
    if (code === 'auth/invalid-email') {
      return 'Please enter a valid email address.';
    }
    if (code === 'auth/too-many-requests') {
      return 'Too many attempts. Please wait a moment before trying again.';
    }
    if (code === 'auth/popup-closed-by-user') {
      return 'Google sign-in popup was closed before completing. Use email and password below instead.';
    }
    if (code === 'auth/popup-blocked') {
      return 'Google sign-in popup was blocked by your browser. Use email and password below or allow popups.';
    }
    if (code === 'auth/requires-recent-login') {
      return 'Please sign out and sign back in before changing your password.';
    }
    if (code === 'auth/weak-password') {
      return 'Please choose a stronger password (at least 8 characters).';
    }
    return message;
  };

  const handleSignIn = async () => {
    setSigningIn(true);
    setAuthError('');
    setAuthNotice('');
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error: unknown) {
      const code =
        typeof error === 'object' && error !== null && 'code' in error
          ? String((error as { code?: unknown }).code)
          : '';
      if (isInIframe && (code === 'auth/popup-closed-by-user' || code === 'auth/popup-blocked')) {
        setAuthError(
          'Google sign-in popups are blocked inside this preview frame. Click "Open in new browser tab" below or use Email & Password.'
        );
      } else {
        setAuthError(formatAuthError(error));
      }
    } finally {
      setSigningIn(false);
    }
  };

  const handleEmailSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = loginEmail.trim();
    if (!cleanEmail || !loginPassword) {
      setAuthError('Enter both your email and password.');
      return;
    }
    setSigningIn(true);
    setAuthError('');
    setAuthNotice('');
    try {
      await signInWithEmailAndPassword(auth, cleanEmail, loginPassword);
      setLoginPassword('');
    } catch (error: unknown) {
      setAuthError(formatAuthError(error));
    } finally {
      setSigningIn(false);
    }
  };

  const handlePasswordReset = async () => {
    const cleanEmail = loginEmail.trim();
    if (!cleanEmail) {
      setAuthError('Enter your email address first to receive a password reset link.');
      return;
    }
    setSendingReset(true);
    setAuthError('');
    setAuthNotice('');
    try {
      await sendPasswordResetEmail(auth, cleanEmail);
      setAuthNotice('If an account exists for that email, a password reset link has been sent.');
    } catch (error: unknown) {
      setAuthError(formatAuthError(error));
    } finally {
      setSendingReset(false);
    }
  };

  const handleSendVerification = async () => {
    if (!user) return;
    setSendingVerify(true);
    setAuthError('');
    setAuthNotice('');
    try {
      await sendEmailVerification(user);
      setAuthNotice(
        `Verification request sent to ${user.email}. Check your Gmail Spam, Junk, and All Mail folders for noreply@boreal-splice-2lhpf.firebaseapp.com, click the link, then click Refresh status.`
      );
    } catch (error: unknown) {
      setAuthError(formatAuthError(error));
    } finally {
      setSendingVerify(false);
    }
  };

  const handleCopyUid = async () => {
    if (!user?.uid) return;
    try {
      await navigator.clipboard.writeText(user.uid);
      setCopiedUid(true);
      window.setTimeout(() => setCopiedUid(false), 2500);
    } catch {
      setAuthNotice('Could not copy automatically. Please select your UID below.');
    }
  };

  const handleRefreshVerification = async () => {
    if (!user) return;
    setAuthError('');
    setAuthNotice('');
    try {
      await user.reload();
      await user.getIdToken(true);
      const verified = Boolean(auth.currentUser?.emailVerified);
      setIsEmailVerified(verified);
      setUser(auth.currentUser);
      if (!verified) {
        setAuthNotice('Email is not verified yet. Please click the verification link in your inbox first.');
      }
    } catch (error: unknown) {
      setAuthError(formatAuthError(error));
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordStatus(null);
    if (!user || !user.email) return;
    if (newPassword.length < 8) {
      setPasswordStatus({ type: 'error', text: 'New password must be at least 8 characters.' });
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordStatus({ type: 'error', text: 'New passwords do not match.' });
      return;
    }
    if (!currentPassword) {
      setPasswordStatus({ type: 'error', text: 'Enter your current password to confirm.' });
      return;
    }

    setUpdatingPassword(true);
    try {
      const credential = EmailAuthProvider.credential(user.email, currentPassword);
      await reauthenticateWithCredential(user, credential);
      await updatePassword(user, newPassword);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setPasswordStatus({ type: 'success', text: 'Password updated successfully.' });
      onToast('Password updated.');
    } catch (error: unknown) {
      setPasswordStatus({ type: 'error', text: formatAuthError(error) });
    } finally {
      setUpdatingPassword(false);
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    onToast('Signed out.');
  };

  const handleInquiryStatus = async (id: string, status: InquiryStatus) => {
    setActionError('');
    try {
      await updateDoc(doc(db, 'inquiries', id), { status });
      setInquiries((prev) => prev.map((i) => (i.id === id ? { ...i, status } : i)));
      onToast('Message status updated.');
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.UPDATE, `inquiries/${id}`);
      } catch {
        setActionError('Could not update message status.');
      }
    }
  };

  const handleDeleteInquiry = async (id: string) => {
    setActionError('');
    try {
      await deleteDoc(doc(db, 'inquiries', id));
      setInquiries((prev) => prev.filter((i) => i.id !== id));
      onToast('Message deleted.');
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.DELETE, `inquiries/${id}`);
      } catch {
        setActionError('Could not delete message.');
      }
    }
  };

  const openNewProject = () => {
    setEditingProjectId(null);
    setProjTitle('');
    setProjCategory('Cyber Security');
    setProjYear(String(new Date().getFullYear()));
    setProjRole('Creator & Developer');
    setProjSummary('');
    setProjChallenge('');
    setProjSolution('');
    setProjOutcomes('');
    setProjStack('');
    setProjImageUrl('');
    setProjGithubUrl('');
    setProjLiveUrl('');
    setProjFeatured(false);
    setProjOrder(String(projects.length + 1));
    setShowProjectForm(true);
  };

  const openEditProject = (p: Project) => {
    setEditingProjectId(p.id);
    setProjTitle(p.title);
    setProjCategory(p.category);
    setProjYear(p.year);
    setProjRole(p.role);
    setProjSummary(p.summary);
    setProjChallenge(p.challenge);
    setProjSolution(p.solution);
    setProjOutcomes(p.outcomes.join('\n'));
    setProjStack(p.techStack.join(', '));
    setProjImageUrl(p.imageUrl || '');
    setProjGithubUrl(p.githubUrl || '');
    setProjLiveUrl(p.liveUrl || '');
    setProjFeatured(Boolean(p.featured));
    setProjOrder(String(p.order ?? 1));
    setShowProjectForm(true);
  };

  const handleSaveProject = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionError('');
    const title = projTitle.trim();
    if (!title || !projSummary.trim() || !projChallenge.trim() || !projSolution.trim()) {
      setActionError('Title, summary, challenge, and solution are required.');
      return;
    }

    const docId = editingProjectId || `${slugify(title)}-${Date.now().toString(36)}`;
    const slug = slugify(title);
    const outcomes = projOutcomes
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 8);
    const techStack = projStack
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 12);

    const rawImg = projImageUrl.trim();
    const rawGit = projGithubUrl.trim();
    const rawLive = projLiveUrl.trim();
    if ((rawImg && !sanitizeHref(rawImg)) || (rawGit && !sanitizeHref(rawGit)) || (rawLive && !sanitizeHref(rawLive))) {
      setActionError('URLs must start with https://, http://, or a single-slash relative path.');
      return;
    }

      const parsedOrder = Number(projOrder);
      const safeOrder = Number.isFinite(parsedOrder)
        ? Math.max(0, Math.min(9999, Math.round(parsedOrder)))
        : projects.length + 1;

      const basePayload = {
        title: title.slice(0, 120),
        slug,
        category: projCategory,
        year: projYear.trim().slice(0, 10) || '2026',
        role: (projRole.trim() || 'Developer').slice(0, 80),
        summary: projSummary.trim().slice(0, 320),
        challenge: projChallenge.trim().slice(0, 2000),
        solution: projSolution.trim().slice(0, 2000),
        outcomes,
        techStack,
        imageUrl: sanitizeHref(rawImg).slice(0, 500),
        githubUrl: sanitizeHref(rawGit).slice(0, 500),
        liveUrl: sanitizeHref(rawLive).slice(0, 500),
        featured: projFeatured,
        order: safeOrder,
        updatedAt: serverTimestamp(),
      };

    setSaving(true);
    try {
      if (editingProjectId) {
        await updateDoc(doc(db, 'projects', editingProjectId), basePayload);
        onToast('Project updated.');
      } else {
        await setDoc(doc(db, 'projects', docId), {
          ...basePayload,
          createdAt: serverTimestamp(),
        });
        onToast('Project published.');
      }
      setShowProjectForm(false);
      await loadAll();
      await onDataChanged();
    } catch (error) {
      try {
        handleFirestoreError(
          error,
          editingProjectId ? OperationType.UPDATE : OperationType.CREATE,
          `projects/${docId}`
        );
      } catch {
        setActionError('Could not save project. Check field lengths and permissions.');
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteProject = async (id: string) => {
    setActionError('');
    try {
      await deleteDoc(doc(db, 'projects', id));
      setProjects((prev) => prev.filter((p) => p.id !== id));
      await onDataChanged();
      onToast('Project deleted.');
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.DELETE, `projects/${id}`);
      } catch {
        setActionError('Could not delete project.');
      }
    }
  };

  const handleSeedProjects = async () => {
    setSaving(true);
    setActionError('');
    try {
      for (const p of INITIAL_PROJECTS) {
        await setDoc(doc(db, 'projects', p.id), {
          title: p.title,
          slug: p.slug,
          category: p.category,
          year: p.year,
          role: p.role,
          summary: p.summary,
          challenge: p.challenge,
          solution: p.solution,
          outcomes: p.outcomes,
          techStack: p.techStack,
          imageUrl: p.imageUrl || '',
          githubUrl: p.githubUrl || '',
          liveUrl: p.liveUrl || '',
          featured: p.featured,
          order: p.order,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      await loadAll();
      await onDataChanged();
      onToast('Starter projects saved to Firestore.');
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.WRITE, 'projects');
      } catch {
        setActionError('Could not initialize starter projects.');
      }
    } finally {
      setSaving(false);
    }
  };

  const openNewArticle = () => {
    setEditingArticleId(null);
    setArtTitle('');
    setArtCategory('Cyber Security');
    setArtDateLabel('April 2026');
    setArtReadTime('5 min read');
    setArtSummary('');
    setArtBody('');
    setArtImageUrl('');
    setArtPublished(true);
    setArtOrder(String(articles.length + 1));
    setShowArticleForm(true);
  };

  const openEditArticle = (a: Article) => {
    setEditingArticleId(a.id);
    setArtTitle(a.title);
    setArtCategory(a.category);
    setArtDateLabel(a.dateLabel);
    setArtReadTime(a.readTime);
    setArtSummary(a.summary);
    setArtBody(a.paragraphs.join('\n\n'));
    setArtImageUrl(a.imageUrl || '');
    setArtPublished(Boolean(a.published));
    setArtOrder(String(a.order ?? 1));
    setShowArticleForm(true);
  };

  const handleSaveArticle = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionError('');
    const title = artTitle.trim();
    const paragraphs = artBody
      .split(/\n\s*\n/)
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 25);

    if (!title || !artSummary.trim() || paragraphs.length === 0) {
      setActionError('Title, summary, and at least one paragraph are required.');
      return;
    }

    const rawArtImg = artImageUrl.trim();
    if (rawArtImg && !sanitizeHref(rawArtImg)) {
      setActionError('Image URL must start with https://, http://, or a single-slash relative path.');
      return;
    }

    const docId = editingArticleId || `${slugify(title)}-${Date.now().toString(36)}`;
    const parsedOrder = Number(artOrder);
    const safeOrder = Number.isFinite(parsedOrder)
      ? Math.max(0, Math.min(9999, Math.round(parsedOrder)))
      : articles.length + 1;

    const basePayload = {
      title: title.slice(0, 160),
      category: artCategory,
      dateLabel: (artDateLabel.trim() || '2026').slice(0, 40),
      readTime: (artReadTime.trim() || '5 min read').slice(0, 30),
      summary: artSummary.trim().slice(0, 360),
      paragraphs,
      imageUrl: sanitizeHref(rawArtImg).slice(0, 500),
      published: artPublished,
      order: safeOrder,
      updatedAt: serverTimestamp(),
    };

    setSaving(true);
    try {
      if (editingArticleId) {
        await updateDoc(doc(db, 'articles', editingArticleId), basePayload);
        onToast('Article updated.');
      } else {
        await setDoc(doc(db, 'articles', docId), {
          ...basePayload,
          createdAt: serverTimestamp(),
        });
        onToast('Article saved.');
      }
      setShowArticleForm(false);
      await loadAll();
      await onDataChanged();
    } catch (error) {
      try {
        handleFirestoreError(
          error,
          editingArticleId ? OperationType.UPDATE : OperationType.CREATE,
          `articles/${docId}`
        );
      } catch {
        setActionError('Could not save article. Check field lengths and permissions.');
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteArticle = async (id: string) => {
    setActionError('');
    try {
      await deleteDoc(doc(db, 'articles', id));
      setArticles((prev) => prev.filter((a) => a.id !== id));
      await onDataChanged();
      onToast('Article deleted.');
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.DELETE, `articles/${id}`);
      } catch {
        setActionError('Could not delete article.');
      }
    }
  };

  const handleSeedArticles = async () => {
    setSaving(true);
    setActionError('');
    try {
      for (const a of INITIAL_ARTICLES) {
        await setDoc(doc(db, 'articles', a.id), {
          title: a.title,
          category: a.category,
          dateLabel: a.dateLabel,
          readTime: a.readTime,
          summary: a.summary,
          paragraphs: a.paragraphs,
          imageUrl: a.imageUrl || '',
          published: a.published,
          order: a.order,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      await loadAll();
      await onDataChanged();
      onToast('Starter research notes saved to Firestore.');
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.WRITE, 'articles');
      } catch {
        setActionError('Could not initialize starter articles.');
      }
    } finally {
      setSaving(false);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionError('');
    setProfileStatus(null);
    const rawGithub = normalizeUrlInput(profForm.githubUrl || '');
    const rawLinkedin = normalizeUrlInput(profForm.linkedinUrl || '');
    const rawX = normalizeUrlInput(profForm.xUrl || '');
    const rawWebsite = normalizeUrlInput(profForm.websiteUrl || '');
    const rawPortrait = normalizeUrlInput(profForm.portraitUrl || '');
    const rawHeroPortrait = normalizeUrlInput(profForm.heroPortraitUrl || '');
    const rawPhone = (profForm.phone || '').trim();
    const rawWhatsapp = (profForm.whatsapp || '').trim();
    const normalizedWhatsapp = /^https?:\/\//i.test(rawWhatsapp) || /^wa\.me\//i.test(rawWhatsapp)
      ? normalizeUrlInput(rawWhatsapp)
      : rawWhatsapp;

    if (
      (rawGithub && !sanitizeHref(rawGithub)) ||
      (rawLinkedin && !sanitizeHref(rawLinkedin)) ||
      (rawX && !sanitizeHref(rawX)) ||
      (rawWebsite && !sanitizeHref(rawWebsite)) ||
      (rawPortrait && !sanitizeHref(rawPortrait)) ||
      (rawHeroPortrait && !sanitizeHref(rawHeroPortrait))
    ) {
      const msg = 'Profile URLs must be valid links (for example https://github.com/your-username) or start with /.';
      setActionError(msg);
      setProfileStatus({ type: 'error', text: msg });
      return;
    }

    if (rawPhone && !sanitizePhoneHref(rawPhone)) {
      const msg = 'Enter a valid phone number (7 to 20 digits, optional leading +).';
      setActionError(msg);
      setProfileStatus({ type: 'error', text: msg });
      return;
    }

    if (normalizedWhatsapp && !sanitizeWhatsAppHref(normalizedWhatsapp)) {
      const msg = 'WhatsApp must be a phone number (7 to 20 digits) or an https://wa.me/... link.';
      setActionError(msg);
      setProfileStatus({ type: 'error', text: msg });
      return;
    }

    const savedPayload = {
      fullName: profForm.fullName.trim().slice(0, 80),
      headline: profForm.headline.trim().slice(0, 160),
      tagline: profForm.tagline.trim().slice(0, 320),
      bio: profForm.bio.trim().slice(0, 2000),
      university: profForm.university.trim().slice(0, 160),
      degree: profForm.degree.trim().slice(0, 160),
      availability: profForm.availability.trim().slice(0, 120),
      email: profForm.email.trim().slice(0, 160),
      phone: rawPhone.slice(0, 40),
      whatsapp: normalizedWhatsapp.slice(0, 200),
      githubUrl: sanitizeHref(rawGithub).slice(0, 300),
      linkedinUrl: sanitizeHref(rawLinkedin).slice(0, 300),
      xUrl: sanitizeHref(rawX).slice(0, 300),
      websiteUrl: sanitizeHref(rawWebsite).slice(0, 300),
      location: profForm.location.trim().slice(0, 100),
      portraitUrl: sanitizeHref(rawPortrait).slice(0, 500),
      heroPortraitUrl: sanitizeHref(rawHeroPortrait).slice(0, 500),
      heroGreeting: (profForm.heroGreeting || '').trim().slice(0, 60),
      aboutIntro: (profForm.aboutIntro || '').trim().slice(0, 600),
      footerNote: (profForm.footerNote || '').trim().slice(0, 320),
      closingTitle: (profForm.closingTitle || '').trim().slice(0, 160),
    };

    setSaving(true);
    try {
      await setDoc(doc(db, 'siteConfig', 'profile'), {
        ...savedPayload,
        updatedAt: serverTimestamp(),
      });
      setProfForm(savedPayload);
      await onDataChanged();
      setProfileStatus({
        type: 'success',
        text: 'Saved to Firestore. Your changes are now live on the site.',
      });
      onToast('Profile saved.');
    } catch (error) {
      const detail = error instanceof Error ? error.message : String(error);
      try {
        handleFirestoreError(error, OperationType.WRITE, 'siteConfig/profile');
      } catch {
        const msg = `Could not save profile changes (${detail}).`;
        setActionError(msg);
        setProfileStatus({ type: 'error', text: msg });
      }
    } finally {
      setSaving(false);
    }
  };

  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#F6F4EF] flex items-center justify-center p-6">
        <p className="text-sm text-[#5C5F57]">Checking session...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-[#F6F4EF] flex items-center justify-center p-6">
        <div className="w-full max-w-md bg-white border border-[#DFDBD2] rounded-[3px] p-8 md:p-10 space-y-6">
          <div className="space-y-2">
            <p className="text-xs font-mono uppercase tracking-[0.06em] text-[#2C566E]">
              Administration
            </p>
            <h1 className="font-display text-3xl font-semibold text-[#151614]">
              Sign in to manage portfolio
            </h1>
            <p className="text-sm text-[#4A4C46] leading-relaxed">
              Restricted to the site administrator account. Public visitors do not need to sign in.
            </p>
          </div>

          {authError && (
            <div role="alert" className="p-3.5 border border-[#B91C1C]/30 bg-[#FEF2F2] text-xs text-[#991B1B] rounded-[2px] leading-relaxed">
              {authError}
            </div>
          )}

          {authNotice && (
            <div role="status" className="p-3.5 border border-[#4B5842]/35 bg-[#EAECE6] text-xs text-[#3D4A36] rounded-[2px] leading-relaxed">
              {authNotice}
            </div>
          )}

          <form onSubmit={handleEmailSignIn} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="admin-email" className="block text-xs font-semibold text-[#151614]">
                Email
              </label>
              <input
                id="admin-email"
                type="email"
                required
                autoComplete="email"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full px-3.5 py-2.5 bg-[#F6F4EF] border border-[#DFDBD2] text-sm text-[#151614] rounded-[2px] focus:outline-none focus:border-[#4B5842]"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="admin-password" className="block text-xs font-semibold text-[#151614]">
                  Password
                </label>
                <button
                  type="button"
                  onClick={handlePasswordReset}
                  disabled={sendingReset}
                  className="text-[11px] font-medium text-[#2C566E] hover:text-[#151614] transition-colors"
                >
                  {sendingReset ? 'Sending...' : 'Forgot password?'}
                </button>
              </div>
              <input
                id="admin-password"
                type="password"
                required
                autoComplete="current-password"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="Enter password"
                className="w-full px-3.5 py-2.5 bg-[#F6F4EF] border border-[#DFDBD2] text-sm text-[#151614] rounded-[2px] focus:outline-none focus:border-[#4B5842]"
              />
            </div>

            <button
              type="submit"
              disabled={signingIn}
              className="w-full py-3 px-4 bg-[#151614] text-[#F6F4EF] hover:bg-[#4B5842] disabled:opacity-60 text-sm font-medium rounded-[3px] transition-colors"
            >
              {signingIn ? 'Signing in...' : 'Sign in with email'}
            </button>
          </form>

          <div className="flex items-center gap-3 text-[11px] font-mono uppercase tracking-[0.06em] text-[#787A73]">
            <span className="h-px flex-1 bg-[#DFDBD2]" />
            <span>or</span>
            <span className="h-px flex-1 bg-[#DFDBD2]" />
          </div>

          <button
            type="button"
            onClick={handleSignIn}
            disabled={signingIn}
            className="w-full py-2.5 px-4 bg-[#FAF9F6] border border-[#DFDBD2] hover:border-[#151614] text-[#151614] disabled:opacity-60 text-sm font-medium rounded-[3px] transition-colors"
          >
            Sign in with Google
          </button>

          {isInIframe && (
            <a
              href="/admin.collins.admin"
              target="_blank"
              rel="noopener noreferrer"
              className="block text-center text-xs font-medium text-[#2C566E] hover:text-[#151614] underline underline-offset-4 transition-colors"
            >
              Open admin sign-in in a new browser tab (recommended for Google Sign-In)
            </a>
          )}

          <button
            type="button"
            onClick={onExitToSite}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5C5F57] hover:text-[#151614] transition-colors"
          >
            <ArrowLeft size={14} />
            <span>Back to portfolio</span>
          </button>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    const isUnverifiedOwner =
      user.email?.toLowerCase() === ADMIN_EMAIL && !isEmailVerified;

    return (
      <div className="min-h-screen bg-[#F6F4EF] flex items-center justify-center p-6">
        <div className="w-full max-w-md bg-white border border-[#DFDBD2] rounded-[3px] p-8 md:p-10 space-y-6">
          <div className="space-y-2">
            <p className={`text-xs font-mono uppercase tracking-[0.06em] ${isUnverifiedOwner ? 'text-[#2C566E]' : 'text-[#991B1B]'}`}>
              {isUnverifiedOwner ? 'Verification required' : 'Access denied'}
            </p>
            <h1 className="font-display text-2xl font-semibold text-[#151614]">
              {isUnverifiedOwner ? 'Verify your email address' : 'Account not authorized'}
            </h1>
            <p className="text-sm text-[#4A4C46] leading-relaxed">
              {isUnverifiedOwner
                ? `Signed in as ${user.email}. For security, Firestore rules require a verified email before opening the admin dashboard.`
                : <>Signed in as <span className="font-mono text-xs">{user.email}</span>. Only the verified portfolio owner account can access this dashboard.</>}
            </p>
          </div>

          {authError && (
            <div role="alert" className="p-3.5 border border-[#B91C1C]/30 bg-[#FEF2F2] text-xs text-[#991B1B] rounded-[2px]">
              {authError}
            </div>
          )}

          {authNotice && (
            <div role="status" className="p-3.5 border border-[#4B5842]/35 bg-[#EAECE6] text-xs text-[#3D4A36] rounded-[2px]">
              {authNotice}
            </div>
          )}

          {isUnverifiedOwner && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={handleSendVerification}
                  disabled={sendingVerify}
                  className="px-4 py-2.5 bg-[#2C566E] text-[#F6F4EF] hover:bg-[#151614] disabled:opacity-60 text-xs font-medium rounded-[3px] transition-colors"
                >
                  {sendingVerify ? 'Sending...' : 'Send verification email'}
                </button>
                <button
                  type="button"
                  onClick={handleRefreshVerification}
                  className="px-4 py-2.5 border border-[#DFDBD2] hover:border-[#151614] text-xs font-medium rounded-[3px] transition-colors"
                >
                  Refresh status
                </button>
              </div>

              <div className="p-3.5 bg-[#F6F4EF] border border-[#DFDBD2] rounded-[2px] space-y-2">
                <p className="text-[11px] font-medium text-[#4A4C46]">
                  Not seeing the email? Check Spam / All Mail for <span className="font-mono">noreply@boreal-splice-2lhpf.firebaseapp.com</span>, open this site in a full browser tab to sign in with Google, or copy your UID below:
                </p>
                <div className="flex items-center justify-between gap-2 bg-white border border-[#DFDBD2] rounded-[2px] px-2.5 py-1.5">
                  <code className="text-[11px] font-mono text-[#151614] truncate">{user.uid}</code>
                  <button
                    type="button"
                    onClick={handleCopyUid}
                    className="inline-flex items-center gap-1 text-[11px] font-medium text-[#2C566E] hover:text-[#151614] shrink-0"
                  >
                    {copiedUid ? <Check size={12} /> : <Copy size={12} />}
                    <span>{copiedUid ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          <div className="flex items-center gap-4 pt-2 border-t border-[#EAE7DF]">
            <button
              type="button"
              onClick={handleSignOut}
              className="px-4 py-2 bg-[#151614] text-[#F6F4EF] hover:bg-[#4B5842] text-xs font-medium rounded-[3px] transition-colors"
            >
              Sign out
            </button>
            <button
              type="button"
              onClick={onExitToSite}
              className="text-xs font-medium text-[#5C5F57] hover:text-[#151614]"
            >
              Back to portfolio
            </button>
          </div>
        </div>
      </div>
    );
  }

  const unreadCount = inquiries.filter((i) => i.status === 'unread').length;

  return (
    <div className="min-h-screen bg-[#F6F4EF] text-[#151614]">
      {/* Admin Top Bar */}
      <header className="border-b border-[#DFDBD2] bg-white sticky top-0 z-30">
        <div className="max-w-[1200px] mx-auto px-6 h-16 flex items-center justify-between gap-6">
          <div className="flex items-center gap-5 min-w-0">
            <button
              type="button"
              onClick={onExitToSite}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5C5F57] hover:text-[#151614] whitespace-nowrap shrink-0"
            >
              <ArrowLeft size={14} />
              <span>View site</span>
            </button>
            <span className="h-4 w-px bg-[#DFDBD2]" aria-hidden="true" />
            <h1 className="font-display text-lg font-medium text-[#151614] truncate">
              Portfolio Admin
            </h1>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <span className="hidden sm:inline text-xs font-mono text-[#5C5F57]">{user.email}</span>
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#DFDBD2] hover:border-[#151614] text-xs font-medium rounded-sm transition-colors"
            >
              <LogOut size={13} />
              <span>Sign out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-[1200px] mx-auto px-6 py-10 space-y-8">
        {/* Tabs & Refresh */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#DFDBD2] pb-4">
          <div role="tablist" className="flex flex-wrap items-center gap-1 p-1 bg-[#EAE7DF] rounded-sm w-fit">
            {(
              [
                { key: 'inquiries', label: unreadCount > 0 ? `Messages (${unreadCount})` : 'Messages' },
                { key: 'projects', label: 'Projects' },
                { key: 'articles', label: 'Research Notes' },
                { key: 'profile', label: 'Profile & Links' },
              ] as { key: AdminTab; label: string }[]
            ).map((item) => (
              <button
                key={item.key}
                type="button"
                role="tab"
                aria-selected={tab === item.key}
                onClick={() => setTab(item.key)}
                className={`px-3.5 py-2 text-xs font-medium rounded-xs transition-colors whitespace-nowrap ${
                  tab === item.key ? 'bg-white text-[#151614] shadow-xs' : 'text-[#5C5F57] hover:text-[#151614]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={loadAll}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3 py-2 border border-[#DFDBD2] bg-white hover:border-[#151614] text-xs font-medium rounded-sm transition-colors w-fit"
          >
            <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
            <span>Refresh</span>
          </button>
        </div>

        {actionError && (
          <div role="alert" className="p-4 border border-[#B91C1C]/30 bg-[#FEF2F2] text-sm text-[#991B1B] rounded-sm">
            {actionError}
          </div>
        )}

        {/* INQUIRIES TAB */}
        {tab === 'inquiries' && (
          <section className="space-y-4">
            {loading && inquiries.length === 0 ? (
              <p className="text-sm text-[#5C5F57] py-10">Loading messages...</p>
            ) : inquiries.length === 0 ? (
              <div className="bg-white border border-[#DFDBD2] rounded-sm p-12 text-center">
                <p className="text-sm text-[#4A4C46]">No contact messages have been submitted yet.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {inquiries.map((inq) => (
                  <article key={inq.id} className="bg-white border border-[#DFDBD2] rounded-sm p-6 space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-4 border-b border-[#EAE7DF]">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-[#5C5F57]">
                          <span>{inq.inquiryType}</span>
                          <span aria-hidden="true">·</span>
                          <span className={inq.status === 'unread' ? 'text-[#4B5842] font-medium' : ''}>
                            Status: {inq.status}
                          </span>
                        </div>
                        <h2 className="font-display text-xl font-medium text-[#151614]">{inq.subject}</h2>
                        <p className="text-xs text-[#4A4C46]">
                          {inq.name} ·{' '}
                          <a
                            href={sanitizeMailto(inq.email) || '#'}
                            className="inline-flex items-center gap-1 text-[#4B5842] hover:underline font-mono"
                          >
                            <Mail size={12} />
                            {inq.email}
                          </a>
                        </p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <select
                          aria-label="Update message status"
                          value={inq.status}
                          onChange={(e) => handleInquiryStatus(inq.id, e.target.value as InquiryStatus)}
                          className="px-2.5 py-1.5 bg-[#F6F4EF] border border-[#DFDBD2] text-xs rounded-sm focus:outline-none focus:border-[#4B5842]"
                        >
                          <option value="unread">Unread</option>
                          <option value="read">Read</option>
                          <option value="replied">Replied</option>
                          <option value="archived">Archived</option>
                        </select>
                        <button
                          type="button"
                          onClick={() => handleDeleteInquiry(inq.id)}
                          aria-label="Delete message"
                          className="p-2 text-[#5C5F57] hover:text-[#B91C1C] border border-[#DFDBD2] rounded-sm transition-colors"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>

                    <p className="text-sm text-[#2C2B28] leading-relaxed whitespace-pre-wrap">
                      {inq.message}
                    </p>
                  </article>
                ))}
              </div>
            )}
          </section>
        )}

        {/* PROJECTS TAB */}
        {tab === 'projects' && (
          <section className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <p className="text-sm text-[#5C5F57]">
                {projects.length === 0
                  ? 'Firestore has no saved projects yet. Public visitors see the starter portfolio items until you add or import projects.'
                  : `${projects.length} project(s) stored in Firestore.`}
              </p>
              <div className="flex items-center gap-3">
                {projects.length === 0 && (
                  <button
                    type="button"
                    onClick={handleSeedProjects}
                    disabled={saving}
                    className="px-4 py-2 border border-[#151614] text-[#151614] hover:bg-[#151614] hover:text-[#F6F4EF] text-xs font-medium rounded-sm transition-colors"
                  >
                    Import starter projects
                  </button>
                )}
                <button
                  type="button"
                  onClick={openNewProject}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#151614] text-[#F6F4EF] hover:bg-[#4B5842] text-xs font-medium rounded-sm transition-colors"
                >
                  <Plus size={14} />
                  <span>Add project</span>
                </button>
              </div>
            </div>

            {showProjectForm && (
              <form onSubmit={handleSaveProject} className="bg-white border border-[#DFDBD2] rounded-sm p-6 md:p-8 space-y-5">
                <h2 className="font-display text-2xl font-medium">
                  {editingProjectId ? 'Edit project' : 'New project'}
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="space-y-1.5">
                    <label className="block text-xs font-medium">Title</label>
                    <input required maxLength={120} value={projTitle} onChange={(e) => setProjTitle(e.target.value)} className="w-full px-3 py-2 bg-[#F6F4EF] border border-[#DFDBD2] text-sm rounded-sm focus:outline-none focus:border-[#4B5842]" />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="block text-xs font-medium">Category</label>
                      <select value={projCategory} onChange={(e) => setProjCategory(e.target.value as ProjectCategory)} className="w-full px-3 py-2 bg-[#F6F4EF] border border-[#DFDBD2] text-sm rounded-sm focus:outline-none focus:border-[#4B5842]">
                        <option value="Cyber Security">Cyber Security</option>
                        <option value="Web Development">Web Development</option>
                        <option value="Systems">Systems</option>
                      </select>
                    </div>
                    <div className="space-y-1.5">
                      <label className="block text-xs font-medium">Year</label>
                      <input required maxLength={10} value={projYear} onChange={(e) => setProjYear(e.target.value)} className="w-full px-3 py-2 bg-[#F6F4EF] border border-[#DFDBD2] text-sm rounded-sm focus:outline-none focus:border-[#4B5842]" />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="space-y-1.5">
                    <label className="block text-xs font-medium">Role</label>
                    <input required maxLength={80} value={projRole} onChange={(e) => setProjRole(e.target.value)} className="w-full px-3 py-2 bg-[#F6F4EF] border border-[#DFDBD2] text-sm rounded-sm focus:outline-none focus:border-[#4B5842]" />
                  </div>
                  <div className="space-y-1.5">
                    <label className="block text-xs font-medium">Tech stack (comma-separated)</label>
                    <input value={projStack} onChange={(e) => setProjStack(e.target.value)} placeholder="React, TypeScript, Python" className="w-full px-3 py-2 bg-[#F6F4EF] border border-[#DFDBD2] text-sm rounded-sm focus:outline-none focus:border-[#4B5842]" />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-medium">Short summary</label>
                  <input required maxLength={320} value={projSummary} onChange={(e) => setProjSummary(e.target.value)} className="w-full px-3 py-2 bg-[#F6F4EF] border border-[#DFDBD2] text-sm rounded-sm focus:outline-none focus:border-[#4B5842]" />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="space-y-1.5">
                    <label className="block text-xs font-medium">Problem & context</label>
                    <textarea required rows={4} maxLength={2000} value={projChallenge} onChange={(e) => setProjChallenge(e.target.value)} className="w-full px-3 py-2 bg-[#F6F4EF] border border-[#DFDBD2] text-sm rounded-sm focus:outline-none focus:border-[#4B5842]" />
                  </div>
                  <div className="space-y-1.5">
                    <label className="block text-xs font-medium">Approach & implementation</label>
                    <textarea required rows={4} maxLength={2000} value={projSolution} onChange={(e) => setProjSolution(e.target.value)} className="w-full px-3 py-2 bg-[#F6F4EF] border border-[#DFDBD2] text-sm rounded-sm focus:outline-none focus:border-[#4B5842]" />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-medium">Key highlights (one per line)</label>
                  <textarea rows={3} value={projOutcomes} onChange={(e) => setProjOutcomes(e.target.value)} className="w-full px-3 py-2 bg-[#F6F4EF] border border-[#DFDBD2] text-sm rounded-sm focus:outline-none focus:border-[#4B5842]" />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  <div className="space-y-1.5">
                    <label className="block text-xs font-medium">Image URL (optional)</label>
                    <input maxLength={500} value={projImageUrl} onChange={(e) => setProjImageUrl(e.target.value)} placeholder="/src/assets/images/..." className="w-full px-3 py-2 bg-[#F6F4EF] border border-[#DFDBD2] text-sm rounded-sm focus:outline-none focus:border-[#4B5842]" />
                    <p className="text-[11px] text-[#5C5F57]">Firebase Storage requires the Blaze plan; URLs keep hosting free on Spark.</p>
                  </div>
                  <div className="space-y-1.5">
                    <label className="block text-xs font-medium">GitHub URL (optional)</label>
                    <input maxLength={500} value={projGithubUrl} onChange={(e) => setProjGithubUrl(e.target.value)} placeholder="https://github.com/..." className="w-full px-3 py-2 bg-[#F6F4EF] border border-[#DFDBD2] text-sm rounded-sm focus:outline-none focus:border-[#4B5842]" />
                  </div>
                  <div className="space-y-1.5">
                    <label className="block text-xs font-medium">Live URL (optional)</label>
                    <input maxLength={500} value={projLiveUrl} onChange={(e) => setProjLiveUrl(e.target.value)} placeholder="https://..." className="w-full px-3 py-2 bg-[#F6F4EF] border border-[#DFDBD2] text-sm rounded-sm focus:outline-none focus:border-[#4B5842]" />
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-6">
                  <label className="inline-flex items-center gap-2 text-sm text-[#151614]">
                    <input type="checkbox" checked={projFeatured} onChange={(e) => setProjFeatured(e.target.checked)} />
                    <span>Feature on home page</span>
                  </label>
                  <label className="inline-flex items-center gap-2 text-xs font-medium text-[#151614]">
                    <span>Display order</span>
                    <input
                      type="number"
                      min={0}
                      max={9999}
                      value={projOrder}
                      onChange={(e) => setProjOrder(e.target.value)}
                      className="w-20 px-2.5 py-1.5 bg-[#F6F4EF] border border-[#DFDBD2] text-sm rounded-sm focus:outline-none focus:border-[#4B5842] tabular-nums"
                    />
                  </label>
                </div>

                <div className="flex items-center gap-3 pt-2">
                  <button type="submit" disabled={saving} className="px-5 py-2.5 bg-[#151614] text-[#F6F4EF] hover:bg-[#4B5842] text-xs font-medium rounded-sm transition-colors">
                    {saving ? 'Saving...' : 'Save project'}
                  </button>
                  <button type="button" onClick={() => setShowProjectForm(false)} className="px-4 py-2.5 border border-[#DFDBD2] text-xs font-medium rounded-sm hover:border-[#151614]">
                    Cancel
                  </button>
                </div>
              </form>
            )}

            <div className="divide-y divide-[#DFDBD2] border border-[#DFDBD2] bg-white rounded-sm">
              {projects.map((p) => (
                <div key={p.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1 min-w-0">
                    <p className="text-xs font-mono text-[#5C5F57] tabular-nums">
                      #{p.order ?? 1} · {p.category} · {p.year} {p.featured ? '· Featured' : ''}
                    </p>
                    <h3 className="font-display text-lg font-medium text-[#151614] truncate">{p.title}</h3>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => openEditProject(p)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 border border-[#DFDBD2] hover:border-[#151614] text-xs rounded-sm"
                    >
                      <Pencil size={13} />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteProject(p.id)}
                      aria-label={`Delete ${p.title}`}
                      className="p-1.5 border border-[#DFDBD2] hover:text-[#B91C1C] rounded-sm"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
              {projects.length === 0 && (
                <p className="p-8 text-sm text-[#5C5F57] text-center">No projects stored yet.</p>
              )}
            </div>
          </section>
        )}

        {/* ARTICLES TAB */}
        {tab === 'articles' && (
          <section className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <p className="text-sm text-[#5C5F57]">
                {articles.length === 0
                  ? 'Firestore has no saved research notes yet.'
                  : `${articles.length} research note(s) stored in Firestore.`}
              </p>
              <div className="flex items-center gap-3">
                {articles.length === 0 && (
                  <button
                    type="button"
                    onClick={handleSeedArticles}
                    disabled={saving}
                    className="px-4 py-2 border border-[#151614] text-[#151614] hover:bg-[#151614] hover:text-[#F6F4EF] text-xs font-medium rounded-sm transition-colors"
                  >
                    Import starter notes
                  </button>
                )}
                <button
                  type="button"
                  onClick={openNewArticle}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#151614] text-[#F6F4EF] hover:bg-[#4B5842] text-xs font-medium rounded-sm transition-colors"
                >
                  <Plus size={14} />
                  <span>Add note</span>
                </button>
              </div>
            </div>

            {showArticleForm && (
              <form onSubmit={handleSaveArticle} className="bg-white border border-[#DFDBD2] rounded-sm p-6 md:p-8 space-y-5">
                <h2 className="font-display text-2xl font-medium">
                  {editingArticleId ? 'Edit research note' : 'New research note'}
                </h2>
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium">Title</label>
                  <input required maxLength={160} value={artTitle} onChange={(e) => setArtTitle(e.target.value)} className="w-full px-3 py-2 bg-[#F6F4EF] border border-[#DFDBD2] text-sm rounded-sm focus:outline-none focus:border-[#4B5842]" />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  <div className="space-y-1.5">
                    <label className="block text-xs font-medium">Category</label>
                    <select value={artCategory} onChange={(e) => setArtCategory(e.target.value as ArticleCategory)} className="w-full px-3 py-2 bg-[#F6F4EF] border border-[#DFDBD2] text-sm rounded-sm focus:outline-none focus:border-[#4B5842]">
                      <option value="Cyber Security">Cyber Security</option>
                      <option value="Web Development">Web Development</option>
                      <option value="Research Notes">Research Notes</option>
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <label className="block text-xs font-medium">Date label</label>
                    <input required maxLength={40} value={artDateLabel} onChange={(e) => setArtDateLabel(e.target.value)} className="w-full px-3 py-2 bg-[#F6F4EF] border border-[#DFDBD2] text-sm rounded-sm focus:outline-none focus:border-[#4B5842]" />
                  </div>
                  <div className="space-y-1.5">
                    <label className="block text-xs font-medium">Read time</label>
                    <input required maxLength={30} value={artReadTime} onChange={(e) => setArtReadTime(e.target.value)} className="w-full px-3 py-2 bg-[#F6F4EF] border border-[#DFDBD2] text-sm rounded-sm focus:outline-none focus:border-[#4B5842]" />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium">Summary</label>
                  <input required maxLength={360} value={artSummary} onChange={(e) => setArtSummary(e.target.value)} className="w-full px-3 py-2 bg-[#F6F4EF] border border-[#DFDBD2] text-sm rounded-sm focus:outline-none focus:border-[#4B5842]" />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium">Body (separate paragraphs with a blank line)</label>
                  <textarea required rows={8} value={artBody} onChange={(e) => setArtBody(e.target.value)} className="w-full px-3 py-2 bg-[#F6F4EF] border border-[#DFDBD2] text-sm rounded-sm focus:outline-none focus:border-[#4B5842]" />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium">Cover image URL (optional)</label>
                  <input maxLength={500} value={artImageUrl} onChange={(e) => setArtImageUrl(e.target.value)} className="w-full px-3 py-2 bg-[#F6F4EF] border border-[#DFDBD2] text-sm rounded-sm focus:outline-none focus:border-[#4B5842]" />
                </div>
                <div className="flex flex-wrap items-center gap-6">
                  <label className="inline-flex items-center gap-2 text-sm text-[#151614]">
                    <input type="checkbox" checked={artPublished} onChange={(e) => setArtPublished(e.target.checked)} />
                    <span>Published publicly</span>
                  </label>
                  <label className="inline-flex items-center gap-2 text-xs font-medium text-[#151614]">
                    <span>Display order</span>
                    <input
                      type="number"
                      min={0}
                      max={9999}
                      value={artOrder}
                      onChange={(e) => setArtOrder(e.target.value)}
                      className="w-20 px-2.5 py-1.5 bg-[#F6F4EF] border border-[#DFDBD2] text-sm rounded-sm focus:outline-none focus:border-[#4B5842] tabular-nums"
                    />
                  </label>
                </div>
                <div className="flex items-center gap-3 pt-2">
                  <button type="submit" disabled={saving} className="px-5 py-2.5 bg-[#151614] text-[#F6F4EF] hover:bg-[#4B5842] text-xs font-medium rounded-sm transition-colors">
                    {saving ? 'Saving...' : 'Save note'}
                  </button>
                  <button type="button" onClick={() => setShowArticleForm(false)} className="px-4 py-2.5 border border-[#DFDBD2] text-xs font-medium rounded-sm hover:border-[#151614]">
                    Cancel
                  </button>
                </div>
              </form>
            )}

            <div className="divide-y divide-[#DFDBD2] border border-[#DFDBD2] bg-white rounded-sm">
              {articles.map((a) => (
                <div key={a.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1 min-w-0">
                    <p className="text-xs font-mono text-[#5C5F57] tabular-nums">
                      #{a.order ?? 1} · {a.category} · {a.dateLabel} · {a.published ? 'Published' : 'Draft'}
                    </p>
                    <h3 className="font-display text-lg font-medium text-[#151614] truncate">{a.title}</h3>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => openEditArticle(a)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 border border-[#DFDBD2] hover:border-[#151614] text-xs rounded-sm"
                    >
                      <Pencil size={13} />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteArticle(a.id)}
                      aria-label={`Delete ${a.title}`}
                      className="p-1.5 border border-[#DFDBD2] hover:text-[#B91C1C] rounded-sm"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
              {articles.length === 0 && (
                <p className="p-8 text-sm text-[#5C5F57] text-center">No research notes stored yet.</p>
              )}
            </div>
          </section>
        )}

        {/* PROFILE TAB */}
        {tab === 'profile' && (
          <form onSubmit={handleSaveProfile} className="bg-white border border-[#DFDBD2] rounded-sm p-6 md:p-8 space-y-8 max-w-3xl">
            <div className="space-y-1">
              <h2 className="font-display text-2xl font-medium">Public profile & site content</h2>
              <p className="text-xs text-[#5C5F57]">
                Changes saved here update your home page, about page, contact page, and footer immediately.
              </p>
            </div>

            {/* Section 1: Identity & Contact */}
            <div className="space-y-4">
              <h3 className="text-xs font-mono uppercase tracking-[0.06em] text-[#2C566E] border-b border-[#EAE7DF] pb-2">
                Identity & Contact
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium">Full name</label>
                  <input required maxLength={80} value={profForm.fullName} onChange={(e) => setProfForm({ ...profForm, fullName: e.target.value })} className="w-full px-3 py-2 bg-[#F6F4EF] border border-[#DFDBD2] text-sm rounded-sm focus:outline-none focus:border-[#4B5842]" />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium">Public contact email</label>
                  <input required type="email" maxLength={160} value={profForm.email} onChange={(e) => setProfForm({ ...profForm, email: e.target.value })} className="w-full px-3 py-2 bg-[#F6F4EF] border border-[#DFDBD2] text-sm rounded-sm focus:outline-none focus:border-[#4B5842]" />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium">Phone number (optional)</label>
                  <input maxLength={40} value={profForm.phone || ''} onChange={(e) => setProfForm({ ...profForm, phone: e.target.value })} placeholder="+233 50 000 0000" className="w-full px-3 py-2 bg-[#F6F4EF] border border-[#DFDBD2] text-sm rounded-sm focus:outline-none focus:border-[#4B5842]" />
                  {profForm.phone && sanitizePhoneHref(profForm.phone) && (
                    <p className="text-[11px] font-mono text-[#4B5842]">Link: {sanitizePhoneHref(profForm.phone)}</p>
                  )}
                </div>
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium">WhatsApp (number or wa.me link)</label>
                  <input maxLength={200} value={profForm.whatsapp || ''} onChange={(e) => setProfForm({ ...profForm, whatsapp: e.target.value })} placeholder="+233500000000 or https://wa.me/233500000000" className="w-full px-3 py-2 bg-[#F6F4EF] border border-[#DFDBD2] text-sm rounded-sm focus:outline-none focus:border-[#4B5842]" />
                  {profForm.whatsapp && sanitizeWhatsAppHref(normalizeUrlInput(profForm.whatsapp)) && (
                    <p className="text-[11px] font-mono text-[#4B5842] break-all">Link: {sanitizeWhatsAppHref(normalizeUrlInput(profForm.whatsapp))}</p>
                  )}
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium">Availability</label>
                  <input required maxLength={120} value={profForm.availability} onChange={(e) => setProfForm({ ...profForm, availability: e.target.value })} className="w-full px-3 py-2 bg-[#F6F4EF] border border-[#DFDBD2] text-sm rounded-sm focus:outline-none focus:border-[#4B5842]" />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium">Location</label>
                  <input required maxLength={100} value={profForm.location} onChange={(e) => setProfForm({ ...profForm, location: e.target.value })} className="w-full px-3 py-2 bg-[#F6F4EF] border border-[#DFDBD2] text-sm rounded-sm focus:outline-none focus:border-[#4B5842]" />
                </div>
              </div>
            </div>

            {/* Section 2: Social & Web Links */}
            <div className="space-y-4">
              <h3 className="text-xs font-mono uppercase tracking-[0.06em] text-[#2C566E] border-b border-[#EAE7DF] pb-2">
                Social & Web Links
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium">GitHub URL</label>
                  <input maxLength={300} value={profForm.githubUrl || ''} onChange={(e) => setProfForm({ ...profForm, githubUrl: e.target.value })} placeholder="https://github.com/your-username" className="w-full px-3 py-2 bg-[#F6F4EF] border border-[#DFDBD2] text-sm rounded-sm focus:outline-none focus:border-[#4B5842]" />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium">LinkedIn URL</label>
                  <input maxLength={300} value={profForm.linkedinUrl || ''} onChange={(e) => setProfForm({ ...profForm, linkedinUrl: e.target.value })} placeholder="https://linkedin.com/in/your-username" className="w-full px-3 py-2 bg-[#F6F4EF] border border-[#DFDBD2] text-sm rounded-sm focus:outline-none focus:border-[#4B5842]" />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium">X (Twitter) URL</label>
                  <input maxLength={300} value={profForm.xUrl || ''} onChange={(e) => setProfForm({ ...profForm, xUrl: e.target.value })} placeholder="https://x.com/your-handle" className="w-full px-3 py-2 bg-[#F6F4EF] border border-[#DFDBD2] text-sm rounded-sm focus:outline-none focus:border-[#4B5842]" />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium">Personal website URL</label>
                  <input maxLength={300} value={profForm.websiteUrl || ''} onChange={(e) => setProfForm({ ...profForm, websiteUrl: e.target.value })} placeholder="https://yourdomain.com" className="w-full px-3 py-2 bg-[#F6F4EF] border border-[#DFDBD2] text-sm rounded-sm focus:outline-none focus:border-[#4B5842]" />
                </div>
              </div>
              <p className="text-[11px] text-[#5C5F57]">Leave any link blank to hide it from the public site.</p>
            </div>

            {/* Section 3: Hero & Site Copy */}
            <div className="space-y-4">
              <h3 className="text-xs font-mono uppercase tracking-[0.06em] text-[#2C566E] border-b border-[#EAE7DF] pb-2">
                Hero & Site Copy
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium">Hero greeting (optional)</label>
                  <input maxLength={60} value={profForm.heroGreeting || ''} onChange={(e) => setProfForm({ ...profForm, heroGreeting: e.target.value })} placeholder="Hi, I am" className="w-full px-3 py-2 bg-[#F6F4EF] border border-[#DFDBD2] text-sm rounded-sm focus:outline-none focus:border-[#4B5842]" />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium">Hero headline</label>
                  <input required maxLength={160} value={profForm.headline} onChange={(e) => setProfForm({ ...profForm, headline: e.target.value })} className="w-full px-3 py-2 bg-[#F6F4EF] border border-[#DFDBD2] text-sm rounded-sm focus:outline-none focus:border-[#4B5842]" />
                </div>
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-medium">Hero tagline</label>
                <textarea required rows={2} maxLength={320} value={profForm.tagline} onChange={(e) => setProfForm({ ...profForm, tagline: e.target.value })} className="w-full px-3 py-2 bg-[#F6F4EF] border border-[#DFDBD2] text-sm rounded-sm focus:outline-none focus:border-[#4B5842]" />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-medium">Home intro summary (optional)</label>
                <textarea rows={3} maxLength={600} value={profForm.aboutIntro || ''} onChange={(e) => setProfForm({ ...profForm, aboutIntro: e.target.value })} placeholder="Short paragraph shown in the home page overview band." className="w-full px-3 py-2 bg-[#F6F4EF] border border-[#DFDBD2] text-sm rounded-sm focus:outline-none focus:border-[#4B5842]" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium">Closing banner heading (optional)</label>
                  <input maxLength={160} value={profForm.closingTitle || ''} onChange={(e) => setProfForm({ ...profForm, closingTitle: e.target.value })} placeholder="Have a security challenge or web project in mind?" className="w-full px-3 py-2 bg-[#F6F4EF] border border-[#DFDBD2] text-sm rounded-sm focus:outline-none focus:border-[#4B5842]" />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium">Footer tagline (optional)</label>
                  <input maxLength={320} value={profForm.footerNote || ''} onChange={(e) => setProfForm({ ...profForm, footerNote: e.target.value })} placeholder="Short note shown in the site footer." className="w-full px-3 py-2 bg-[#F6F4EF] border border-[#DFDBD2] text-sm rounded-sm focus:outline-none focus:border-[#4B5842]" />
                </div>
              </div>
            </div>

            {/* Section 4: About & Portraits */}
            <div className="space-y-4">
              <h3 className="text-xs font-mono uppercase tracking-[0.06em] text-[#2C566E] border-b border-[#EAE7DF] pb-2">
                About & Portraits
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium">Program / university</label>
                  <input required maxLength={160} value={profForm.university} onChange={(e) => setProfForm({ ...profForm, university: e.target.value })} className="w-full px-3 py-2 bg-[#F6F4EF] border border-[#DFDBD2] text-sm rounded-sm focus:outline-none focus:border-[#4B5842]" />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium">Degree / status label</label>
                  <input required maxLength={160} value={profForm.degree} onChange={(e) => setProfForm({ ...profForm, degree: e.target.value })} className="w-full px-3 py-2 bg-[#F6F4EF] border border-[#DFDBD2] text-sm rounded-sm focus:outline-none focus:border-[#4B5842]" />
                </div>
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-medium">Biography (separate paragraphs with blank line)</label>
                <textarea required rows={6} maxLength={2000} value={profForm.bio} onChange={(e) => setProfForm({ ...profForm, bio: e.target.value })} className="w-full px-3 py-2 bg-[#F6F4EF] border border-[#DFDBD2] text-sm rounded-sm focus:outline-none focus:border-[#4B5842]" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium">About page portrait URL</label>
                  <input maxLength={500} value={profForm.portraitUrl || ''} onChange={(e) => setProfForm({ ...profForm, portraitUrl: e.target.value })} placeholder="https://..." className="w-full px-3 py-2 bg-[#F6F4EF] border border-[#DFDBD2] text-sm rounded-sm focus:outline-none focus:border-[#4B5842]" />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium">Hero portrait URL (optional override)</label>
                  <input maxLength={500} value={profForm.heroPortraitUrl || ''} onChange={(e) => setProfForm({ ...profForm, heroPortraitUrl: e.target.value })} placeholder="https://..." className="w-full px-3 py-2 bg-[#F6F4EF] border border-[#DFDBD2] text-sm rounded-sm focus:outline-none focus:border-[#4B5842]" />
                </div>
              </div>
              <p className="text-[11px] text-[#5C5F57]">Firebase Storage requires the paid Blaze plan; external image URLs or static repo assets keep this free on Firebase Spark.</p>
            </div>

            {profileStatus && (
              <div
                role="alert"
                className={`p-3.5 text-xs rounded-[2px] border ${
                  profileStatus.type === 'success'
                    ? 'border-[#4B5842]/35 bg-[#EAECE6] text-[#3D4A36]'
                    : 'border-[#B91C1C]/30 bg-[#FEF2F2] text-[#991B1B]'
                }`}
              >
                {profileStatus.text}
              </div>
            )}

            <div className="flex flex-wrap items-center gap-3">
              <button type="submit" disabled={saving} className="px-6 py-2.5 bg-[#151614] text-[#F6F4EF] hover:bg-[#4B5842] disabled:opacity-60 text-sm font-medium rounded-sm transition-colors">
                {saving ? 'Saving...' : 'Save profile'}
              </button>
              <button
                type="button"
                onClick={onExitToSite}
                className="px-4 py-2.5 border border-[#DFDBD2] hover:border-[#151614] text-sm font-medium rounded-sm transition-colors"
              >
                View live site
              </button>
            </div>
          </form>
        )}

        {tab === 'profile' && user.providerData.some((p) => p.providerId === 'password') && (
          <form onSubmit={handleChangePassword} className="bg-white border border-[#DFDBD2] rounded-sm p-6 md:p-8 space-y-5 max-w-3xl">
            <div className="space-y-1">
              <h2 className="font-display text-xl font-medium text-[#151614]">Change password</h2>
              <p className="text-xs text-[#5C5F57]">Update the password for your email/password admin account (minimum 8 characters).</p>
            </div>
            {passwordStatus && (
              <div
                role="alert"
                className={`p-3.5 text-xs rounded-[2px] border ${
                  passwordStatus.type === 'success'
                    ? 'border-[#4B5842]/35 bg-[#EAECE6] text-[#3D4A36]'
                    : 'border-[#B91C1C]/30 bg-[#FEF2F2] text-[#991B1B]'
                }`}
              >
                {passwordStatus.text}
              </div>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <label htmlFor="pw-current" className="block text-xs font-medium">Current password</label>
                <input
                  id="pw-current"
                  type="password"
                  required
                  autoComplete="current-password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="w-full px-3 py-2 bg-[#F6F4EF] border border-[#DFDBD2] text-sm rounded-sm focus:outline-none focus:border-[#4B5842]"
                />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="pw-new" className="block text-xs font-medium">New password</label>
                <input
                  id="pw-new"
                  type="password"
                  required
                  minLength={8}
                  autoComplete="new-password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full px-3 py-2 bg-[#F6F4EF] border border-[#DFDBD2] text-sm rounded-sm focus:outline-none focus:border-[#4B5842]"
                />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="pw-confirm" className="block text-xs font-medium">Confirm new password</label>
                <input
                  id="pw-confirm"
                  type="password"
                  required
                  minLength={8}
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full px-3 py-2 bg-[#F6F4EF] border border-[#DFDBD2] text-sm rounded-sm focus:outline-none focus:border-[#4B5842]"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={updatingPassword}
              className="px-6 py-2.5 bg-[#2C566E] text-[#F6F4EF] hover:bg-[#151614] disabled:opacity-60 text-sm font-medium rounded-sm transition-colors"
            >
              {updatingPassword ? 'Updating...' : 'Update password'}
            </button>
          </form>
        )}
      </main>
    </div>
  );
};
