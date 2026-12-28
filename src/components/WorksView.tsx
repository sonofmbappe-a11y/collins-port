import React, { useState, useMemo } from 'react';
import { Search, ArrowRight, X, ArrowUpRight } from 'lucide-react';
import { Project, ProjectCategory } from '../types';
import { MediaFrame } from './MediaFrame';
import { Reveal } from './Reveal';

interface WorksViewProps {
  projects: Project[];
  onSelectProject: (project: Project) => void;
}

const FILTERS: ('All' | ProjectCategory)[] = ['All', 'Cyber Security', 'Web Development', 'Systems'];

export const WorksView: React.FC<WorksViewProps> = ({ projects, onSelectProject }) => {
  const [activeFilter, setActiveFilter] = useState<'All' | ProjectCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return projects.filter((p) => {
      const matchesCat = activeFilter === 'All' || p.category === activeFilter;
      const matchesText =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.summary.toLowerCase().includes(q) ||
        p.techStack.some((t) => t.toLowerCase().includes(q));
      return matchesCat && matchesText;
    });
  }, [projects, activeFilter, searchQuery]);

  return (
    <div className="max-w-[1320px] mx-auto px-6 py-14 md:py-20">
      {/* Page Header */}
      <div className="border-b border-[#DFDBD2] pb-12 mb-10 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="space-y-3">
          <p className="text-xs font-mono tracking-[0.06em] uppercase text-[#2C566E]">
            Projects
          </p>
          <h1 className="font-display text-4xl md:text-6xl font-bold tracking-[-0.03em] leading-[1.03] text-[#151614] max-w-2xl">
            Selected <span className="text-[#4B5842]">Projects</span>
          </h1>
          <p className="text-base text-[#4A4C46] leading-relaxed max-w-[62ch]">
            Lab tooling, authentication sandboxes, and full-stack web applications built to practice clean software engineering and defensive thinking.
          </p>
        </div>
        <div className="font-display text-5xl font-bold text-[#DFDBD2] tabular-nums leading-none">
          {String(filtered.length).padStart(2, '0')}
        </div>
      </div>

      {/* Filter & Search Toolbar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-14">
        <div
          role="tablist"
          aria-label="Filter projects by category"
          className="flex flex-wrap items-center gap-1 p-1 bg-[#EAE7DF] rounded-sm w-fit"
        >
          {FILTERS.map((filter) => {
            const active = activeFilter === filter;
            return (
              <button
                key={filter}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveFilter(filter)}
                className={`press-tactile px-3.5 py-2 text-xs font-semibold rounded-xs transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[#FFFFFF] text-[#151614] edge-surface'
                    : 'text-[#52554D] hover:text-[#151614]'
                }`}
              >
                {filter}
              </button>
            );
          })}
        </div>

        <div className="relative w-full md:w-72">
          <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#5C5F57]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search projects or stack..."
            aria-label="Search projects"
            className="w-full pl-9 pr-9 py-2.5 bg-[#FFFFFF] border border-[#DFDBD2] text-sm text-[#151614] placeholder:text-[#787A73] rounded-sm focus:outline-none focus:border-[#4B5842]"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#5C5F57] hover:text-[#151614]"
            >
              <X size={14} />
            </button>
          )}
        </div>
      </div>

      {/* Editorial Alternating Showcase List */}
      {filtered.length === 0 ? (
        <div className="py-20 text-center border border-[#DFDBD2] bg-[#FAF9F6] rounded-sm space-y-4">
          <p className="text-sm text-[#4A4C46]">No projects matched your current filter.</p>
          <button
            type="button"
            onClick={() => {
              setActiveFilter('All');
              setSearchQuery('');
            }}
            className="press-tactile px-4 py-2 text-xs font-semibold bg-[#151614] text-[#F6F4EF] hover:bg-[#4B5842] rounded-sm transition-colors"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div key={activeFilter} className="tab-enter space-y-16">
          {filtered.map((project, idx) => {
            const imageRight = idx % 2 === 1;
            const indexLabel = String(idx + 1).padStart(2, '0');
            return (
              <Reveal key={project.id} delayMs={idx * 45}>
                <article className="group border-t border-[#DFDBD2] pt-10">
                  <button
                    type="button"
                    onClick={() => onSelectProject(project)}
                    className="w-full text-left grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4B5842] focus-visible:ring-offset-4 focus-visible:ring-offset-[#F6F4EF] rounded-xs"
                  >
                    <div
                      className={`lg:col-span-7 overflow-hidden rounded-[2px] border border-[#DFDBD2] group-hover:border-[#4B5842] bg-[#ECE9E1] transition-colors ${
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
                      className={`lg:col-span-5 flex flex-col justify-between gap-6 ${
                        imageRight ? 'lg:order-1' : 'lg:order-2'
                      }`}
                    >
                      <div className="space-y-3.5">
                        <div className="flex items-center justify-between border-b border-[#DFDBD2] pb-3">
                          <span className="font-display text-4xl font-bold tracking-[-0.04em] text-[#4B5842] tabular-nums leading-none">
                            {indexLabel}
                          </span>
                          <span
                            className={`px-2.5 py-1 text-[11px] font-mono tabular-nums rounded-xs border ${
                              project.category === 'Cyber Security'
                                ? 'bg-[#E9F1F5] border-[#C4D6E0] text-[#2C566E]'
                                : project.category === 'Web Development'
                                ? 'bg-[#EAECE6] border-[#C8CEC0] text-[#3D4A36]'
                                : 'bg-[#ECE9E1] border-[#D5D0C5] text-[#4A4C46]'
                            }`}
                          >
                            {project.category} · {project.year}
                          </span>
                        </div>
                        <h2 className="font-display text-2xl md:text-4xl font-bold tracking-[-0.025em] leading-[1.08] text-[#151614] group-hover:text-[#4B5842] transition-colors">
                          {project.title}
                        </h2>
                        <p className="text-[15px] leading-[1.68] text-[#4A4C46]">
                          {project.summary}
                        </p>
                      </div>

                      <div className="space-y-4 pt-3 border-t border-[#EAE7DF]">
                        <p className="text-xs font-mono text-[#5C5F57]">
                          {project.techStack.join(' · ')}
                        </p>
                        <span className="inline-flex items-center gap-2.5 text-sm font-semibold text-[#151614] group-hover:text-[#4B5842] transition-colors">
                          <span>Inspect case study</span>
                          <span className="inline-flex items-center justify-center w-8 h-8 bg-[#151614] text-[#F6F4EF] group-hover:bg-[#4B5842] rounded-sm transition-colors">
                            {idx === 0 ? (
                              <ArrowUpRight size={15} className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                            ) : (
                              <ArrowRight size={14} className="transition-transform duration-200 group-hover:translate-x-0.5" />
                            )}
                          </span>
                        </span>
                      </div>
                    </div>
                  </button>
                </article>
              </Reveal>
            );
          })}
        </div>
      )}
    </div>
  );
};
