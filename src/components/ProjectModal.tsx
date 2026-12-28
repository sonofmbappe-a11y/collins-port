import React, { useEffect, useRef } from 'react';
import { X, ArrowUpRight, ArrowLeft, ArrowRight, Mail } from 'lucide-react';
import { Project } from '../types';
import { sanitizeHref } from '../utils/safeUrl';
import { MediaFrame } from './MediaFrame';

interface ProjectModalProps {
  project: Project | null;
  projects: Project[];
  onClose: () => void;
  onSelectProject: (project: Project) => void;
  onContact: () => void;
}

export const ProjectModal: React.FC<ProjectModalProps> = ({
  project,
  projects,
  onClose,
  onSelectProject,
  onContact,
}) => {
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!project) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [project, onClose]);

  useEffect(() => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = 0;
    }
  }, [project?.id]);

  if (!project) return null;

  const idx = projects.findIndex((p) => p.id === project.id);
  const indexLabel = idx >= 0 ? String(idx + 1).padStart(2, '0') : '01';
  const prevProject = idx > 0 ? projects[idx - 1] : null;
  const nextProject = idx >= 0 && idx < projects.length - 1 ? projects[idx + 1] : projects[0] || null;
  const showNextBanner = nextProject && nextProject.id !== project.id;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={project.title}
      onClick={onClose}
      className="fixed inset-0 z-50 bg-[#151614]/75 backdrop-blur-[2px] flex justify-end"
    >
      {/* Full-height editorial case-study slide-over */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="drawer-enter w-full max-w-[1160px] h-full bg-[#F6F4EF] border-l border-[#DFDBD2] flex flex-col"
      >
        {/* Top Utility Bar */}
        <div className="flex items-center justify-between px-6 md:px-10 h-[68px] border-b border-[#DFDBD2] bg-[#FAF9F6] shrink-0">
          <div className="flex items-center gap-3 text-xs font-mono text-[#5C5F57] tabular-nums">
            <span className="text-[#4B5842] font-semibold">CASE {indexLabel}</span>
            <span aria-hidden="true">/</span>
            <span>{project.category}</span>
            <span className="hidden sm:inline" aria-hidden="true">·</span>
            <span className="hidden sm:inline">{project.year}</span>
          </div>

          <div className="flex items-center gap-3">
            {prevProject && (
              <button
                type="button"
                onClick={() => onSelectProject(prevProject)}
                aria-label={`Previous project: ${prevProject.title}`}
                className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[#52554D] hover:text-[#151614] border border-transparent hover:border-[#DFDBD2] rounded-xs transition-colors"
              >
                <ArrowLeft size={13} />
                <span>Prev</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close case study"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#151614] border border-[#151614] hover:bg-[#151614] hover:text-[#F6F4EF] rounded-xs transition-colors"
            >
              <span>Close</span>
              <X size={14} />
            </button>
          </div>
        </div>

        {/* Scrollable Case Study Content */}
        <div ref={scrollContainerRef} className="flex-1 overflow-y-auto">
          {/* Huge Lead Screenshot Banner */}
          <div className="bg-[#151614] border-b border-[#DFDBD2]">
            <MediaFrame
              src={project.imageUrl}
              alt={project.title}
              aspectClass="aspect-[16/9] md:aspect-[21/10]"
              className="w-full"
            />
          </div>

          {/* Editorial Title Header */}
          <div className="px-6 md:px-12 pt-10 pb-8 border-b border-[#DFDBD2] bg-[#FAF9F6]">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
              <div className="lg:col-span-9 space-y-3">
                <p className="text-xs font-mono uppercase tracking-[0.08em] text-[#4B5842]">
                  {project.category} · {project.role}
                </p>
                <h2 className="font-display text-3xl md:text-5xl font-bold tracking-[-0.03em] leading-[1.04] text-[#151614]">
                  {project.title}
                </h2>
              </div>
              <div className="lg:col-span-3 lg:text-right font-display text-5xl md:text-6xl font-bold text-[#DFDBD2] tabular-nums leading-none">
                {indexLabel}
              </div>
            </div>
          </div>

          {/* Main 2-Column Case Study Body with Sticky Metadata Rail */}
          <div className="px-6 md:px-12 py-12 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            {/* Sticky Left Details Column */}
            <aside className="lg:col-span-4 lg:sticky lg:top-8 space-y-7 pb-8 lg:pb-0 border-b lg:border-b-0 lg:border-r border-[#DFDBD2] lg:pr-8">
              <div className="space-y-4 text-sm">
                <div className="flex justify-between gap-4 pb-3 border-b border-[#EAE7DF]">
                  <span className="text-[#5C5F57] font-mono text-xs">Year</span>
                  <span className="text-[#151614] font-semibold tabular-nums">{project.year}</span>
                </div>
                <div className="flex justify-between gap-4 pb-3 border-b border-[#EAE7DF]">
                  <span className="text-[#5C5F57] font-mono text-xs">Role</span>
                  <span className="text-[#151614] font-medium text-right">{project.role}</span>
                </div>
                <div className="flex justify-between gap-4 pb-3 border-b border-[#EAE7DF]">
                  <span className="text-[#5C5F57] font-mono text-xs">Domain</span>
                  <span className="text-[#151614] font-medium text-right">{project.category}</span>
                </div>
              </div>

              <div className="space-y-3">
                <h3 className="text-xs font-mono uppercase tracking-[0.06em] text-[#5C5F57]">
                  Stack &amp; tooling
                </h3>
                <div className="flex flex-wrap gap-2">
                  {project.techStack.map((item) => (
                    <span
                      key={item}
                      className="px-2.5 py-1 bg-[#EAE7DF] text-[#151614] text-xs font-mono rounded-xs"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>

              <div className="space-y-2.5 pt-2">
                {sanitizeHref(project.githubUrl) && (
                  <a
                    href={sanitizeHref(project.githubUrl)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full inline-flex items-center justify-between px-4 py-2.5 bg-[#151614] text-[#F6F4EF] hover:bg-[#4B5842] text-xs font-semibold rounded-sm transition-colors"
                  >
                    <span>View source code</span>
                    <ArrowUpRight size={14} />
                  </a>
                )}
                {sanitizeHref(project.liveUrl) && (
                  <a
                    href={sanitizeHref(project.liveUrl)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full inline-flex items-center justify-between px-4 py-2.5 border border-[#151614] text-[#151614] hover:bg-[#151614] hover:text-[#F6F4EF] text-xs font-semibold rounded-sm transition-colors"
                  >
                    <span>Open live demo</span>
                    <ArrowUpRight size={14} />
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onContact();
                  }}
                  className="w-full inline-flex items-center justify-between px-4 py-2.5 bg-[#EAECE6] text-[#151614] hover:bg-[#4B5842] hover:text-[#F6F4EF] text-xs font-semibold rounded-sm transition-colors"
                >
                  <span>Ask about this project</span>
                  <Mail size={14} />
                </button>
              </div>
            </aside>

            {/* Right Reading Column */}
            <div className="lg:col-span-8 space-y-12 max-w-[66ch]">
              <p className="text-lg md:text-xl leading-[1.6] text-[#151614] font-medium">
                {project.summary}
              </p>

              <section className="space-y-3 pt-6 border-t border-[#DFDBD2]">
                <h3 className="text-xs font-mono uppercase tracking-[0.06em] text-[#4B5842]">
                  01 / Problem &amp; context
                </h3>
                <p className="text-[15px] md:text-base leading-[1.75] text-[#2C2D29]">
                  {project.challenge}
                </p>
              </section>

              <section className="space-y-3 pt-6 border-t border-[#DFDBD2]">
                <h3 className="text-xs font-mono uppercase tracking-[0.06em] text-[#4B5842]">
                  02 / Architecture &amp; approach
                </h3>
                <p className="text-[15px] md:text-base leading-[1.75] text-[#2C2D29]">
                  {project.solution}
                </p>
              </section>

              <section className="space-y-4 pt-6 border-t border-[#DFDBD2]">
                <h3 className="text-xs font-mono uppercase tracking-[0.06em] text-[#4B5842]">
                  03 / Key outcomes &amp; takeaways
                </h3>
                <ol className="divide-y divide-[#DFDBD2] border-y border-[#DFDBD2]">
                  {project.outcomes.map((outcome, i) => (
                    <li key={i} className="py-4 flex items-baseline gap-4">
                      <span className="font-mono text-xs text-[#4B5842] font-semibold tabular-nums shrink-0">
                        {String(i + 1).padStart(2, '0')}
                      </span>
                      <span className="text-[15px] leading-[1.65] text-[#151614]">{outcome}</span>
                    </li>
                  ))}
                </ol>
              </section>
            </div>
          </div>

          {/* Large Visual "Next Project" Strip */}
          {showNextBanner && nextProject && (
            <button
              type="button"
              onClick={() => onSelectProject(nextProject)}
              className="group w-full text-left bg-[#151614] text-[#F6F4EF] border-t border-[#2E302C] grid grid-cols-1 md:grid-cols-12 items-stretch hover:bg-[#232620] transition-colors"
            >
              <div className="md:col-span-4 overflow-hidden">
                <MediaFrame
                  src={nextProject.imageUrl}
                  alt={nextProject.title}
                  aspectClass="aspect-[16/10] md:h-full"
                  imgClassName="transition-transform duration-500 group-hover:scale-[1.05]"
                />
              </div>
              <div className="md:col-span-8 p-8 md:p-10 flex flex-col justify-center gap-3">
                <span className="text-xs font-mono uppercase tracking-[0.08em] text-[#B7C2AC]">
                  Next case study
                </span>
                <div className="flex items-center justify-between gap-4">
                  <span className="font-display text-2xl md:text-4xl font-bold tracking-[-0.025em]">
                    {nextProject.title}
                  </span>
                  <span className="inline-flex items-center justify-center w-11 h-11 bg-[#4B5842] text-[#F6F4EF] rounded-sm shrink-0 transition-transform duration-200 group-hover:translate-x-1">
                    <ArrowRight size={18} />
                  </span>
                </div>
                <span className="text-xs font-mono text-[#A6ABA0] tabular-nums">
                  {nextProject.category} · {nextProject.year}
                </span>
              </div>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
