import React, { useState, useEffect, Suspense, lazy } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Code2,
  Github,
  GraduationCap,
  Layers,
  Lightbulb,
  Linkedin,
  Lock,
  Mail,
  Network,
  MessageCircle,
  Globe,
  ShieldCheck,
  Terminal,
} from 'lucide-react';
import { Article, Project, RouteKey, SiteProfile } from '../types';
import { DEFAULT_PROFILE, HERO_ART_PORTRAIT } from '../data/mockData';
import { sanitizeHref, sanitizeMailto, sanitizeWhatsAppHref } from '../utils/safeUrl';
import { MediaFrame } from './MediaFrame';
import { HairlineRule, Reveal } from './Reveal';
import { CanvasFieldSurface } from './CanvasFieldSurface';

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
    icon: Code2,
    title: 'Web Development',
    description: 'Responsive, maintainable full-stack applications with React & TypeScript.',
  },
  {
    icon: ShieldCheck,
    title: 'Cybersecurity',
    description: 'Auditing auth flows, headers, rules, and defensive lab practices.',
  },
  {
    icon: Lightbulb,
    title: 'Problem Solving',
    description: 'Turning open-ended coursework and product needs into working tools.',
  },
  {
    icon: BookOpen,
    title: 'Continuous Learning',
    description: 'Packet analysis, isolated VMs, and concise technical documentation.',
  },
];

const PROCESS_STEPS = [
  {
    num: '01',
    title: 'Threat Model',
    description:
      'Map entry points, untrusted inputs, and data boundaries before sketching screens or writing routes.',
  },
  {
    num: '02',
    title: 'Architect',
    description:
      'Design clean data schemas, explicit permission rules, and calm component structure that scales.',
  },
  {
    num: '03',
    title: 'Build & Harden',
    description:
      'Implement responsive interfaces alongside input validation, safe bindings, and least-privilege access.',
  },
  {
    num: '04',
    title: 'Verify & Ship',
    description:
      'Audit edge cases, verify production builds, and deploy cleanly on zero-waste infrastructure.',
  },
];

interface FocusDomain {
  id: string;
  label: string;
  index: string;
  icon: React.ComponentType<{ size?: number; strokeWidth?: number; className?: string }>;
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
    icon: Layers,
    heading: 'Structured, accessible full-stack web apps built to stay fast.',
    description:
      'From semantic editorial interfaces to dynamic database-backed portals, every component prioritizes readable state, crisp responsive layout, and zero unnecessary bloat.',
    practices: [
      'Component architecture with strict TypeScript contracts',
      'Clean responsive grids and keyboard-accessible controls',
      'Static-first builds tuned for Vercel Hobby & GitHub CI',
    ],
    tools: ['React', 'TypeScript', 'Tailwind CSS', 'Vite', 'Express', 'Vercel'],
    projectCategory: 'Web Development',
  },
  {
    id: 'network',
    label: 'Network Analysis',
    index: '02',
    icon: Network,
    heading: 'Reading wire-level traffic to spot anomalies and debug services.',
    description:
      'Hands-on coursework and independent tools inspecting DNS queries, TCP handshakes, retransmissions, and TLS metadata inside controlled classroom and home lab captures.',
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
    icon: Lock,
    heading: 'Defensive defaults baked straight into authentication and rules.',
    description:
      'Security belongs at the boundary, not just the UI. I practice hardening sessions, cookies, headers, and Firestore rules against common OWASP Top 10 failure modes.',
    practices: [
      'Default-deny Firestore rules with schema & email validation',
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
    icon: Terminal,
    heading: 'Pragmatic command-line tooling for authorized lab environments.',
    description:
      'Automating routine checks across local VMs—inspecting open ports, validating TLS certificate windows, and generating deterministic JSON or Markdown snapshots.',
    practices: [
      'Concurrent socket checks scoped to authorized lab subnets',
      'Certificate expiration auditing and banner capture',
      'Linux administration, shell scripting, and process isolation',
    ],
    tools: ['Linux', 'Python AsyncIO', 'OpenSSL', 'Git', 'Bash'],
    projectCategory: 'Systems',
  },
];

function getCategoryBadgeClasses(category: string): string {
  if (category === 'Cyber Security') {
    return 'bg-[#E9F1F5] border-[#C4D6E0] text-[#2C566E]';
  }
  if (category === 'Web Development') {
    return 'bg-[#EAECE6] border-[#C8CEC0] text-[#3D4A36]';
  }
  return 'bg-[#ECE9E1] border-[#D5D0C5] text-[#4A4C46]';
}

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
      {/* 1. HERO — Calm editorial paper ground, crisp typography & seamless cutout portrait */}
      <section className="relative bg-[#F6F4EF] border-b border-[#DFDBD2] lg:min-h-[82vh] flex items-end">
        {/* Clean right-edge architectural charcoal plane echoing the portrait framing */}
        <svg
          aria-hidden="true"
          viewBox="0 0 420 820"
          preserveAspectRatio="none"
          className="hidden lg:block pointer-events-none absolute right-0 top-0 h-full w-[16vw] max-w-[236px]"
        >
          <polygon points="172,0 420,0 420,820 0,820" fill="#151614" />
          <line x1="170" y1="0" x2="-2" y2="820" stroke="#4B5842" strokeWidth="4" />
          <line x1="178" y1="0" x2="6" y2="820" stroke="#6E9AB2" strokeWidth="1.5" />
        </svg>

        {/* Restrained interactive vector tick field behind hero copy */}
        <CanvasFieldSurface tone="light" spacing={58} className="opacity-55" />

        <div className="relative z-10 w-full max-w-[1320px] mx-auto px-6 pt-14 pb-16 lg:pt-20 lg:pb-0">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-end">
            {/* Left Column: Poster-Scale Typography */}
            <div className="lg:col-span-7 lg:pb-24 space-y-8">
              <div className="hero-enter flex items-center gap-3">
                <span className="w-7 h-px bg-[#4B5842]" aria-hidden="true" />
                <span className="text-xs font-mono tracking-[0.06em] uppercase text-[#52554D]">
                  {profile.heroGreeting?.trim() || "Hello, I'm"}
                </span>
              </div>

              <h1 className="hero-enter-delay-1 font-display font-bold tracking-[-0.045em] leading-[0.9] text-[clamp(3.6rem,9vw,7.4rem)]">
                <span className="block text-[#151614]">{firstName}</span>
                <span className="block text-[#4B5842]">{lastName}</span>
              </h1>

              <div className="hero-enter-delay-2 space-y-3.5 max-w-[54ch]">
                <p className="text-lg md:text-2xl font-semibold text-[#151614] tracking-[-0.015em]">
                  {profile.headline?.trim() || 'Web Developer & Cybersecurity Student'}
                </p>
                <p className="text-[15px] md:text-base leading-[1.7] text-[#4A4C46] max-w-[49ch]">
                  {profile.tagline}
                </p>
              </div>

              <div className="hero-enter-delay-3 flex flex-wrap items-center gap-3.5 pt-1">
                <a
                  href="/projects"
                  onClick={(e) => handleLink(e, 'projects')}
                  className="press-tactile group inline-flex items-center gap-2.5 px-7 py-3.5 bg-[#151614] text-[#F6F4EF] hover:bg-[#4B5842] text-sm font-medium rounded-[3px] transition-colors duration-200 whitespace-nowrap shrink-0"
                >
                  <span>View projects</span>
                  <ArrowRight size={16} className="transition-transform duration-200 group-hover:translate-x-1" />
                </a>

                <a
                  href="/contact"
                  onClick={(e) => handleLink(e, 'contact')}
                  className="press-tactile inline-flex items-center gap-2 px-7 py-3.5 bg-[#E9F1F5] border border-[#C4D6E0] text-[#2C566E] hover:bg-[#2C566E] hover:border-[#2C566E] hover:text-[#F6F4EF] text-sm font-medium rounded-[3px] transition-colors duration-200 whitespace-nowrap shrink-0"
                >
                  <span>Get in touch</span>
                  <Mail size={15} strokeWidth={1.75} />
                </a>
              </div>

              <div className="hero-enter-delay-3 flex flex-wrap items-center justify-between gap-6 pt-3 max-w-[460px]">
                <div className="flex items-center gap-4 text-[#151614]">
                  {safeGithub && (
                    <a
                      href={safeGithub}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="GitHub profile"
                      className="p-1.5 hover:text-[#4B5842] transition-colors"
                    >
                      <Github size={19} strokeWidth={1.8} />
                    </a>
                  )}
                  {safeLinkedin && (
                    <a
                      href={safeLinkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="LinkedIn profile"
                      className="p-1.5 hover:text-[#4B5842] transition-colors"
                    >
                      <Linkedin size={19} strokeWidth={1.8} />
                    </a>
                  )}
                  {safeMailto && (
                    <a
                      href={safeMailto}
                      aria-label="Send email"
                      className="p-1.5 hover:text-[#2C566E] transition-colors"
                    >
                      <Mail size={19} strokeWidth={1.8} />
                    </a>
                  )}
                  {safeWhatsapp && (
                    <a
                      href={safeWhatsapp}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Message on WhatsApp"
                      className="p-1.5 hover:text-[#4B5842] transition-colors"
                    >
                      <MessageCircle size={19} strokeWidth={1.8} />
                    </a>
                  )}
                  {safeWebsite && (
                    <a
                      href={safeWebsite}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Website"
                      className="p-1.5 hover:text-[#2C566E] transition-colors"
                    >
                      <Globe size={19} strokeWidth={1.8} />
                    </a>
                  )}
                </div>
                <span className="hidden sm:inline-flex items-center gap-2 text-xs text-[#5C5F57]">
                  <span className="w-6 h-px bg-[#CFCBC0]" aria-hidden="true" />
                  <span>Scroll to explore</span>
                </span>
              </div>
            </div>

            {/* Right Column: Clean Seamless Portrait + Single Quiet Credential Card */}
            <div className="lg:col-span-5 relative flex justify-center lg:justify-end">
              <div className="relative w-full max-w-[500px] lg:translate-y-4 z-20">
                <img
                  src={heroPortraitSrc}
                  alt={`Portrait of ${profile.fullName}`}
                  fetchPriority="high"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className={
                    isDefaultPortrait
                      ? 'relative z-10 w-full h-auto block mix-blend-multiply select-none'
                      : 'relative z-10 w-full aspect-[3/4] object-cover object-top rounded-[3px] border border-[#DFDBD2]'
                  }
                />

                <div className="relative sm:absolute z-20 mt-4 sm:mt-0 sm:right-2 lg:-right-6 sm:top-[48%] bg-[#FFFFFF] border border-[#DFDBD2] rounded-[3px] px-4 py-3 flex items-center gap-3 w-fit mx-auto sm:mx-0">
                  <span className="inline-flex items-center justify-center w-8 h-8 rounded-[2px] bg-[#E9F1F5] text-[#2C566E] shrink-0">
                    <GraduationCap size={17} strokeWidth={1.8} />
                  </span>
                  <div className="leading-tight">
                    <p className="text-xs font-semibold text-[#151614] whitespace-nowrap">
                      Computer Science
                    </p>
                    <p className="text-[11px] font-mono text-[#2C566E] whitespace-nowrap">
                      Cyber Security
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. ABOUT, WORKFLOW & ARTWORK DIPTYCH */}
      <section className="bg-[#FAF9F6] border-b border-[#DFDBD2] pt-20 pb-20 lg:pt-28 lg:pb-24">
        <div className="max-w-[1320px] mx-auto px-6 space-y-20">
          <Reveal className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            <div className="lg:col-span-3 space-y-3">
              <p className="text-xs font-mono tracking-[0.06em] uppercase text-[#5C5F57]">
                About
              </p>
              <h2 className="font-display text-3xl md:text-[40px] font-bold tracking-[-0.03em] leading-[1.04] text-[#151614]">
                A little bit about <span className="text-[#4B5842]">me</span>
              </h2>
            </div>

            <div className="lg:col-span-4 space-y-5">
              <p className="text-[15px] leading-[1.7] text-[#4A4C46]">
                {profile.aboutIntro?.trim() ||
                  "I'm a Computer Science student focused on web development, cybersecurity, and practical problem-solving. I build dependable software while studying how real systems stay protected."}
              </p>
              <a
                href="/about"
                onClick={(e) => handleLink(e, 'about')}
                className="press-tactile group inline-flex items-center gap-2 px-5 py-2.5 bg-[#FAF9F6] border border-[#151614] text-[#151614] hover:bg-[#151614] hover:text-[#F6F4EF] text-xs font-semibold rounded-[3px] transition-colors duration-200 whitespace-nowrap"
              >
                <span>Read full profile</span>
                <ArrowRight size={14} className="transition-transform duration-200 group-hover:translate-x-0.5" />
              </a>
            </div>

            <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {DISCIPLINES.map((item, idx) => {
                const Icon = item.icon;
                const isSky = idx === 1 || idx === 3;
                return (
                  <div
                    key={item.title}
                    className={`lift-editorial bg-[#FFFFFF] border border-[#DFDBD2] rounded-[3px] p-5 flex items-start gap-3.5 ${
                      isSky ? 'hover:border-[#6E9AB2]' : 'hover:border-[#4B5842]'
                    }`}
                  >
                    <span
                      className={`mt-0.5 inline-flex items-center justify-center w-8 h-8 rounded-[2px] shrink-0 ${
                        isSky ? 'bg-[#E9F1F5] text-[#2C566E]' : 'bg-[#EAECE6] text-[#4B5842]'
                      }`}
                    >
                      <Icon size={17} strokeWidth={1.75} />
                    </span>
                    <div className="space-y-1">
                      <h3 className="text-sm font-semibold text-[#151614]">{item.title}</h3>
                      <p className="text-xs leading-[1.55] text-[#52554D]">{item.description}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </Reveal>

          {/* Clean 4-Column Workflow Grid */}
          <div className="space-y-10">
            <HairlineRule />
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div className="space-y-2">
                <p className="text-xs font-mono tracking-[0.06em] uppercase text-[#4B5842]">
                  Approach
                </p>
                <h3 className="font-display text-2xl md:text-4xl font-bold tracking-[-0.025em] leading-[1.08] text-[#151614]">
                  Systems shaped by architecture and <span className="text-[#4B5842]">defensive rigor.</span>
                </h3>
              </div>
              <p className="text-xs text-[#5C5F57] max-w-xs md:text-right">
                Security considered from initial design through deployment
              </p>
            </div>
            <div className="border-y border-[#DFDBD2] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#DFDBD2]">
              {PROCESS_STEPS.map((step, idx) => {
                const isSky = idx % 2 === 1;
                return (
                  <Reveal
                    key={step.num}
                    delayMs={idx * 65}
                    className="py-8 px-1 sm:px-6 lg:first:pl-0 lg:last:pr-0 space-y-3.5"
                  >
                    <span
                      className={`font-mono text-xs font-semibold tabular-nums block ${
                        isSky ? 'text-[#2C566E]' : 'text-[#4B5842]'
                      }`}
                    >
                      {step.num}
                    </span>
                    <h4 className="font-display text-xl font-semibold tracking-[-0.02em] text-[#151614]">
                      {step.title}
                    </h4>
                    <p className="text-sm leading-[1.62] text-[#4A4C46]">
                      {step.description}
                    </p>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 3. SELECTED PROJECTS — Generous Editorial Magazine Spreads */}
      <section className="bg-[#F6F4EF] py-20 lg:py-28">
        <div className="max-w-[1320px] mx-auto px-6 space-y-20">
          <Reveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
            <div className="space-y-2.5">
              <p className="text-xs font-mono tracking-[0.06em] uppercase text-[#5C5F57]">
                Selected work
              </p>
              <h2 className="font-display text-4xl md:text-[52px] font-bold tracking-[-0.035em] leading-[1.02] text-[#151614]">
                Featured <span className="text-[#4B5842]">Projects</span>
              </h2>
            </div>

            <a
              href="/projects"
              onClick={(e) => handleLink(e, 'projects')}
              className="press-tactile group inline-flex items-center gap-2 px-5 py-2.5 border border-[#151614] text-[#151614] hover:bg-[#151614] hover:text-[#F6F4EF] text-xs font-semibold rounded-[3px] transition-colors duration-200 whitespace-nowrap shrink-0 w-fit"
            >
              <span>View all ({projects.length})</span>
              <ArrowRight size={14} className="transition-transform duration-200 group-hover:translate-x-0.5" />
            </a>
          </Reveal>

          {/* Lead Showcase 01 */}
          {leadProject && (
            <Reveal>
              <article className="group border-t border-[#DFDBD2] pt-10">
                <button
                  type="button"
                  onClick={() => onSelectProject(leadProject)}
                  className="w-full text-left grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4B5842] focus-visible:ring-offset-4 focus-visible:ring-offset-[#F6F4EF] rounded-[2px]"
                >
                  <div className="lg:col-span-8 overflow-hidden bg-[#151614] rounded-[2px] border border-[#DFDBD2] group-hover:border-[#4B5842] transition-colors">
                    <MediaFrame
                      src={leadProject.imageUrl}
                      alt={leadProject.title}
                      aspectClass="aspect-[16/10]"
                      imgClassName="transition-transform duration-700 group-hover:scale-[1.03]"
                    />
                  </div>

                  <div className="lg:col-span-4 flex flex-col justify-between space-y-6">
                    <div className="space-y-4">
                      <div className="flex items-center justify-between border-b border-[#DFDBD2] pb-3">
                        <span className="font-display text-5xl font-bold tracking-[-0.04em] text-[#4B5842] tabular-nums leading-none">
                          01
                        </span>
                        <span
                          className={`px-2.5 py-1 text-[11px] font-mono tabular-nums rounded-[2px] border ${getCategoryBadgeClasses(
                            leadProject.category
                          )}`}
                        >
                          {leadProject.category} · {leadProject.year}
                        </span>
                      </div>

                      <h3 className="font-display text-3xl md:text-[34px] font-bold tracking-[-0.025em] leading-[1.08] text-[#151614] group-hover:text-[#4B5842] transition-colors">
                        {leadProject.title}
                      </h3>
                      <p className="text-[15px] leading-[1.68] text-[#4A4C46]">
                        {leadProject.summary}
                      </p>
                      <p className="text-xs font-mono text-[#5C5F57]">
                        {leadProject.techStack.join(' · ')}
                      </p>
                    </div>

                    <div className="pt-2">
                      <span className="inline-flex items-center gap-3 text-sm font-semibold text-[#151614] group-hover:text-[#4B5842] transition-colors">
                        <span>Inspect case study</span>
                        <span className="inline-flex items-center justify-center w-9 h-9 bg-[#151614] text-[#F6F4EF] group-hover:bg-[#4B5842] rounded-[3px] transition-colors">
                          <ArrowUpRight size={16} className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                        </span>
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
                <Reveal key={project.id} delayMs={60}>
                  <article className="group border-t border-[#DFDBD2] pt-10">
                    <button
                      type="button"
                      onClick={() => onSelectProject(project)}
                      className="w-full text-left grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4B5842] focus-visible:ring-offset-4 focus-visible:ring-offset-[#F6F4EF] rounded-[2px]"
                    >
                      <div
                        className={`lg:col-span-6 overflow-hidden rounded-[2px] border border-[#DFDBD2] group-hover:border-[#4B5842] bg-[#ECE9E1] transition-colors ${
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
                        <div className="flex items-center justify-between gap-4">
                          <span className="font-display text-4xl font-bold tracking-[-0.04em] text-[#CFCBC0] group-hover:text-[#4B5842] transition-colors tabular-nums leading-none">
                            {displayIndex}
                          </span>
                          <span
                            className={`px-2.5 py-1 text-[11px] font-mono tabular-nums rounded-[2px] border ${getCategoryBadgeClasses(
                              project.category
                            )}`}
                          >
                            {project.category} · {project.year}
                          </span>
                        </div>

                        <h3 className="font-display text-2xl md:text-4xl font-bold tracking-[-0.025em] leading-[1.1] text-[#151614] group-hover:text-[#4B5842] transition-colors">
                          {project.title}
                        </h3>
                        <p className="text-[15px] leading-[1.7] text-[#4A4C46] max-w-[54ch]">
                          {project.summary}
                        </p>
                        <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-[#DFDBD2]">
                          <span className="text-xs font-mono text-[#5C5F57]">
                            {project.techStack.slice(0, 4).join(' · ')}
                          </span>
                          <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.04em] text-[#151614] group-hover:text-[#4B5842] transition-colors">
                            <span>Open</span>
                            <ArrowRight size={14} className="transition-transform duration-200 group-hover:translate-x-1" />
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

      {/* 4. INTERACTIVE 3D ARCHITECTURE MODEL */}
      <section className="bg-[#151614] text-[#F6F4EF] border-b border-[#262923] py-20 lg:py-24">
        <div className="max-w-[1320px] mx-auto px-6 space-y-10">
          <Reveal className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="space-y-2.5">
              <p className="text-xs font-mono tracking-[0.06em] uppercase text-[#9EC3D6]">
                Interactive model
              </p>
              <h2 className="font-display text-3xl md:text-5xl font-bold tracking-[-0.03em] leading-[1.06] text-[#F6F4EF]">
                Defense-in-depth, <span className="text-[#9EC3D6]">explained in 3D.</span>
              </h2>
            </div>
            <p className="text-sm leading-relaxed text-[#C2C8CC] max-w-[48ch]">
              Each concentric ring represents a real security layer: <span className="text-[#B7C7A8]">olive</span> for perimeter checks, <span className="text-[#9EC3D6]">light blue</span> for encrypted transport, slate for access rules, and the core for protected data. Click any layer tag or drag to inspect.
            </p>
          </Reveal>

          <Reveal delayMs={60}>
            <Suspense
              fallback={
                <div className="w-full h-[500px] sm:h-[560px] lg:h-[620px] bg-[#191B17] border border-[#2C2F29] rounded-[3px] flex items-center justify-center text-xs font-mono text-[#A8B49B]">
                  Loading interactive 3D core...
                </div>
              }
            >
              <SecurityCoreScene />
            </Suspense>
          </Reveal>
        </div>
      </section>

      {/* 5. INTERACTIVE CAPABILITIES BAND */}
      <section className="relative bg-[#151614] text-[#F6F4EF] py-20 lg:py-28 overflow-hidden">
        <CanvasFieldSurface tone="dark" spacing={62} className="opacity-45" />

        <div className="relative z-10 max-w-[1320px] mx-auto px-6 space-y-12">
          <Reveal className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-[#2C2E29] pb-10">
            <div className="space-y-3">
              <p className="text-xs font-mono tracking-[0.06em] uppercase text-[#A8B49B]">
                Technical depth
              </p>
              <h2 className="font-display text-3xl md:text-5xl font-bold tracking-[-0.03em] leading-[1.06] text-[#F6F4EF]">
                Two disciplines, <span className="text-[#A8B49B]">one craft.</span>
              </h2>
            </div>
            <p className="text-sm leading-relaxed text-[#B6B8B1] max-w-[46ch]">
              Select a domain below to inspect the practices, tools, and corresponding project work behind my engineering and security studies.
            </p>
          </Reveal>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            <div
              role="tablist"
              aria-label="Technical domains"
              className="lg:col-span-4 flex flex-col divide-y divide-[#2C2E29] border-y border-[#2C2E29]"
            >
              {FOCUS_DOMAINS.map((domain) => {
                const isActive = domain.id === activeDomain.id;
                const isSecurityTab = domain.id === 'network' || domain.id === 'appsec';
                const Icon = domain.icon;
                return (
                  <button
                    key={domain.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveDomainId(domain.id)}
                    className={`press-tactile group py-5 px-4 text-left flex items-center justify-between gap-4 transition-colors ${
                      isActive
                        ? isSecurityTab
                          ? 'bg-[#2C566E] text-[#F6F4EF]'
                          : 'bg-[#4B5842] text-[#F6F4EF]'
                        : 'text-[#C8CBC3] hover:bg-[#20221E] hover:text-[#F6F4EF]'
                    }`}
                  >
                    <span className="flex items-center gap-3.5">
                      <span
                        className={`font-mono text-xs tabular-nums ${
                          isActive ? 'text-[#E3E7E2]' : 'text-[#7F8478]'
                        }`}
                      >
                        {domain.index}
                      </span>
                      <Icon size={17} strokeWidth={1.7} />
                      <span className="font-display text-lg font-semibold tracking-[-0.01em]">
                        {domain.label}
                      </span>
                    </span>
                    <ArrowRight
                      size={15}
                      className={`transition-transform duration-200 ${
                        isActive ? 'translate-x-0.5' : 'opacity-40 group-hover:opacity-100 group-hover:translate-x-0.5'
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
                <span className="text-xs font-mono text-[#A8B49B] uppercase tracking-[0.06em]">
                  Focus {activeDomain.index} · {activeDomain.label}
                </span>
                <h3 className="font-display text-2xl md:text-4xl font-semibold tracking-[-0.025em] leading-[1.12] text-[#F6F4EF]">
                  {activeDomain.heading}
                </h3>
                <p className="text-[15px] leading-[1.72] text-[#C4C6BE] max-w-[62ch]">
                  {activeDomain.description}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pt-6 border-t border-[#2C2E29]">
                <div className="md:col-span-7 space-y-3">
                  <p className="text-xs font-mono uppercase tracking-[0.06em] text-[#9A9E94]">
                    Applied practices
                  </p>
                  <ul className="space-y-2.5 text-sm text-[#E5E6E1]">
                    {activeDomain.practices.map((item) => (
                      <li key={item} className="flex items-start gap-2.5">
                        <span className="mt-2 w-1.5 h-1.5 bg-[#9EC3D6] shrink-0" aria-hidden="true" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="md:col-span-5 space-y-3">
                  <p className="text-xs font-mono uppercase tracking-[0.06em] text-[#9A9E94]">
                    Core stack
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {activeDomain.tools.map((tool) => (
                      <span
                        key={tool}
                        className="px-2.5 py-1 bg-[#222420] border border-[#343730] text-[#E5E6E1] text-xs font-mono rounded-[2px]"
                      >
                        {tool}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {matchedProject && (
                <div className="pt-4">
                  <button
                    type="button"
                    onClick={() => onSelectProject(matchedProject)}
                    className="press-tactile group inline-flex items-center gap-3 px-5 py-3 bg-[#F6F4EF] text-[#151614] hover:bg-[#4B5842] hover:text-[#F6F4EF] text-xs font-semibold rounded-[3px] transition-colors"
                  >
                    <span>See related work: {matchedProject.title}</span>
                    <ArrowUpRight size={15} className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 6. RESEARCH & WRITING LEDGER */}
      <section className="bg-[#FAF9F6] border-b border-[#DFDBD2] py-20 lg:py-28">
        <div className="max-w-[1320px] mx-auto px-6 space-y-12">
          <Reveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-2.5">
              <p className="text-xs font-mono tracking-[0.06em] uppercase text-[#5C5F57]">
                Security &amp; engineering notes
              </p>
              <h2 className="font-display text-3xl md:text-[46px] font-bold tracking-[-0.03em] leading-[1.05] text-[#151614]">
                Research &amp; <span className="text-[#4B5842]">Writing</span>
              </h2>
            </div>
            <a
              href="/research"
              onClick={(e) => handleLink(e, 'research')}
              className="group inline-flex items-center gap-1.5 text-sm font-semibold text-[#4B5842] hover:text-[#151614] transition-colors whitespace-nowrap shrink-0"
            >
              <span>All notes ({publishedArticles.length})</span>
              <ArrowRight size={15} className="transition-transform duration-200 group-hover:translate-x-0.5" />
            </a>
          </Reveal>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            <div className="lg:col-span-7 divide-y divide-[#DFDBD2] border-y border-[#DFDBD2]">
              {publishedArticles.slice(0, 4).map((article, idx) => {
                const isActive = previewArticle?.id === article.id;
                return (
                  <button
                    key={article.id}
                    type="button"
                    onMouseEnter={() => setHoveredArticleId(article.id)}
                    onFocus={() => setHoveredArticleId(article.id)}
                    onClick={() => onSelectArticle(article)}
                    className={`group w-full py-7 text-left flex flex-col gap-2.5 transition-colors px-4 -mx-4 rounded-[2px] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4B5842] ${
                      isActive ? 'bg-[#EFECE4]' : 'hover:bg-[#EFECE4]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-4 text-xs font-mono text-[#5C5F57] tabular-nums">
                      <span className="flex items-center gap-3">
                        <span className={isActive ? 'text-[#2C566E] font-semibold' : ''}>
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <span
                          className={`px-2 py-0.5 text-[11px] rounded-[2px] border ${getCategoryBadgeClasses(
                            article.category
                          )}`}
                        >
                          {article.category}
                        </span>
                      </span>
                      <span>{article.dateLabel} · {article.readTime}</span>
                    </div>

                    <div className="flex items-start justify-between gap-6">
                      <h3
                        className={`font-display text-xl md:text-2xl font-semibold tracking-[-0.015em] transition-colors ${
                          isActive ? 'text-[#4B5842]' : 'text-[#151614] group-hover:text-[#4B5842]'
                        }`}
                      >
                        {article.title}
                      </h3>
                      <ArrowUpRight
                        size={18}
                        className={`shrink-0 mt-1 transition-all duration-200 ${
                          isActive
                            ? 'text-[#4B5842] translate-x-0.5 -translate-y-0.5'
                            : 'text-[#8C8F87] group-hover:text-[#4B5842]'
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
                  className="lift-editorial w-full text-left bg-[#FFFFFF] border border-[#DFDBD2] hover:border-[#4B5842] rounded-[2px] overflow-hidden transition-colors group"
                >
                  <MediaFrame
                    src={previewArticle.imageUrl || '/src/assets/images/project_auth_vault_1797624656747.jpg'}
                    alt={previewArticle.title}
                    aspectClass="aspect-[16/10]"
                    className="border-b border-[#DFDBD2]"
                    imgClassName="transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                  <div className="p-6 space-y-3">
                    <p className="text-xs font-mono text-[#2C566E] tabular-nums">
                      Preview · {previewArticle.category}
                    </p>
                    <p className="text-sm leading-[1.65] text-[#4A4C46]">
                      {previewArticle.summary}
                    </p>
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#151614] group-hover:text-[#4B5842] pt-1">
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

      {/* 7. QUIET CLOSING OLIVE BANNER */}
      <section className="max-w-[1320px] mx-auto px-6 pt-20">
        <Reveal>
          <div className="bg-[#3D4A36] text-[#F6F4EF] rounded-[3px] px-8 py-14 md:px-14 md:py-16">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-10">
              <div className="space-y-4 max-w-2xl">
                <p className="text-xs font-mono tracking-[0.06em] uppercase text-[#DCE1D6]">
                  Open for opportunities
                </p>
                <h2 className="font-display text-3xl md:text-4xl lg:text-[44px] font-bold tracking-[-0.025em] leading-[1.06] text-[#F6F4EF]">
                  {profile.closingTitle?.trim() || "Let's build something dependable and secure."}
                </h2>
                <p className="text-[15px] leading-relaxed text-[#E3E6DE] max-w-xl">
                  {profile.availability}. Send a message directly without needing to create an account.
                </p>
              </div>

              <a
                href="/contact"
                onClick={(e) => handleLink(e, 'contact')}
                className="press-tactile group inline-flex items-center justify-center gap-2.5 px-7 py-3.5 bg-[#F6F4EF] text-[#151614] hover:bg-[#E9F1F5] hover:text-[#2C566E] text-sm font-semibold rounded-[3px] transition-colors duration-200 whitespace-nowrap shrink-0 w-fit"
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
