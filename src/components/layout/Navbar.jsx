import { useEffect, useRef, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { BUSINESS, NAVIGATION } from '../../data/content';
import { withBase } from '../../utils/paths';

export function Navbar({ currentPath, onNavigate }) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const toggleBtnRef = useRef(null);
  const drawerRef = useRef(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
        toggleBtnRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    // Move focus into first link inside mobile drawer
    const firstFocusable = drawerRef.current?.querySelector('a, button');
    firstFocusable?.focus();

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [menuOpen]);

  const handleLinkClick = (e, href) => {
    e.preventDefault();
    setMenuOpen(false);
    if (href.startsWith('/')) {
      onNavigate(href);
      return;
    }
    if (currentPath !== '/') {
      onNavigate('/');
      window.setTimeout(() => {
        const target = document.querySelector(href);
        target?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
      return;
    }
    const target = document.querySelector(href);
    target?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'border-b border-crema/15 bg-espresso/85 py-3 backdrop-blur-md'
          : 'bg-gradient-to-b from-espresso/85 via-espresso/40 to-transparent py-4'
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-10">
        {/* Brand Logo */}
        <a
          href="#home"
          onClick={(e) => handleLinkClick(e, '#home')}
          className="touch-target group flex items-center gap-3 rounded-lg px-1 py-1"
          aria-label={`${BUSINESS.brand} Home`}
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-full border border-crema/40 bg-roast/90 transition group-hover:border-crema">
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M7 10C7 7 9.2 4.5 12 4.5C14.8 4.5 17 7 17 10C17 15.5 14.5 19.5 12 20.5C9.5 19.5 7 15.5 7 10Z"
                stroke="#E2B878"
                strokeWidth="1.5"
              />
              <path
                d="M12 5.5C10.6 10 13.4 14 12 19.5"
                stroke="#C07A3E"
                strokeWidth="1.4"
                strokeLinecap="round"
              />
            </svg>
          </span>
          <span className="whitespace-nowrap font-display text-base font-semibold tracking-editorial text-cream sm:text-lg xl:text-xl">
            {BUSINESS.brand}
          </span>
        </a>

        {/* Desktop Nav Links */}
        <nav aria-label="Main navigation" className="hidden items-center gap-0.5 lg:flex xl:gap-1">
          {NAVIGATION.links.map((item) => {
            const isRoute = item.href.startsWith('/');
            const active = isRoute && currentPath === item.href;
            return (
              <a
                key={item.href}
                href={isRoute ? withBase(item.href) : item.href}
                onClick={(e) => handleLinkClick(e, item.href)}
                aria-current={active ? 'page' : undefined}
                className={`touch-target inline-flex items-center whitespace-nowrap px-2 text-[11px] font-medium uppercase tracking-editorial transition hover:text-crema xl:px-3.5 xl:text-xs ${
                  active ? 'text-crema' : 'text-cream/80'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        {/* Desktop CTA + Mobile Toggle */}
        <div className="flex shrink-0 items-center gap-2">
          <a
            href={NAVIGATION.ctaHref}
            onClick={(e) => handleLinkClick(e, NAVIGATION.ctaHref)}
            className="touch-target hidden items-center justify-center whitespace-nowrap rounded-full border border-crema/50 bg-crema/10 px-4 py-2 text-[11px] font-semibold uppercase tracking-editorial text-crema transition hover:border-crema hover:bg-crema hover:text-espresso sm:inline-flex xl:px-5 xl:py-2.5 xl:text-xs"
          >
            {NAVIGATION.ctaLabel}
          </a>

          <button
            ref={toggleBtnRef}
            type="button"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-drawer"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="touch-target inline-flex items-center justify-center rounded-full border border-crema/25 bg-roast/80 p-2.5 text-cream transition hover:border-crema/60 lg:hidden"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Accessible Mobile Drawer */}
      {menuOpen && (
        <div
          id="mobile-nav-drawer"
          ref={drawerRef}
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
          className="fixed inset-0 top-[68px] z-50 flex flex-col justify-between bg-espresso px-6 py-8 lg:hidden"
        >
          <nav aria-label="Mobile links" className="flex flex-col gap-2">
            {NAVIGATION.links.map((item) => {
              const isRoute = item.href.startsWith('/');
              return (
                <a
                  key={item.href}
                  href={isRoute ? withBase(item.href) : item.href}
                  onClick={(e) => handleLinkClick(e, item.href)}
                  className="touch-target flex items-center border-b border-crema/10 py-3.5 font-display text-3xl text-cream transition hover:text-crema"
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          <div className="pt-6">
            <a
              href={NAVIGATION.ctaHref}
              onClick={(e) => handleLinkClick(e, NAVIGATION.ctaHref)}
              className="touch-target flex w-full items-center justify-center rounded-full bg-crema px-6 py-3.5 text-xs font-semibold uppercase tracking-editorial text-espresso transition hover:bg-cream"
            >
              {NAVIGATION.ctaLabel}
            </a>
            <p className="mt-4 text-center text-xs text-cream/60">
              {BUSINESS.tagline}
            </p>
          </div>
        </div>
      )}
    </header>
  );
}
