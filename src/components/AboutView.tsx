import React, { useState } from 'react';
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
import { SkillStackDiagram } from './SkillStackDiagram';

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
  const [activeSkillIdx, setActiveSkillIdx] = useState<number | null>(0);

  return (
    <div className="max-w-[1320px] mx-auto px-6 py-14 md:py-20">
      <div className="border-b border-[#DFDBD2] pb-12 mb-16 flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-3">
          <p className="text-xs font-mono tracking-[0.06em] uppercase text-[#2C566E]">
            Profile
          </p>
          <h1 className="font-display text-4xl md:text-6xl font-bold tracking-[-0.03em] leading-[1.04] text-[#151614]">
            About <span className="text-[#4B5842]">{profile.fullName}</span>
          </h1>
          <p className="text-base text-[#4A4C46] leading-relaxed max-w-[60ch]">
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
        <div className="lg:col-span-5 relative">
          <div className="relative">
            <div aria-hidden="true" className="hidden sm:block absolute -left-3 -bottom-3 w-full h-full bg-[#4B5842] rounded-[2px]" />
            <div className="relative z-10 overflow-hidden border border-[#DFDBD2] bg-[#FAF9F6] rounded-[2px]">
              <MediaFrame
                src={profile.portraitUrl}
                alt={`Portrait of ${profile.fullName}`}
                aspectClass="aspect-[3/4]"
                imgClassName="object-top"
                fallbackLabel={profile.fullName}
                priority
              />
            </div>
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

      {/* Capabilities matrix with purposeful interactive 3-tier stack diagram */}
      <section className="py-20 border-b border-[#DFDBD2]">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center mb-12">
          <div className="lg:col-span-6 space-y-3">
            <p className="text-xs font-mono uppercase tracking-[0.06em] text-[#2C566E]">
              Technical matrix
            </p>
            <h2 className="font-display text-3xl md:text-5xl font-bold tracking-[-0.025em] text-[#151614]">
              Areas of focus &amp; <span className="text-[#4B5842]">technical skills</span>
            </h2>
            <p className="text-sm text-[#4A4C46] leading-relaxed max-w-[50ch]">
              Select a layer in the elevation diagram or hover a pillar below to inspect how security, web engineering, and computer science foundations reinforce each other.
            </p>
          </div>
          <div className="lg:col-span-6">
            <SkillStackDiagram activeIndex={activeSkillIdx} onSelect={setActiveSkillIdx} />
          </div>
        </div>
        <div className="relative z-10 grid grid-cols-1 md:grid-cols-3 gap-7">
          {SKILL_GROUPS.map((group, idx) => {
            const isActive = activeSkillIdx === idx;
            const accentBorder =
              idx === 0 ? 'border-[#2C566E]' : idx === 1 ? 'border-[#4B5842]' : 'border-[#151614]';
            const dotColor =
              idx === 0 ? 'bg-[#2C566E]' : idx === 1 ? 'bg-[#4B5842]' : 'bg-[#151614]';
            const activeRing =
              idx === 0
                ? 'bg-[#F5F9FB] border-[#2C566E]'
                : idx === 1
                ? 'bg-[#F4F6F2] border-[#4B5842]'
                : 'bg-[#F4F2ED] border-[#151614]';
            return (
              <div
                key={group.title}
                onMouseEnter={() => setActiveSkillIdx(idx)}
                onClick={() => setActiveSkillIdx(idx)}
                className={`lift-editorial cursor-pointer border rounded-sm p-7 space-y-5 ${
                  isActive ? activeRing : 'bg-[#FFFFFF] border-[#DFDBD2] hover:border-[#6E9AB2]'
                }`}
              >
                <h3 className={`text-sm font-semibold text-[#151614] pb-3 border-b-2 ${accentBorder}`}>
                  {group.title}
                </h3>
                <ul className="space-y-2.5 text-sm text-[#4A4C46]">
                  {group.items.map((item) => (
                    <li key={item} className="flex items-center gap-2.5">
                      <span className={`w-1.5 h-1.5 ${dotColor} shrink-0`} aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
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
