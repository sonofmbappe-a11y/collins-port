import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { RouteKey, SiteProfile } from '../types';
import {
  sanitizeHref,
  sanitizeMailto,
  sanitizePhoneHref,
  sanitizeWhatsAppHref,
} from '../utils/safeUrl';

interface FooterProps {
  profile: SiteProfile;
  onNavigate: (route: RouteKey) => void;
}

export const Footer: React.FC<FooterProps> = ({ profile, onNavigate }) => {
  const handleNav = (e: React.MouseEvent<HTMLAnchorElement>, route: RouteKey) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    onNavigate(route);
  };

  const safeGithub = sanitizeHref(profile.githubUrl);
  const safeLinkedin = sanitizeHref(profile.linkedinUrl);
  const safeX = sanitizeHref(profile.xUrl);
  const safeWebsite = sanitizeHref(profile.websiteUrl);
  const safeWhatsapp = sanitizeWhatsAppHref(profile.whatsapp);
  const safePhone = sanitizePhoneHref(profile.phone);
  const safeMailto = sanitizeMailto(profile.email);

  return (
    <footer className="border-t border-[#DDD8CE] bg-[#EDEAE2] mt-24">
      <div className="max-w-[1320px] mx-auto px-6 pt-16 pb-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-12 pb-14 border-b border-[#D5CFC4]">
          <div className="md:col-span-6 space-y-4">
            <a
              href="/"
              onClick={(e) => handleNav(e, 'home')}
              className="font-display text-2xl font-bold tracking-[-0.025em] text-[#141513] hover:text-[#43513B] transition-colors inline-block"
            >
              {profile.fullName}
            </a>
            <p className="text-sm text-[#4D4F48] leading-relaxed max-w-md">
              {profile.footerNote?.trim() ||
                `${profile.university}. Building clean, dependable web applications and exploring practical cybersecurity fundamentals.`}
            </p>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
              {safeMailto && (
                <a
                  href={safeMailto}
                  className="inline-block text-sm font-mono text-[#2C566E] hover:text-[#151614] transition-colors underline underline-offset-4 decoration-[#9EC3D6] hover:decoration-[#151614]"
                >
                  {profile.email}
                </a>
              )}
              {safePhone && (
                <a
                  href={safePhone}
                  className="inline-block text-sm font-mono text-[#4B5842] hover:text-[#151614] transition-colors"
                >
                  {profile.phone}
                </a>
              )}
            </div>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h2 className="text-xs font-medium text-[#5C5F57]">Pages</h2>
            <ul className="space-y-2.5 text-sm">
              <li>
                <a href="/" onClick={(e) => handleNav(e, 'home')} className="text-[#151614] hover:text-[#4B5842] transition-colors">
                  Home
                </a>
              </li>
              <li>
                <a href="/about" onClick={(e) => handleNav(e, 'about')} className="text-[#151614] hover:text-[#4B5842] transition-colors">
                  About
                </a>
              </li>
              <li>
                <a href="/projects" onClick={(e) => handleNav(e, 'projects')} className="text-[#151614] hover:text-[#4B5842] transition-colors">
                  Projects
                </a>
              </li>
              <li>
                <a href="/research" onClick={(e) => handleNav(e, 'research')} className="text-[#151614] hover:text-[#4B5842] transition-colors">
                  Research
                </a>
              </li>
              <li>
                <a href="/contact" onClick={(e) => handleNav(e, 'contact')} className="text-[#151614] hover:text-[#4B5842] transition-colors">
                  Contact
                </a>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h2 className="text-xs font-medium text-[#5C5F57]">Connect</h2>
            <ul className="space-y-2.5 text-sm">
              {safeGithub && (
                <li>
                  <a
                    href={safeGithub}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[#151614] hover:text-[#2C566E] transition-colors"
                  >
                    <span>GitHub</span>
                    <ArrowUpRight size={14} />
                  </a>
                </li>
              )}
              {safeLinkedin && (
                <li>
                  <a
                    href={safeLinkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[#151614] hover:text-[#2C566E] transition-colors"
                  >
                    <span>LinkedIn</span>
                    <ArrowUpRight size={14} />
                  </a>
                </li>
              )}
              {safeWhatsapp && (
                <li>
                  <a
                    href={safeWhatsapp}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[#151614] hover:text-[#4B5842] transition-colors"
                  >
                    <span>WhatsApp</span>
                    <ArrowUpRight size={14} />
                  </a>
                </li>
              )}
              {safeX && (
                <li>
                  <a
                    href={safeX}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[#151614] hover:text-[#2C566E] transition-colors"
                  >
                    <span>X / Twitter</span>
                    <ArrowUpRight size={14} />
                  </a>
                </li>
              )}
              {safeWebsite && (
                <li>
                  <a
                    href={safeWebsite}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[#151614] hover:text-[#2C566E] transition-colors"
                  >
                    <span>Website</span>
                    <ArrowUpRight size={14} />
                  </a>
                </li>
              )}
              {safeMailto && (
                <li>
                  <a
                    href={safeMailto}
                    className="inline-flex items-center gap-1 text-[#151614] hover:text-[#2C566E] transition-colors"
                  >
                    <span>Email</span>
                    <ArrowUpRight size={14} />
                  </a>
                </li>
              )}
            </ul>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-[#5C5F57]">
          <p className="tabular-nums">© {new Date().getFullYear()} {profile.fullName}. All rights reserved.</p>
          <p>{profile.location}</p>
        </div>
      </div>
    </footer>
  );
};
