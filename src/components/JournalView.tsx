import React, { useState, useMemo, useEffect } from 'react';
import { X, ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import { Article, ArticleCategory } from '../types';
import { MediaFrame } from './MediaFrame';
import { Reveal } from './Reveal';

interface JournalViewProps {
  articles: Article[];
  selectedArticle: Article | null;
  onSelectArticle: (article: Article | null) => void;
}

const FILTERS: ('All' | ArticleCategory)[] = ['All', 'Cyber Security', 'Web Development', 'Research Notes'];

export const JournalView: React.FC<JournalViewProps> = ({
  articles,
  selectedArticle,
  onSelectArticle,
}) => {
  const [activeFilter, setActiveFilter] = useState<'All' | ArticleCategory>('All');
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const published = useMemo(() => articles.filter((a) => a.published), [articles]);

  const filtered = useMemo(() => {
    if (activeFilter === 'All') return published;
    return published.filter((a) => a.category === activeFilter);
  }, [published, activeFilter]);

  const previewArticle = useMemo(() => {
    return filtered.find((a) => a.id === hoveredId) || filtered[0] || null;
  }, [filtered, hoveredId]);

  return (
    <div className="max-w-[1320px] mx-auto px-6 py-14 md:py-20">
      <div className="border-b border-[#DFDBD2] pb-12 mb-10 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="space-y-3">
          <p className="text-xs font-mono tracking-[0.06em] uppercase text-[#2C566E]">
            Research
          </p>
          <h1 className="font-display text-4xl md:text-6xl font-bold tracking-[-0.03em] leading-[1.03] text-[#151614] max-w-2xl">
            Notes on <span className="text-[#4B5842]">security</span> &amp; the web.
          </h1>
          <p className="text-base text-[#4A4C46] leading-relaxed max-w-[62ch]">
            Concise technical guides and study reflections written while researching web application defense, packet analysis, and clean software architecture.
          </p>
        </div>
        <div className="font-display text-5xl font-bold text-[#DFDBD2] tabular-nums leading-none">
          {String(filtered.length).padStart(2, '0')}
        </div>
      </div>

      {/* Category Filter */}
      <div
        role="tablist"
        aria-label="Filter research notes by category"
        className="flex flex-wrap items-center gap-1 p-1 bg-[#EAE7DF] rounded-sm w-fit mb-12"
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

      {filtered.length === 0 ? (
        <div className="py-20 text-center border border-[#DFDBD2] bg-[#FAF9F6] rounded-sm space-y-4">
          <p className="text-sm text-[#4A4C46]">No articles in this category yet.</p>
          <button
            type="button"
            onClick={() => setActiveFilter('All')}
            className="press-tactile px-4 py-2 text-xs font-semibold bg-[#151614] text-[#F6F4EF] hover:bg-[#4B5842] rounded-sm transition-colors"
          >
            Show all notes
          </button>
        </div>
      ) : (
        <div key={activeFilter} className="tab-enter grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          <div className="lg:col-span-7 divide-y divide-[#DFDBD2] border-t border-b border-[#DFDBD2]">
            {filtered.map((article, idx) => {
              const isActive = previewArticle?.id === article.id;
              return (
                <Reveal key={article.id} delayMs={idx * 45}>
                  <button
                    type="button"
                    onMouseEnter={() => setHoveredId(article.id)}
                    onFocus={() => setHoveredId(article.id)}
                    onClick={() => onSelectArticle(article)}
                    className={`group w-full py-9 text-left flex flex-col gap-3 transition-colors px-4 -mx-4 rounded-xs focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4B5842] ${
                      isActive ? 'bg-[#EFECE4]' : 'hover:bg-[#EFECE4]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-4 text-xs font-mono text-[#5C5F57] tabular-nums">
                      <span className="flex items-center gap-3">
                        <span className={isActive ? 'text-[#2C566E] font-semibold' : ''}>
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <span
                          className={`px-2 py-0.5 text-[11px] rounded-xs border ${
                            article.category === 'Cyber Security'
                              ? 'bg-[#E9F1F5] border-[#C4D6E0] text-[#2C566E]'
                              : article.category === 'Web Development'
                              ? 'bg-[#EAECE6] border-[#C8CEC0] text-[#3D4A36]'
                              : 'bg-[#ECE9E1] border-[#D5D0C5] text-[#4A4C46]'
                          }`}
                        >
                          {article.category}
                        </span>
                      </span>
                      <span>{article.dateLabel} · {article.readTime}</span>
                    </div>
                    <div className="flex items-start justify-between gap-4">
                      <div className="space-y-2">
                        <h2
                          className={`font-display text-2xl font-semibold tracking-[-0.015em] transition-colors ${
                            isActive ? 'text-[#4B5842]' : 'text-[#151614] group-hover:text-[#4B5842]'
                          }`}
                        >
                          {article.title}
                        </h2>
                        <p className="text-sm leading-[1.6] text-[#4A4C46] max-w-[60ch]">
                          {article.summary}
                        </p>
                      </div>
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
                </Reveal>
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
                  <p className="text-xs font-mono text-[#4B5842] tabular-nums">
                    {previewArticle.category} · {previewArticle.readTime}
                  </p>
                  <p className="text-sm leading-[1.65] text-[#4A4C46]">
                    {previewArticle.summary}
                  </p>
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#151614] group-hover:text-[#4B5842]">
                    <span>Read full note</span>
                    <ArrowRight size={13} />
                  </span>
                </div>
              </button>
            </div>
          )}
        </div>
      )}

      {selectedArticle && (
        <ArticleModal
          article={selectedArticle}
          articles={published}
          onClose={() => onSelectArticle(null)}
          onSelect={onSelectArticle}
        />
      )}
    </div>
  );
};

interface ArticleModalProps {
  article: Article;
  articles: Article[];
  onClose: () => void;
  onSelect: (article: Article) => void;
}

export const ArticleModal: React.FC<ArticleModalProps> = ({
  article,
  articles,
  onClose,
  onSelect,
}) => {
  useEffect(() => {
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
  }, [onClose]);

  const idx = articles.findIndex((a) => a.id === article.id);
  const prev = idx > 0 ? articles[idx - 1] : null;
  const next = idx >= 0 && idx < articles.length - 1 ? articles[idx + 1] : null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={article.title}
      onClick={onClose}
      className="fixed inset-0 z-50 bg-[#151614]/75 backdrop-blur-[2px] flex justify-end"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="drawer-enter w-full max-w-[860px] h-full bg-[#F6F4EF] border-l border-[#DFDBD2] flex flex-col"
      >
        <div className="flex items-center justify-between px-6 md:px-10 h-[68px] border-b border-[#DFDBD2] shrink-0 bg-[#FAF9F6]">
          <div className="text-xs font-mono text-[#5C5F57] tabular-nums">
            {article.category} <span aria-hidden="true">·</span> {article.dateLabel} <span aria-hidden="true">·</span> {article.readTime}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close article"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#151614] border border-[#151614] hover:bg-[#151614] hover:text-[#F6F4EF] rounded-xs transition-colors"
          >
            <span>Close</span>
            <X size={14} />
          </button>
        </div>

        <article className="flex-1 overflow-y-auto px-6 md:px-12 py-10 md:py-12 space-y-8">
          <header className="space-y-4 max-w-[65ch]">
            <h2 className="font-display text-3xl md:text-[42px] leading-[1.1] font-bold tracking-[-0.025em] text-[#151614]">
              {article.title}
            </h2>
            <p className="text-base md:text-lg text-[#4A4C46] leading-relaxed">
              {article.summary}
            </p>
          </header>

          {article.imageUrl && (
            <MediaFrame
              src={article.imageUrl}
              alt={article.title}
              aspectClass="aspect-[16/9]"
              className="border border-[#DFDBD2] rounded-sm"
            />
          )}

          <div className="space-y-5 max-w-[65ch] text-[16px] leading-[1.75] text-[#262723]">
            {article.paragraphs.map((paragraph, i) => (
              <p key={i}>{paragraph}</p>
            ))}
          </div>
        </article>

        <div className="flex items-center justify-between px-6 md:px-10 py-4 border-t border-[#DFDBD2] bg-[#ECE9E1] shrink-0 text-xs font-semibold">
          {prev ? (
            <button
              type="button"
              onClick={() => onSelect(prev)}
              className="inline-flex items-center gap-1.5 text-[#151614] hover:text-[#4B5842] transition-colors truncate max-w-[45%]"
            >
              <ArrowLeft size={14} className="shrink-0" />
              <span className="truncate">{prev.title}</span>
            </button>
          ) : (
            <span />
          )}
          {next ? (
            <button
              type="button"
              onClick={() => onSelect(next)}
              className="inline-flex items-center gap-1.5 text-[#151614] hover:text-[#4B5842] transition-colors truncate max-w-[45%]"
            >
              <span className="truncate">{next.title}</span>
              <ArrowRight size={14} className="shrink-0" />
            </button>
          ) : (
            <span />
          )}
        </div>
      </div>
    </div>
  );
};
