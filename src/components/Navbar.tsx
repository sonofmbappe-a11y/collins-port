import React, { useEffect, useRef, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { RouteKey } from '../types';

interface NavbarProps {
  currentRoute: RouteKey;
  onNavigate: (route: RouteKey) => void;
  fullName: string;
}

const NAV_ITEMS: { key: RouteKey; label: string; href: string }[] = [
  { key: 'home', label: 'Home', href: '/' },
  { key: 'about', label: 'About', href: '/about' },
  { key: 'projects', label: 'Projects', href: '/projects' },
  { key: 'research', label: 'Research', href: '/research' },
  { key: 'contact', label: 'Contact', href: '/contact' },
];

export const Navbar: React.FC<NavbarProps> = ({ currentRoute, onNavigate, fullName }) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const navRef = useRef<HTMLElement>(null);
  const linkRefs = useRef<Record<string, HTMLAnchorElement | null>>({});
  const [indicator, setIndicator] = useState<{ left: number; width: number; ready: boolean }>({
    left: 0,
    width: 0,
    ready: false,
  });

  useEffect(() => {
    setMobileOpen(false);
  }, [currentRoute]);

  useEffect(() => {
    const updateIndicator = () => {
      const container = navRef.current;
      const activeEl = linkRefs.current[currentRoute];
      if (!container || !activeEl) {
        setIndicator((prev) => ({ ...prev, ready: false }));
        return;
      }
      const cRect = container.getBoundingClientRect();
      const aRect = activeEl.getBoundingClientRect();
      setIndicator({
        left: aRect.left - cRect.left,
        width: aRect.width,
        ready: true,
      });
    };

    updateIndicator();
    window.addEventListener('resize', updateIndicator);
    return () => window.removeEventListener('resize', updateIndicator);
  }, [currentRoute]);

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, key: RouteKey) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    onNavigate(key);
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#F6F4EF]/95 backdrop-blur-sm border-b border-[#E3DFD6]">
      <div className="max-w-[1280px] mx-auto px-6 h-[68px] flex items-center justify-between gap-8">
        <a
          href="/"
          onClick={(e) => handleLinkClick(e, 'home')}
          className="press-tactile font-display text-[17px] font-bold tracking-[-0.025em] text-[#151614] hover:text-[#4B5842] whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4B5842] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F6F4EF] rounded-xs"
        >
          {fullName}
        </a>

        <nav
          ref={navRef}
          aria-label="Primary navigation"
          className="relative hidden md:flex items-center gap-8 text-[14px] font-medium"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = currentRoute === item.key;
            return (
              <a
                key={item.key}
                ref={(el) => {
                  linkRefs.current[item.key] = el;
                }}
                href={item.href}
                onClick={(e) => handleLinkClick(e, item.key)}
                aria-current={isActive ? 'page' : undefined}
                className={`press-tactile py-2 whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4B5842] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F6F4EF] rounded-xs ${
                  isActive ? 'text-[#151614]' : 'text-[#5C5F57] hover:text-[#151614]'
                }`}
              >
                {item.label}
              </a>
            );
          })}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 left-0 h-[1.5px] bg-[#4B5842]"
            style={{
              width: `${indicator.width}px`,
              transform: `translateX(${indicator.left}px)`,
              opacity: indicator.ready ? 1 : 0,
              transition:
                'transform 200ms cubic-bezier(0.23, 1, 0.32, 1), width 200ms cubic-bezier(0.23, 1, 0.32, 1), opacity 150ms ease-out',
            }}
          />
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <a
            href="/contact"
            onClick={(e) => handleLinkClick(e, 'contact')}
            className="press-tactile hidden md:inline-flex items-center justify-center px-4 py-2 text-xs font-medium bg-[#151614] text-[#F6F4EF] hover:bg-[#2C566E] rounded-[3px] whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2C566E] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F6F4EF]"
          >
            Get in touch
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="press-tactile md:hidden inline-flex items-center justify-center w-10 h-10 text-[#151614] border border-[#DFDBD2] hover:border-[#151614] rounded-[3px] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4B5842]"
          >
            {mobileOpen ? <X size={19} /> : <Menu size={19} />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="tab-enter md:hidden border-t border-[#DFDBD2] bg-[#F6F4EF] px-6 py-4"
        >
          <div className="flex flex-col divide-y divide-[#E3DFD6]">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.key}
                href={item.href}
                onClick={(e) => handleLinkClick(e, item.key)}
                className={`py-3.5 text-base font-medium transition-colors ${
                  currentRoute === item.key ? 'text-[#2C566E]' : 'text-[#151614]'
                }`}
              >
                {item.label}
              </a>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
};
