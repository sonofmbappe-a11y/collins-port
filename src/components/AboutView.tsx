import React from 'react';
import { ArrowRight, ArrowUpRight, Printer } from 'lucide-react';
import { SiteProfile } from '../types';
import { HERO_IMAGE, SKILL_GROUPS } from '../data/mockData';
import {
  sanitizeHref,
  sanitizeMailto,
  sanitizePhoneHref,
  sanitizeWhatsAppHref,
} from '../utils/safeUrl';
import { MediaFrame } from './MediaFrame';

interface AboutViewProps {
  profile: SiteProfile;
  onContact: () => void;
  onViewProjects: () => void;
}

export const AboutView: React.FC<AboutViewProps> = ({
  profile,
  onContact,
  onViewProjects,
}) => {
  const bioParagraphs = profile.bio.split('\n\n').filter(Boolean);

  return (
    <div className="max-w-[1320px] mx-auto px-6 py-14 md:py-20">
      <div className="border-b border-[#DDD8CE] pb-12 mb-16 flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-3">
          <p className="text-sm font-medium text-[#274D63]">Profile</p>
          <h1 className="font-display text-4xl md:text-6xl font-bold tracking-[-0.03em] leading-[1.03] text-[#141513]">
            About <span className="text-[#43513B]">{profile.fullName}</span>
          </h1>
          <p className="text-base text-[#4D4F48] leading-relaxed max-w-[60ch]">
            {profile.university} · {profile.degree}
          </p>
        </div>

        <button
          type="button"
          onClick={() => window.print()}
          className="press-tactile no-print inline-flex items-center gap-2 px-4 py-2.5 bg-[#151614] text-[#F6F4EF] hover:bg-[#2C566E] text-xs font-semibold rounded-[3px] transition-colors w-fit whitespace-nowrap shrink-0"
        >
          <Printer size={14} />
          <span>Print / Save profile</span>
        </button>
      </div>

      {/* Main split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start pb-20 border-b border-[#DFDBD2]">
        <div className="lg:col-span-5">
          <div className="overflow-hidden border border-[#DDD8CE] bg-[#FAF9F6] rounded-[4px]">
            <MediaFrame
              src={profile.portraitUrl}
              alt={`Portrait of ${profile.fullName}`}
              aspectClass="aspect-[3/4]"
              imgClassName="object-top"
              fallbackLabel={profile.fullName}
              priority
            />
          </div>

          <div className="space-y-2.5 text-sm pt-8 border-t border-[#DFDBD2] mt-10">
            <div className="flex justify-between gap-4 py-1">
              <span className="text-[#5C5F57]">Status</span>
              <span className="text-[#151614] font-medium text-right">{profile.degree}</span>
            </div>
            <div className="flex justify-between gap-4 py-1">
              <span className="text-[#5C5F57]">Location</span>
              <span className="text-[#151614] font-medium text-right">{profile.location}</span>
            </div>
            {sanitizeMailto(profile.email) && (
              <div className="flex justify-between gap-4 py-1">
                <span className="text-[#5C5F57]">Email</span>
                <a
                  href={sanitizeMailto(profile.email)}
                  className="text-[#4B5842] hover:text-[#151614] font-mono text-xs underline underline-offset-4 transition-colors"
                >
                  {profile.email}
                </a>
              </div>
            )}
            {sanitizePhoneHref(profile.phone) && (
              <div className="flex justify-between gap-4 py-1">
                <span className="text-[#5C5F57]">Phone</span>
                <a
                  href={sanitizePhoneHref(profile.phone)}
                  className="text-[#151614] hover:text-[#2C566E] font-mono text-xs transition-colors"
                >
                  {profile.phone}
                </a>
              </div>
            )}
            {sanitizeWhatsAppHref(profile.whatsapp) && (
              <div className="flex justify-between gap-4 py-1">
                <span className="text-[#5C5F57]">WhatsApp</span>
                <a
                  href={sanitizeWhatsAppHref(profile.whatsapp)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[#4B5842] hover:text-[#151614] transition-colors"
                >
                  <span>Chat</span>
                  <ArrowUpRight size={14} />
                </a>
              </div>
            )}
            {sanitizeHref(profile.githubUrl) && (
              <div className="flex justify-between gap-4 py-1">
                <span className="text-[#5C5F57]">GitHub</span>
                <a
                  href={sanitizeHref(profile.githubUrl)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[#151614] hover:text-[#4B5842] transition-colors"
                >
                  <span>View profile</span>
                  <ArrowUpRight size={14} />
                </a>
              </div>
            )}
            {sanitizeHref(profile.linkedinUrl) && (
              <div className="flex justify-between gap-4 py-1">
                <span className="text-[#5C5F57]">LinkedIn</span>
                <a
                  href={sanitizeHref(profile.linkedinUrl)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[#151614] hover:text-[#2C566E] transition-colors"
                >
                  <span>View profile</span>
                  <ArrowUpRight size={14} />
                </a>
              </div>
            )}
            {sanitizeHref(profile.websiteUrl) && (
              <div className="flex justify-between gap-4 py-1">
                <span className="text-[#5C5F57]">Website</span>
                <a
                  href={sanitizeHref(profile.websiteUrl)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[#151614] hover:text-[#2C566E] transition-colors"
                >
                  <span>Visit</span>
                  <ArrowUpRight size={14} />
                </a>
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-7 space-y-10">
          <div className="space-y-5 text-[16px] leading-[1.72] text-[#262723] max-w-[65ch]">
            {bioParagraphs.map((paragraph, i) => (
              <p key={i}>{paragraph}</p>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-5">
            <button
              type="button"
              onClick={onContact}
              className="inline-flex items-center gap-2 px-6 py-3 bg-[#151614] text-[#F6F4EF] hover:bg-[#4B5842] text-sm font-medium rounded-sm transition-colors"
            >
              <span>Get in touch</span>
              <ArrowRight size={16} />
            </button>
            <button
              type="button"
              onClick={onViewProjects}
              className="text-sm font-semibold text-[#151614] hover:text-[#4B5842] border-b border-[#151614]/30 hover:border-[#4B5842] py-1 transition-colors"
            >
              Browse projects
            </button>
          </div>

          {/* Real workspace photograph for visual depth */}
          <MediaFrame
            src={HERO_IMAGE}
            alt="Minimalist desk workspace with laptop and hand-drawn network diagrams"
            aspectClass="aspect-[16/9]"
            className="border border-[#DFDBD2] rounded-sm"
          />
        </div>
      </div>

      {/* Capabilities matrix — clean open hairline columns */}
      <section className="py-20 border-b border-[#DDD8CE] space-y-12">
        <div className="space-y-3 max-w-2xl">
          <p className="text-sm font-medium text-[#274D63]">Capabilities</p>
          <h2 className="font-display text-3xl md:text-5xl font-bold tracking-[-0.025em] text-[#141513]">
            Areas of focus and technical foundations.
          </h2>
        </div>

        <div className="border-t border-[#DDD8CE] grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-[#DDD8CE]">
          {SKILL_GROUPS.map((group, idx) => (
            <div
              key={group.title}
              className="py-8 md:px-8 md:first:pl-0 md:last:pr-0 space-y-5"
            >
              <div className="space-y-1">
                <span className="font-mono text-xs text-[#6B6D65] tabular-nums">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <h3 className="font-display text-xl font-semibold text-[#141513]">
                  {group.title}
                </h3>
              </div>
              <ul className="space-y-2.5 text-sm text-[#4D4F48]">
                {group.items.map((item) => (
                  <li key={item} className="leading-relaxed">
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* Hosting note */}
      <section className="pt-14 grid grid-cols-1 md:grid-cols-12 gap-6 text-sm text-[#5C5F57]">
        <div className="md:col-span-4 font-semibold text-[#151614]">
          How this portfolio is engineered
        </div>
        <div className="md:col-span-8 leading-relaxed max-w-[65ch]">
          Built with React, TypeScript, Vite, and Tailwind CSS, structured for Vercel Hobby deployment via GitHub integration. Dynamic content and private contact submissions run on Firebase Spark (Authentication and Cloud Firestore) protected by default-deny security rules.
        </div>
      </section>
    </div>
  );
};
