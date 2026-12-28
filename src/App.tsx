import React, { useState, useEffect, useCallback } from 'react';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { HomeView } from './components/HomeView';
import { WorksView } from './components/WorksView';
import { JournalView, ArticleModal } from './components/JournalView';
import { AboutView } from './components/AboutView';
import { ContactView } from './components/ContactView';
import { AdminCMSView } from './components/AdminCMSView';
import { ProjectModal } from './components/ProjectModal';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Article, Project, RouteKey, SiteProfile } from './types';
import { DEFAULT_PROFILE, INITIAL_ARTICLES, INITIAL_PROJECTS } from './data/mockData';
import {
  collection,
  db,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  testConnection,
  where,
} from './firebase';

const ROUTE_TO_PATH: Record<RouteKey, string> = {
  home: '/',
  projects: '/projects',
  research: '/research',
  about: '/about',
  contact: '/contact',
  admin: '/admin.collins.admin',
};

function resolveRouteFromLocation(): RouteKey {
  const path = window.location.pathname.toLowerCase().replace(/\/+$/, '') || '/';
  const hash = window.location.hash.toLowerCase();

  if (path === '/admin.collins.admin' || hash === '#admin.collins.admin' || hash === '#/admin.collins.admin') {
    return 'admin';
  }
  if (path === '/projects' || path === '/works' || hash === '#projects' || hash === '#works') {
    return 'projects';
  }
  if (path === '/research' || path === '/journal' || hash === '#research' || hash === '#journal') {
    return 'research';
  }
  if (path === '/about' || hash === '#about') {
    return 'about';
  }
  if (path === '/contact' || hash === '#contact') {
    return 'contact';
  }
  return 'home';
}

export default function App() {
  const [route, setRoute] = useState<RouteKey>(() => resolveRouteFromLocation());
  const [profile, setProfile] = useState<SiteProfile>(DEFAULT_PROFILE);
  const [projects, setProjects] = useState<Project[]>(INITIAL_PROJECTS);
  const [articles, setArticles] = useState<Article[]>(INITIAL_ARTICLES);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [selectedArticle, setSelectedArticle] = useState<Article | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((message: string) => {
    setToast(message);
    window.setTimeout(() => {
      setToast((prev) => (prev === message ? null : prev));
    }, 3500);
  }, []);

  const loadPublicContent = useCallback(async () => {
    try {
      const [profileSnap, projSnap, artSnap] = await Promise.all([
        getDoc(doc(db, 'siteConfig', 'profile')),
        getDocs(query(collection(db, 'projects'), orderBy('order', 'asc'), limit(30))),
        getDocs(query(collection(db, 'articles'), where('published', '==', true), limit(30))),
      ]);

      if (profileSnap.exists()) {
        const remoteProfile = profileSnap.data() as Partial<SiteProfile>;
        const legacyPortrait = '/src/assets/images/about_student_portrait_1797624658345.jpg';
        const portraitUrl =
          !remoteProfile.portraitUrl || remoteProfile.portraitUrl === legacyPortrait
            ? DEFAULT_PROFILE.portraitUrl
            : remoteProfile.portraitUrl;
        setProfile({ ...DEFAULT_PROFILE, ...remoteProfile, portraitUrl });
      }
      if (!projSnap.empty) {
        setProjects(projSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Project, 'id'>) })));
      }
      if (!artSnap.empty) {
        const loadedArticles = artSnap.docs
          .map((d) => ({ id: d.id, ...(d.data() as Omit<Article, 'id'>) }))
          .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
        setArticles(loadedArticles);
      }
    } catch (error) {
      // Gracefully keep bundled starter content visible if offline or before first publish.
      console.warn('Using bundled portfolio content:', error);
    }
  }, []);

  useEffect(() => {
    testConnection();
    loadPublicContent();
  }, [loadPublicContent]);

  useEffect(() => {
    const syncRoute = () => {
      setRoute(resolveRouteFromLocation());
      setSelectedProject(null);
      setSelectedArticle(null);
    };
    window.addEventListener('popstate', syncRoute);
    window.addEventListener('hashchange', syncRoute);
    return () => {
      window.removeEventListener('popstate', syncRoute);
      window.removeEventListener('hashchange', syncRoute);
    };
  }, []);

  const navigate = useCallback((nextRoute: RouteKey) => {
    const targetPath = ROUTE_TO_PATH[nextRoute];
    try {
      if (window.location.pathname !== targetPath || window.location.hash) {
        window.history.pushState({}, '', targetPath);
      }
    } catch {
      window.location.hash = nextRoute === 'home' ? '' : nextRoute === 'admin' ? 'admin.collins.admin' : nextRoute;
    }
    setSelectedProject(null);
    setSelectedArticle(null);
    setRoute(nextRoute);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  if (route === 'admin') {
    return (
      <ErrorBoundary>
        <AdminCMSView
          profile={profile}
          onExitToSite={() => navigate('home')}
          onDataChanged={loadPublicContent}
          onToast={showToast}
        />
        {toast && (
          <div
            role="status"
            className="fixed bottom-6 right-6 z-50 bg-[#151614] text-[#F6F4EF] px-5 py-3 text-xs font-medium rounded-sm border border-[#151614]"
          >
            {toast}
          </div>
        )}
      </ErrorBoundary>
    );
  }

  return (
    <ErrorBoundary>
      <div className="min-h-screen flex flex-col bg-[#F6F4EF] text-[#151614]">
        <Navbar currentRoute={route} onNavigate={navigate} fullName={profile.fullName} />

        <main className="flex-1">
          {route === 'home' && (
            <HomeView
              profile={profile}
              projects={projects}
              articles={articles}
              onNavigate={navigate}
              onSelectProject={setSelectedProject}
              onSelectArticle={setSelectedArticle}
            />
          )}

          {route === 'projects' && (
            <WorksView
              projects={projects}
              onSelectProject={setSelectedProject}
            />
          )}

          {route === 'research' && (
            <JournalView
              articles={articles}
              selectedArticle={selectedArticle}
              onSelectArticle={setSelectedArticle}
            />
          )}

          {route === 'about' && (
            <AboutView
              profile={profile}
              onContact={() => navigate('contact')}
              onViewProjects={() => navigate('projects')}
            />
          )}

          {route === 'contact' && (
            <ContactView profile={profile} onSuccessToast={showToast} />
          )}
        </main>

        <Footer profile={profile} onNavigate={navigate} />

        <ProjectModal
          project={selectedProject}
          projects={projects}
          onClose={() => setSelectedProject(null)}
          onSelectProject={setSelectedProject}
          onContact={() => navigate('contact')}
        />

        {route === 'home' && selectedArticle && (
          <ArticleModal
            article={selectedArticle}
            articles={articles.filter((a) => a.published)}
            onClose={() => setSelectedArticle(null)}
            onSelect={setSelectedArticle}
          />
        )}

        {toast && (
          <div
            role="status"
            className="fixed bottom-6 right-6 z-50 bg-[#151614] text-[#F6F4EF] px-5 py-3 text-xs font-medium rounded-sm border border-[#151614]"
          >
            {toast}
          </div>
        )}
      </div>
    </ErrorBoundary>
  );
}
