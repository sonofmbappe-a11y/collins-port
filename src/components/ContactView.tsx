import React, { useState } from 'react';
import { ArrowRight, ArrowUpRight, Check, Copy, MessageCircle, Phone } from 'lucide-react';
import { InquiryType, SiteProfile } from '../types';
import {
  sanitizeHref,
  sanitizeMailto,
  sanitizePhoneHref,
  sanitizeWhatsAppHref,
} from '../utils/safeUrl';
import {
  addDoc,
  collection,
  db,
  handleFirestoreError,
  OperationType,
  serverTimestamp,
} from '../firebase';

interface ContactViewProps {
  profile: SiteProfile;
  onSuccessToast: (message: string) => void;
}

const INQUIRY_TYPES: InquiryType[] = [
  'Web Development',
  'Cyber Security',
  'Internship or Role',
  'Collaboration',
  'General',
];

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const ContactView: React.FC<ContactViewProps> = ({ profile, onSuccessToast }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [inquiryType, setInquiryType] = useState<InquiryType>('Web Development');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorText, setErrorText] = useState('');
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      onSuccessToast('Email address copied.');
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setErrorText('Could not copy automatically. Please select the email address directly.');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorText('');

    const cleanName = name.trim();
    const cleanEmail = email.trim();
    const cleanSubject = subject.trim();
    const cleanMessage = message.trim();

    if (cleanName.length < 1 || cleanName.length > 100) {
      setErrorText('Please enter your name (1–100 characters).');
      return;
    }
    if (!EMAIL_REGEX.test(cleanEmail) || cleanEmail.length > 160) {
      setErrorText('Please enter a valid email address.');
      return;
    }
    if (cleanSubject.length < 1 || cleanSubject.length > 160) {
      setErrorText('Please enter a subject (1–160 characters).');
      return;
    }
    if (cleanMessage.length < 5 || cleanMessage.length > 3000) {
      setErrorText('Please enter a message between 5 and 3000 characters.');
      return;
    }

    setSubmitting(true);
    try {
      await addDoc(collection(db, 'inquiries'), {
        name: cleanName,
        email: cleanEmail,
        subject: cleanSubject,
        inquiryType,
        message: cleanMessage,
        status: 'unread',
        createdAt: serverTimestamp(),
      });
      setSubmitted(true);
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
      onSuccessToast('Your message has been sent.');
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.CREATE, 'inquiries');
      } catch {
        setErrorText(
          'Your message could not be sent right now. Please try again or email directly.'
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-[1320px] mx-auto px-6 py-14 md:py-20">
      <div className="border-b border-[#DDD8CE] pb-12 mb-16 space-y-3">
        <p className="text-sm font-medium text-[#274D63]">Contact</p>
        <h1 className="font-display text-4xl md:text-6xl font-bold tracking-[-0.03em] leading-[1.03] text-[#141513] max-w-2xl">
          Start a <span className="text-[#43513B]">conversation.</span>
        </h1>
        <p className="text-base text-[#4D4F48] leading-relaxed max-w-[60ch]">
          Reach out about internships, web development builds, security research, or collaborations. No account or sign-in required.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-14 items-start">
        <div className="lg:col-span-4 space-y-8">
          <div className="space-y-3">
            <h2 className="text-xs font-semibold text-[#4B5842]">Direct email</h2>
            <p className="font-mono text-sm text-[#151614] break-all">{profile.email}</p>
            <div className="flex items-center gap-4 pt-1">
              <button
                type="button"
                onClick={handleCopyEmail}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#151614] hover:text-[#4B5842] transition-colors"
              >
                {copied ? <Check size={14} /> : <Copy size={14} />}
                <span>{copied ? 'Copied' : 'Copy email'}</span>
              </button>
              {sanitizeMailto(profile.email) && (
                <a
                  href={sanitizeMailto(profile.email)}
                  className="text-xs font-semibold text-[#4B5842] hover:text-[#151614] underline underline-offset-4 transition-colors"
                >
                  Open mail app
                </a>
              )}
            </div>
          </div>

          {(sanitizePhoneHref(profile.phone) || sanitizeWhatsAppHref(profile.whatsapp)) && (
            <div className="space-y-3 pt-6 border-t border-[#DFDBD2]">
              <h2 className="text-xs font-semibold text-[#4B5842]">Phone &amp; WhatsApp</h2>
              {sanitizePhoneHref(profile.phone) && (
                <a
                  href={sanitizePhoneHref(profile.phone)}
                  className="flex items-center gap-2 font-mono text-sm text-[#151614] hover:text-[#2C566E] transition-colors"
                >
                  <Phone size={14} className="text-[#2C566E]" />
                  <span>{profile.phone}</span>
                </a>
              )}
              {sanitizeWhatsAppHref(profile.whatsapp) && (
                <a
                  href={sanitizeWhatsAppHref(profile.whatsapp)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-3.5 py-2 bg-[#EAECE6] border border-[#C8CEC0] text-[#3D4A36] hover:bg-[#3D4A36] hover:text-[#F6F4EF] text-xs font-semibold rounded-[3px] transition-colors"
                >
                  <MessageCircle size={14} />
                  <span>Chat on WhatsApp</span>
                  <ArrowUpRight size={13} />
                </a>
              )}
            </div>
          )}

          {(sanitizeHref(profile.githubUrl) ||
            sanitizeHref(profile.linkedinUrl) ||
            sanitizeHref(profile.xUrl) ||
            sanitizeHref(profile.websiteUrl)) && (
            <div className="space-y-2.5 pt-6 border-t border-[#DFDBD2]">
              <h2 className="text-xs font-semibold text-[#4B5842]">Profiles</h2>
              <div className="flex flex-wrap gap-x-4 gap-y-2 text-xs font-semibold">
                {sanitizeHref(profile.githubUrl) && (
                  <a href={sanitizeHref(profile.githubUrl)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-[#151614] hover:text-[#2C566E] transition-colors">
                    <span>GitHub</span><ArrowUpRight size={13} />
                  </a>
                )}
                {sanitizeHref(profile.linkedinUrl) && (
                  <a href={sanitizeHref(profile.linkedinUrl)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-[#151614] hover:text-[#2C566E] transition-colors">
                    <span>LinkedIn</span><ArrowUpRight size={13} />
                  </a>
                )}
                {sanitizeHref(profile.xUrl) && (
                  <a href={sanitizeHref(profile.xUrl)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-[#151614] hover:text-[#2C566E] transition-colors">
                    <span>X</span><ArrowUpRight size={13} />
                  </a>
                )}
                {sanitizeHref(profile.websiteUrl) && (
                  <a href={sanitizeHref(profile.websiteUrl)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-[#151614] hover:text-[#2C566E] transition-colors">
                    <span>Website</span><ArrowUpRight size={13} />
                  </a>
                )}
              </div>
            </div>
          )}

          <div className="space-y-2 pt-6 border-t border-[#DFDBD2]">
            <h2 className="text-xs font-semibold text-[#4B5842]">Availability</h2>
            <p className="text-sm text-[#2C2D29] leading-relaxed">{profile.availability}</p>
          </div>

          <div className="space-y-2 pt-6 border-t border-[#DDD8CE]">
            <h2 className="text-xs font-semibold text-[#43513B]">Location</h2>
            <p className="text-sm text-[#2C2D29]">{profile.location}</p>
          </div>

          <p className="pt-6 border-t border-[#DDD8CE] text-xs leading-relaxed text-[#6B6D65]">
            Messages submitted here are validated and saved directly to a private inbox readable only by {profile.fullName}.
          </p>
        </div>

        <div className="lg:col-span-8">
          {submitted ? (
            <div className="bg-[#FFFFFF] border border-[#DFDBD2] rounded-sm p-10 md:p-14 space-y-5">
              <h2 className="font-display text-3xl font-bold text-[#151614]">
                Message received.
              </h2>
              <p className="text-[15px] text-[#4A4C46] leading-relaxed max-w-lg">
                Thank you for getting in touch. Your inquiry has been saved privately and {profile.fullName} will reply to your email address.
              </p>
              <button
                type="button"
                onClick={() => setSubmitted(false)}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#151614] text-[#F6F4EF] hover:bg-[#4B5842] text-sm font-medium rounded-sm transition-colors"
              >
                Send another message
              </button>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              noValidate
              className="bg-[#FFFFFF] border border-[#DFDBD2] rounded-sm p-6 md:p-10 space-y-6"
            >
              {errorText && (
                <div
                  role="alert"
                  className="p-4 border border-[#B91C1C]/30 bg-[#FEF2F2] text-sm text-[#991B1B] rounded-sm"
                >
                  {errorText}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label htmlFor="contact-name" className="block text-xs font-semibold text-[#151614]">
                    Name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    maxLength={100}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    className="w-full px-3.5 py-2.5 bg-[#F6F4EF] border border-[#DFDBD2] text-sm text-[#151614] placeholder:text-[#787A73] rounded-sm focus:outline-none focus:border-[#4B5842]"
                  />
                </div>

                <div className="space-y-2">
                  <label htmlFor="contact-email" className="block text-xs font-semibold text-[#151614]">
                    Email
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    maxLength={160}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full px-3.5 py-2.5 bg-[#F6F4EF] border border-[#DFDBD2] text-sm text-[#151614] placeholder:text-[#787A73] rounded-sm focus:outline-none focus:border-[#4B5842]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label htmlFor="contact-type" className="block text-xs font-semibold text-[#151614]">
                    Topic
                  </label>
                  <select
                    id="contact-type"
                    value={inquiryType}
                    onChange={(e) => setInquiryType(e.target.value as InquiryType)}
                    className="w-full px-3.5 py-2.5 bg-[#F6F4EF] border border-[#DFDBD2] text-sm text-[#151614] rounded-sm focus:outline-none focus:border-[#4B5842]"
                  >
                    {INQUIRY_TYPES.map((type) => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2">
                  <label htmlFor="contact-subject" className="block text-xs font-semibold text-[#151614]">
                    Subject
                  </label>
                  <input
                    id="contact-subject"
                    type="text"
                    required
                    maxLength={160}
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="Brief summary"
                    className="w-full px-3.5 py-2.5 bg-[#F6F4EF] border border-[#DFDBD2] text-sm text-[#151614] placeholder:text-[#787A73] rounded-sm focus:outline-none focus:border-[#4B5842]"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label htmlFor="contact-message" className="block text-xs font-semibold text-[#151614]">
                  Message
                </label>
                <textarea
                  id="contact-message"
                  required
                  rows={6}
                  maxLength={3000}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Share details about your project, role, or question..."
                  className="w-full px-3.5 py-2.5 bg-[#FAF9F6] border border-[#DDD8CE] text-sm text-[#141513] placeholder:text-[#787A73] rounded-[3px] focus:outline-none focus:border-[#43513B] resize-none transition-colors"
                />
                <p className="text-xs font-mono text-[#787A73] tabular-nums text-right">
                  {message.length} / 3000
                </p>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="press-tactile inline-flex items-center justify-center gap-2 px-6 py-3 bg-[#151614] text-[#F6F4EF] hover:bg-[#4B5842] disabled:opacity-60 text-sm font-medium rounded-sm transition-colors"
              >
                <span>{submitting ? 'Sending...' : 'Send message'}</span>
                <ArrowRight size={16} />
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
