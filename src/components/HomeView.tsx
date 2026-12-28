import React, { useState, useEffect, Suspense, lazy } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Github,
  Globe,
  Linkedin,
  Mail,
  MessageCircle,
} from 'lucide-react';
import { Article, Project, RouteKey, SiteProfile } from '../types';
import { DEFAULT_PROFILE, HERO_ART_PORTRAIT } from '../data/mockData';
import { sanitizeHref, sanitizeMailto, sanitizeWhatsAppHref } from '../utils/safeUrl';
import { MediaFrame } from './MediaFrame';
import { HairlineRule, Reveal } from './Reveal';

// Code-split Three.js bundle so initial hero paint stays fast
const SecurityCoreScene = lazy(() =>
  import('./three/SecurityCoreScene').then((m) => ({ default: m.SecurityCoreScene }))
);

interface HomeViewProps {
  profile: SiteProfile;
  projects: Project[];
  articles: Article[];
  onNavigate: (route: RouteKey) => void;
  onSelectProject: (project: Project) => void;
  onSelectArticle: (article: Article) => void;
}

const DISCIPLINES = [
  {
    index: '01',
    title: 'Web Engineering',
    description: 'Responsive, maintainable full-stack applications built with React, TypeScript, and clean architecture.',
  },
  {
    index: '02',
    title: 'Cybersecurity',
    description: 'Auditing authentication flows, HTTP headers, database rules, and defensive lab practices.',
  },
  {
    index: '03',
    title: 'Network Analysis',
    description: 'Reading packet traces, DNS resolution, and TCP handshakes inside isolated classroom labs.',
  },
  {
    index: '04',
    title: 'Continuous Learning',
    description: 'Writing concise technical guides and building focused utilities that strengthen fundamentals.',
  },
];

const PROCESS_STEPS = [
  {
    num: '01',
    title: 'Threat model',
    description:
      'Map entry points, untrusted inputs, and data boundaries before sketching screens or writing routes.',
  },
  {
    num: '02',
    title: 'Architect',
    description:
      'Design clear data schemas, explicit permission rules, and calm component structure that scales cleanly.',
  },
  {
    num: '03',
    title: 'Build and harden',
    description:
      'Pair responsive interfaces with strict input validation, safe bindings, and least-privilege access.',
  },
  {
    num: '04',
    title: 'Verify and ship',
    description:
      'Audit edge cases, confirm production builds, and deploy reliably on lightweight infrastructure.',
  },
];

interface FocusDomain {
  id: string;
  label: string;
  index: string;
  heading: string;
  description: string;
  practices: string[];
  tools: string[];
  projectCategory: string;
}

const FOCUS_DOMAINS: FocusDomain[] = [
  {
    id: 'web',
    label: 'Web Engineering',
    index: '01',
    heading: 'Structured, accessible full-stack web apps built to stay fast.',
    description:
      'From calm editorial interfaces to database-backed portals, every component prioritizes readable state, crisp responsive layout, and zero unnecessary bloat.',
    practices: [
      'Component architecture with strict TypeScript contracts',
      'Clean responsive grids and keyboard-accessible controls',
      'Static-first builds tuned for fast, dependable hosting',
    ],
    tools: ['React', 'TypeScript', 'Tailwind CSS', 'Vite', 'Express', 'Vercel'],
    projectCategory: 'Web Development',
  },
  {
    id: 'network',
    label: 'Network Analysis',
    index: '02',
    heading: 'Reading wire-level traffic to spot anomalies and debug services.',
    description:
      'Hands-on coursework and independent tools inspecting DNS queries, TCP handshakes, retransmissions, and TLS metadata inside controlled lab captures.',
    practices: [
      'Parsing .pcap traces into readable protocol timelines',
      'Identifying repeated SYN bursts and failed handshakes',
      'Documenting findings clearly for lab reports and remediation',
    ],
    tools: ['Python', 'Scapy', 'TCP/IP', 'DNS', 'Wireshark', 'FastAPI'],
    projectCategory: 'Cyber Security',
  },
  {
    id: 'appsec',
    label: 'App Security',
    index: '03',
    heading: 'Defensive defaults baked straight into authentication and rules.',
    description:
      'Security belongs at the boundary, not just the interface. I practice hardening sessions, cookies, headers, and Firestore rules against common OWASP Top 10 flaws.',
    practices: [
      'Default-deny Firestore rules with schema and email validation',
      'Protecting against XSS, CSRF, and broken access control',
      'Separating public portfolio data from private submissions',
    ],
    tools: ['OWASP Top 10', 'Firebase Auth', 'Firestore Rules', 'CSP', 'TOTP / WebAuthn'],
    projectCategory: 'Web Development',
  },
  {
    id: 'systems',
    label: 'Systems & Linux',
    index: '04',
    heading: 'Pragmatic command-line tooling for authorized lab environments.',
    description:
      'Automating routine checks across local VMs — inspecting open ports, validating TLS certificate windows, and generating deterministic JSON or Markdown snapshots.',
    practices: [
      'Concurrent socket checks scoped to authorized lab subnets',
      'Certificate expiration auditing and banner capture',
      'Linux administration, shell scripting, and process isolation',
    ],
    tools: ['Linux', 'Python AsyncIO', 'OpenSSL', 'Git', 'Bash'],
    projectCategory: 'Systems',
  },
];

export const HomeView: React.FC<HomeViewProps> = ({
  profile,
  projects,
  articles,
  onNavigate,
  onSelectProject,
  onSelectArticle,
}) => {
  const [activeDomainId, setActiveDomainId] = useState<string>(FOCUS_DOMAINS[0].id);
  const publishedArticles = articles.filter((a) => a.published);
  const [hoveredArticleId, setHoveredArticleId] = useState<string | null>(null);

  const previewArticle =
    publishedArticles.find((a) => a.id === hoveredArticleId) || publishedArticles[0] || null;

  useEffect(() => {
    if (!hoveredArticleId && publishedArticles[0]) {
      setHoveredArticleId(publishedArticles[0].id);
    }
  }, [publishedArticles, hoveredArticleId]);

  const activeDomain = FOCUS_DOMAINS.find((d) => d.id === activeDomainId) || FOCUS_DOMAINS[0];
  const matchedProject =
    projects.find((p) => p.category === activeDomain.projectCategory) || projects[0] || null;

  const showcaseProjects = projects.slice(0, 4);
  const leadProject = showcaseProjects[0] || null;
  const secondaryProjects = showcaseProjects.slice(1);

  const customHeroPortrait = sanitizeHref(profile.heroPortraitUrl);
  const isDefaultPortrait =
    !customHeroPortrait &&
    (!profile.portraitUrl ||
      profile.portraitUrl === DEFAULT_PROFILE.portraitUrl ||
      profile.portraitUrl.includes('about_student_portrait'));
  const heroPortraitSrc = customHeroPortrait
    ? customHeroPortrait
    : isDefaultPortrait
    ? HERO_ART_PORTRAIT
    : sanitizeHref(profile.portraitUrl);

  const safeGithub = sanitizeHref(profile.githubUrl);
  const safeLinkedin = sanitizeHref(profile.linkedinUrl);
  const safeWhatsapp = sanitizeWhatsAppHref(profile.whatsapp);
  const safeWebsite = sanitizeHref(profile.websiteUrl);
  const safeMailto = sanitizeMailto(profile.email);

  const nameParts = profile.fullName.trim().split(/\s+/);
  const firstName = nameParts[0] || 'Collins';
  const lastName = nameParts.slice(1).join(' ') || 'Bawa';

  const handleLink = (e: React.MouseEvent<HTMLAnchorElement>, route: RouteKey) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    onNavigate(route);
  };

  return (
    <div className="overflow-x-clip">
      {/* 1. HERO — Calm gallery monograph split, zero diagonal wedges or tick clutter */}
      <section className="bg-[#F6F4EF] border-b border-[#DDD8CE]">
        <div className="max-w-[1320px] mx-auto px-6 pt-12 pb-14 lg:pt-16 lg:pb-0">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-stretch">
            {/* Left Column: Poster-Scale Typography */}
            <div className="lg:col-span-7 flex flex-col justify-between lg:pb-16 space-y-10">
              <div className="space-y-8">
                <p className="hero-enter text-sm font-medium text-[#43513B]">
                  {profile.heroGreeting?.trim() || "Hello, I'm"}
                </p>

                <h1 className="hero-enter-delay-1 font-display font-bold tracking-[-0.045em] leading-[0.9] text-[clamp(3.6rem,8.4vw,7.25rem)]">
                  <span className="block text-[#141513]">{firstName}</span>
                  <span className="block text-[#43513B]">{lastName}</span>
                </h1>

                <div className="hero-enter-delay-2 space-y-3.5 max-w-[54ch]">
                  <p className="text-lg md:text-[22px] font-medium text-[#141513] leading-[1.35] tracking-[-0.015em]">
                    {profile.headline?.trim() || 'Web Developer & Cybersecurity Student'}
                  </p>
                  <p className="text-[15px] md:text-base leading-[1.7] text-[#4D4F48] max-w-[49ch]">
                    {profile.tagline}
                  </p>
                </div>

                <div className="hero-enter-delay-3 flex flex-wrap items-center gap-6 pt-2">
                  <a
                    href="/projects"
                    onClick={(e) => handleLink(e, 'projects')}
                    className="press-tactile group inline-flex items-center gap-2.5 px-7 py-3.5 bg-[#141513] text-[#F6F4EF] hover:bg-[#43513B] text-sm font-medium rounded-[3px] whitespace-nowrap shrink-0"
                  >
                    <span>View projects</span>
                    <ArrowRight size={16} className="transition-transform duration-200 group-hover:translate-x-1" />
                  </a>

                  <a
                    href="/contact"
                    onClick={(e) => handleLink(e, 'contact')}
                    className="editorial-link text-sm font-semibold text-[#141513] hover:text-[#274D63] py-1 whitespace-nowrap shrink-0 transition-colors"
                  >
                    <span>Get in touch</span>
                    <ArrowUpRight size={15} />
                  </a>
                </div>
              </div>

              {/* Clean unboxed social links */}
              <div className="hero-enter-delay-3 flex flex-wrap items-center gap-5 pt-4 text-[#4D4F48]">
                {safeGithub && (
                  <a
                    href={safeGithub}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="GitHub profile"
                    className="inline-flex items-center gap-1.5 text-xs font-medium hover:text-[#141513] transition-colors"
                  >
                    <Github size={16} strokeWidth={1.7} />
                    <span>GitHub</span>
                  </a>
                )}
                {safeLinkedin && (
                  <a
                    href={safeLinkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="LinkedIn profile"
                    className="inline-flex items-center gap-1.5 text-xs font-medium hover:text-[#141513] transition-colors"
                  >
                    <Linkedin size={16} strokeWidth={1.7} />
                    <span>LinkedIn</span>
                  </a>
                )}
                {safeWhatsapp && (
                  <a
                    href={safeWhatsapp}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Message on WhatsApp"
                    className="inline-flex items-center gap-1.5 text-xs font-medium hover:text-[#43513B] transition-colors"
                  >
                    <MessageCircle size={16} strokeWidth={1.7} />
                    <span>WhatsApp</span>
                  </a>
                )}
                {safeMailto && (
                  <a
                    href={safeMailto}
                    aria-label="Send email"
                    className="inline-flex items-center gap-1.5 text-xs font-medium hover:text-[#274D63] transition-colors"
                  >
                    <Mail size={16} strokeWidth={1.7} />
                    <span>Email</span>
                  </a>
                )}
                {safeWebsite && (
                  <a
                    href={safeWebsite}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Website"
                    className="inline-flex items-center gap-1.5 text-xs font-medium hover:text-[#274D63] transition-colors"
                  >
                    <Globe size={16} strokeWidth={1.7} />
                    <span>Website</span>
                  </a>
                )}
              </div>
            </div>

            {/* Right Column: Unobstructed Editorial Portrait */}
            <div className="lg:col-span-5 flex items-end justify-center lg:justify-end">
              <div className="w-full max-w-[490px] bg-[#EAE6DC] rounded-t-[4px] overflow-hidden border-t border-x border-[#DDD8CE] lg:border-b-0">
                <img
                  src={heroPortraitSrc}
                  alt={`Portrait of ${profile.fullName}`}
                  fetchPriority="high"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className={
                    isDefaultPortrait
                      ? 'w-full h-auto block mix-blend-multiply select-none'
                      : 'w-full aspect-[3/4] object-cover object-top block'
                  }
                />
              </div>
            </div>
          </div>
        </div>

        {/* Clean full-width metadata strip directly below hero split */}
        <div className="border-t border-[#DDD8CE] bg-[#FAF9F6]">
          <div className="max-w-[1320px] mx-auto px-6 py-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 text-sm">
            <div className="space-y-0.5">
              <p className="text-xs text-[#6B6D65]">Discipline</p>
              <p className="font-medium text-[#141513]">Computer Science &amp; Cyber Security</p>
            </div>
            <div className="space-y-0.5">
              <p className="text-xs text-[#6B6D65]">Program</p>
              <p className="font-medium text-[#141513]">{profile.degree}</p>
            </div>
            <div className="space-y-0.5">
              <p className="text-xs text-[#6B6D65]">Location</p>
              <p className="font-medium text-[#141513]">{profile.location}</p>
            </div>
            <div className="space-y-0.5">
              <p className="text-xs text-[#6B6D65]">Status</p>
              <p className="font-medium text-[#43513B] truncate">{profile.availability}</p>
            </div>
          </div>
        </div>
      </section>

      {/* 2. ABOUT & APPROACH — Calm open typography, zero icon sticker boxes */}
      <section className="bg-[#FAF9F6] border-b border-[#DDD8CE] py-20 lg:py-28">
        <div className="max-w-[1320px] mx-auto px-6 space-y-20">
          <Reveal className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
            <div className="lg:col-span-5 space-y-6">
              <p className="text-sm font-medium text-[#43513B]">About</p>
              <h2 className="font-display text-3xl md:text-[46px] font-bold tracking-[-0.03em] leading-[1.05] text-[#141513]">
                Thoughtful software shaped by defensive thinking.
              </h2>
              <p className="text-[15.5px] leading-[1.72] text-[#4D4F48] max-w-[46ch]">
                {profile.aboutIntro?.trim() ||
                  "I'm a Computer Science student focused on web development, cybersecurity, and practical problem-solving. I build dependable software while studying how real systems stay protected."}
              </p>
              <div className="pt-1">
                <a
                  href="/about"
                  onClick={(e) => handleLink(e, 'about')}
                  className="editorial-link text-sm font-semibold text-[#141513] hover:text-[#43513B] transition-colors"
                >
                  <span>Read full profile</span>
                  <ArrowRight size={15} />
                </a>
              </div>
            </div>

            <div className="lg:col-span-7 divide-y divide-[#DDD8CE] border-y border-[#DDD8CE]">
              {DISCIPLINES.map((item) => (
                <div
                  key={item.title}
                  className="py-6 grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-6 items-baseline"
                >
                  <span className="sm:col-span-1 font-mono text-xs text-[#6B6D65] tabular-nums">
                    {item.index}
                  </span>
                  <h3 className="sm:col-span-4 font-display text-lg font-semibold text-[#141513]">
                    {item.title}
                  </h3>
                  <p className="sm:col-span-7 text-sm leading-[1.65] text-[#4D4F48]">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </Reveal>

          {/* Calm 4-column approach strip */}
          <div className="space-y-10">
            <HairlineRule />
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div className="space-y-2">
                <p className="text-sm font-medium text-[#274D63]">Approach</p>
                <h3 className="font-display text-2xl md:text-[38px] font-bold tracking-[-0.025em] leading-[1.08] text-[#141513] max-w-2xl">
                  Security considered from the first sketch through deployment.
                </h3>
              </div>
            </div>
            <div className="border-t border-[#DDD8CE] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#DDD8CE]">
              {PROCESS_STEPS.map((step, idx) => (
                <Reveal
                  key={step.num}
                  delayMs={idx * 55}
                  className="py-8 px-1 sm:px-6 lg:first:pl-0 lg:last:pr-0 space-y-3"
                >
                  <span className="font-mono text-xs text-[#43513B] tabular-nums block">
                    {step.num}
                  </span>
                  <h4 className="font-display text-xl font-semibold tracking-[-0.015em] text-[#141513]">
                    {step.title}
                  </h4>
                  <p className="text-sm leading-[1.65] text-[#4D4F48]">
                    {step.description}
                  </p>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 3. SELECTED PROJECTS — Clean editorial magazine spreads, zero bordered badges */}
      <section className="bg-[#F6F4EF] py-20 lg:py-28">
        <div className="max-w-[1320px] mx-auto px-6 space-y-20">
          <Reveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
            <div className="space-y-2">
              <p className="text-sm font-medium text-[#43513B]">Selected work</p>
              <h2 className="font-display text-4xl md:text-[52px] font-bold tracking-[-0.035em] leading-[1.02] text-[#141513]">
                Featured projects
              </h2>
            </div>

            <a
              href="/projects"
              onClick={(e) => handleLink(e, 'projects')}
              className="editorial-link text-sm font-semibold text-[#141513] hover:text-[#43513B] whitespace-nowrap shrink-0 w-fit"
            >
              <span>View all ({projects.length})</span>
              <ArrowRight size={15} />
            </a>
          </Reveal>

          {/* Lead Showcase 01 */}
          {leadProject && (
            <Reveal>
              <article className="group border-t border-[#DDD8CE] pt-10">
                <button
                  type="button"
                  onClick={() => onSelectProject(leadProject)}
                  className="w-full text-left grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center focus:outline-none focus-visible:ring-2 focus-visible:ring-[#43513B] focus-visible:ring-offset-4 focus-visible:ring-offset-[#F6F4EF] rounded-[4px]"
                >
                  <div className="lg:col-span-8 overflow-hidden bg-[#141513] rounded-[4px]">
                    <MediaFrame
                      src={leadProject.imageUrl}
                      alt={leadProject.title}
                      aspectClass="aspect-[16/10]"
                      imgClassName="transition-transform duration-700 group-hover:scale-[1.03]"
                    />
                  </div>

                  <div className="lg:col-span-4 flex flex-col justify-between space-y-6">
                    <div className="space-y-4">
                      <div className="flex items-baseline justify-between gap-4 border-b border-[#DDD8CE] pb-3">
                        <span className="font-display text-5xl font-bold tracking-[-0.04em] text-[#43513B] tabular-nums leading-none">
                          01
                        </span>
                        <span className="text-xs font-medium text-[#4D4F48] tabular-nums">
                          {leadProject.category} <span aria-hidden="true">·</span> {leadProject.year}
                        </span>
                      </div>

                      <h3 className="font-display text-3xl md:text-[34px] font-bold tracking-[-0.025em] leading-[1.08] text-[#141513] group-hover:text-[#43513B] transition-colors">
                        {leadProject.title}
                      </h3>
                      <p className="text-[15px] leading-[1.68] text-[#4D4F48]">
                        {leadProject.summary}
                      </p>
                      <p className="text-xs font-mono text-[#6B6D65]">
                        {leadProject.techStack.join(' · ')}
                      </p>
                    </div>

                    <div className="pt-2">
                      <span className="inline-flex items-center gap-3 text-sm font-semibold text-[#141513] group-hover:text-[#43513B] transition-colors">
                        <span>Inspect case study</span>
                        <ArrowUpRight size={17} className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </span>
                    </div>
                  </div>
                </button>
              </article>
            </Reveal>
          )}

          {/* Alternating Rows 02–04 */}
          <div className="space-y-16 lg:space-y-24">
            {secondaryProjects.map((project, idx) => {
              const displayIndex = String(idx + 2).padStart(2, '0');
              const imageRight = idx % 2 === 0;
              return (
                <Reveal key={project.id} delayMs={50}>
                  <article className="group border-t border-[#DDD8CE] pt-10">
                    <button
                      type="button"
                      onClick={() => onSelectProject(project)}
                      className="w-full text-left grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center focus:outline-none focus-visible:ring-2 focus-visible:ring-[#43513B] focus-visible:ring-offset-4 focus-visible:ring-offset-[#F6F4EF] rounded-[4px]"
                    >
                      <div
                        className={`lg:col-span-6 overflow-hidden rounded-[4px] bg-[#ECE9E1] ${
                          imageRight ? 'lg:order-2' : 'lg:order-1'
                        }`}
                      >
                        <MediaFrame
                          src={project.imageUrl}
                          alt={project.title}
                          aspectClass="aspect-[16/10]"
                          imgClassName="transition-transform duration-700 group-hover:scale-[1.03]"
                        />
                      </div>

                      <div
                        className={`lg:col-span-6 space-y-5 ${
                          imageRight ? 'lg:order-1 lg:pr-6' : 'lg:order-2 lg:pl-6'
                        }`}
                      >
                        <div className="flex items-baseline justify-between gap-4 border-b border-[#DDD8CE] pb-3">
                          <span className="font-display text-4xl font-bold tracking-[-0.04em] text-[#C8C3B8] group-hover:text-[#43513B] transition-colors tabular-nums leading-none">
                            {displayIndex}
                          </span>
                          <span className="text-xs font-medium text-[#4D4F48] tabular-nums">
                            {project.category} <span aria-hidden="true">·</span> {project.year}
                          </span>
                        </div>

                        <h3 className="font-display text-2xl md:text-4xl font-bold tracking-[-0.025em] leading-[1.1] text-[#141513] group-hover:text-[#43513B] transition-colors">
                          {project.title}
                        </h3>
                        <p className="text-[15px] leading-[1.7] text-[#4D4F48] max-w-[54ch]">
                          {project.summary}
                        </p>
                        <div className="flex flex-wrap items-center justify-between gap-4 pt-3">
                          <span className="text-xs font-mono text-[#6B6D65]">
                            {project.techStack.slice(0, 4).join(' · ')}
                          </span>
                          <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#141513] group-hover:text-[#43513B] transition-colors">
                            <span>Open</span>
                            <ArrowRight size={15} className="transition-transform duration-200 group-hover:translate-x-1" />
                          </span>
                        </div>
                      </div>
                    </button>
                  </article>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. INTERACTIVE 3D DEFENSE-IN-DEPTH MODEL */}
      <section className="bg-[#141513] text-[#F6F4EF] border-b border-[#252722] py-20 lg:py-24">
        <div className="max-w-[1320px] mx-auto px-6 space-y-10">
          <Reveal className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="space-y-2.5">
              <p className="text-sm font-medium text-[#9EC3D6]">Interactive model</p>
              <h2 className="font-display text-3xl md:text-5xl font-bold tracking-[-0.03em] leading-[1.06] text-[#F6F4EF]">
                Defense in depth, explored in 3D.
              </h2>
            </div>
            <p className="text-sm leading-relaxed text-[#C2C8CC] max-w-[48ch]">
              Each concentric ring represents a security boundary — perimeter checks, encrypted transport, access rules, and the protected data core. Click any layer or drag to orbit.
            </p>
          </Reveal>

          <Reveal delayMs={50}>
            <Suspense
              fallback={
                <div className="w-full h-[500px] sm:h-[560px] lg:h-[620px] bg-[#191B17] border border-[#2C2F29] rounded-[4px] flex items-center justify-center text-xs font-mono text-[#A8B49B]">
                  Loading interactive 3D core...
                </div>
              }
            >
              <SecurityCoreScene />
            </Suspense>
          </Reveal>
        </div>
      </section>

      {/* 5. CAPABILITIES BAND — Clean obsidian editorial tabs, zero chip boxes or tick canvas */}
      <section className="bg-[#141513] text-[#F6F4EF] py-20 lg:py-28">
        <div className="max-w-[1320px] mx-auto px-6 space-y-12">
          <Reveal className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-[#2C2E29] pb-10">
            <div className="space-y-2.5">
              <p className="text-sm font-medium text-[#A8B49B]">Technical depth</p>
              <h2 className="font-display text-3xl md:text-5xl font-bold tracking-[-0.03em] leading-[1.06] text-[#F6F4EF]">
                Two disciplines, one craft.
              </h2>
            </div>
            <p className="text-sm leading-relaxed text-[#B8BAB3] max-w-[46ch]">
              Select a domain to explore the practices, tools, and corresponding project work behind my studies.
            </p>
          </Reveal>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
            <div
              role="tablist"
              aria-label="Technical domains"
              className="lg:col-span-4 flex flex-col divide-y divide-[#2C2E29] border-y border-[#2C2E29]"
            >
              {FOCUS_DOMAINS.map((domain) => {
                const isActive = domain.id === activeDomain.id;
                return (
                  <button
                    key={domain.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveDomainId(domain.id)}
                    className={`press-tactile group py-5 px-4 text-left flex items-center justify-between gap-4 transition-colors ${
                      isActive
                        ? 'bg-[#2B3326] text-[#F6F4EF]'
                        : 'text-[#C6C8C1] hover:bg-[#1E201C] hover:text-[#F6F4EF]'
                    }`}
                  >
                    <span className="flex items-center gap-4">
                      <span className="font-mono text-xs tabular-nums text-[#8F9488]">
                        {domain.index}
                      </span>
                      <span className="font-display text-lg font-semibold tracking-[-0.01em]">
                        {domain.label}
                      </span>
                    </span>
                    <ArrowRight
                      size={15}
                      className={`transition-transform duration-200 ${
                        isActive ? 'translate-x-0.5 text-[#F6F4EF]' : 'opacity-40 group-hover:opacity-100 group-hover:translate-x-0.5'
                      }`}
                    />
                  </button>
                );
              })}
            </div>

            <div
              key={activeDomain.id}
              role="tabpanel"
              className="lg:col-span-8 space-y-8 tab-enter"
            >
              <div className="space-y-4">
                <p className="text-xs font-mono text-[#9EC3D6] tabular-nums">
                  {activeDomain.index} · {activeDomain.label}
                </p>
                <h3 className="font-display text-2xl md:text-4xl font-semibold tracking-[-0.025em] leading-[1.12] text-[#F6F4EF]">
                  {activeDomain.heading}
                </h3>
                <p className="text-[15.5px] leading-[1.72] text-[#C4C6BE] max-w-[62ch]">
                  {activeDomain.description}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pt-6 border-t border-[#2C2E29]">
                <div className="md:col-span-7 space-y-3">
                  <p className="text-xs font-medium text-[#9A9E94]">Applied practices</p>
                  <ul className="space-y-2.5 text-sm text-[#E5E6E1]">
                    {activeDomain.practices.map((item) => (
                      <li key={item} className="leading-relaxed">
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="md:col-span-5 space-y-3">
                  <p className="text-xs font-medium text-[#9A9E94]">Core stack</p>
                  <p className="text-sm font-mono leading-[1.9] text-[#DCE1D6]">
                    {activeDomain.tools.join(' · ')}
                  </p>
                </div>
              </div>

              {matchedProject && (
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => onSelectProject(matchedProject)}
                    className="editorial-link text-sm font-semibold text-[#F6F4EF] hover:text-[#9EC3D6] transition-colors"
                  >
                    <span>See related project: {matchedProject.title}</span>
                    <ArrowUpRight size={15} />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 6. RESEARCH & WRITING LEDGER — Clean broadsheet rows, zero pill boxes */}
      <section className="bg-[#FAF9F6] border-b border-[#DDD8CE] py-20 lg:py-28">
        <div className="max-w-[1320px] mx-auto px-6 space-y-12">
          <Reveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-2">
              <p className="text-sm font-medium text-[#274D63]">Writing</p>
              <h2 className="font-display text-3xl md:text-[46px] font-bold tracking-[-0.03em] leading-[1.05] text-[#141513]">
                Research and notes
              </h2>
            </div>
            <a
              href="/research"
              onClick={(e) => handleLink(e, 'research')}
              className="editorial-link text-sm font-semibold text-[#141513] hover:text-[#43513B] whitespace-nowrap shrink-0"
            >
              <span>All notes ({publishedArticles.length})</span>
              <ArrowRight size={15} />
            </a>
          </Reveal>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
            <div className="lg:col-span-7 divide-y divide-[#DDD8CE] border-y border-[#DDD8CE]">
              {publishedArticles.slice(0, 4).map((article, idx) => {
                const isActive = previewArticle?.id === article.id;
                return (
                  <button
                    key={article.id}
                    type="button"
                    onMouseEnter={() => setHoveredArticleId(article.id)}
                    onFocus={() => setHoveredArticleId(article.id)}
                    onClick={() => onSelectArticle(article)}
                    className={`group w-full py-7 text-left flex flex-col gap-2.5 transition-colors px-4 -mx-4 rounded-[3px] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#43513B] ${
                      isActive ? 'bg-[#EFECE4]' : 'hover:bg-[#EFECE4]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-4 text-xs font-mono text-[#6B6D65] tabular-nums">
                      <span>
                        <span className={isActive ? 'text-[#274D63] font-semibold' : ''}>
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <span className="mx-2" aria-hidden="true">·</span>
                        <span>{article.category}</span>
                      </span>
                      <span>
                        {article.dateLabel} <span aria-hidden="true">·</span> {article.readTime}
                      </span>
                    </div>

                    <div className="flex items-start justify-between gap-6">
                      <h3
                        className={`font-display text-xl md:text-2xl font-semibold tracking-[-0.015em] transition-colors ${
                          isActive ? 'text-[#43513B]' : 'text-[#141513] group-hover:text-[#43513B]'
                        }`}
                      >
                        {article.title}
                      </h3>
                      <ArrowUpRight
                        size={18}
                        className={`shrink-0 mt-1 transition-all duration-200 ${
                          isActive
                            ? 'text-[#43513B] translate-x-0.5 -translate-y-0.5'
                            : 'text-[#8C8F87] group-hover:text-[#43513B]'
                        }`}
                      />
                    </div>
                  </button>
                );
              })}
            </div>

            {previewArticle && (
              <div className="hidden lg:block lg:col-span-5 lg:sticky lg:top-24">
                <button
                  type="button"
                  onClick={() => onSelectArticle(previewArticle)}
                  className="lift-editorial w-full text-left bg-[#FFFFFF] border border-[#DDD8CE] hover:border-[#43513B] rounded-[4px] overflow-hidden group"
                >
                  <MediaFrame
                    src={previewArticle.imageUrl || '/src/assets/images/project_auth_vault_1797624656747.jpg'}
                    alt={previewArticle.title}
                    aspectClass="aspect-[16/10]"
                    imgClassName="transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                  <div className="p-6 space-y-3 border-t border-[#DDD8CE]">
                    <p className="text-xs font-mono text-[#274D63] tabular-nums">
                      {previewArticle.category} <span aria-hidden="true">·</span> {previewArticle.readTime}
                    </p>
                    <p className="text-sm leading-[1.68] text-[#4D4F48]">
                      {previewArticle.summary}
                    </p>
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#141513] group-hover:text-[#43513B] pt-1">
                      <span>Read full note</span>
                      <ArrowRight size={13} />
                    </span>
                  </div>
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 7. CLOSING INVITATION — Quiet deep olive-charcoal plate */}
      <section className="max-w-[1320px] mx-auto px-6 pt-20">
        <Reveal>
          <div className="bg-[#2B3326] text-[#F6F4EF] rounded-[4px] px-8 py-16 md:px-16 md:py-20">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-10">
              <div className="space-y-4 max-w-2xl">
                <p className="text-sm font-medium text-[#CFD8C7]">
                  Open for opportunities
                </p>
                <h2 className="font-display text-3xl md:text-4xl lg:text-[46px] font-bold tracking-[-0.025em] leading-[1.06] text-[#F6F4EF]">
                  {profile.closingTitle?.trim() || "Let's build something dependable and secure."}
                </h2>
                <p className="text-[15.5px] leading-relaxed text-[#DDE2D8] max-w-xl">
                  {profile.availability}. Send a message directly without needing to create an account.
                </p>
              </div>

              <a
                href="/contact"
                onClick={(e) => handleLink(e, 'contact')}
                className="press-tactile group inline-flex items-center justify-center gap-2.5 px-7 py-3.5 bg-[#F6F4EF] text-[#141513] hover:bg-[#EBF1F4] hover:text-[#274D63] text-sm font-semibold rounded-[3px] whitespace-nowrap shrink-0 w-fit"
              >
                <span>Start a conversation</span>
                <ArrowRight size={16} className="transition-transform duration-200 group-hover:translate-x-1" />
              </a>
            </div>
          </div>
        </Reveal>
      </section>
    </div>
  );
};
