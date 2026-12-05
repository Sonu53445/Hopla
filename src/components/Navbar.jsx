import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { siteConfig } from '../config/site';
import './Navbar.css';

/**
 * Sticky Navigation:
 * - Logo, 4 section links (Story, Lineup, Craft, Reviews), and "Shop" CTA
 * - Scroll-spy active tracking + sliding coral underline
 * - Mobile overlay menu on < 768px
 * - Full-page progress line along bottom edge
 * - Hides on scroll down, shows on scroll up
 */
export function Navbar({ onNavigate }) {
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [overDark, setOverDark] = useState(true);
  const [activeId, setActiveId] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const [indicator, setIndicator] = useState({ left: 0, width: 0, visible: false });

  const lastYRef = useRef(0);
  const progressRef = useRef(null);
  const navRef = useRef(null);
  const linkRefs = useRef({});

  // Scroll-spy, progress line, hide-on-down/show-on-up, and dark-hero detection
  useEffect(() => {
    const sectionIds = siteConfig.nav.links.map((l) => l.id);

    const onScroll = () => {
      const y = window.scrollY || window.pageYOffset;
      setScrolled(y > 20);

      // Page scroll progress line
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const pct = Math.max(0, Math.min(1, y / maxScroll));
      if (progressRef.current) {
        progressRef.current.style.transform = `scaleX(${pct.toFixed(4)})`;
      }

      // Check if sticky bar is still sitting over the dark #hero canvas
      const storyEl = document.getElementById('story');
      if (storyEl) {
        setOverDark(storyEl.getBoundingClientRect().top > 60);
      } else {
        setOverDark(true);
      }

      // Determine active section via viewport midpoint
      const probeY = window.innerHeight * 0.36;
      let current = '';
      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= probeY && rect.bottom >= 80) {
          current = id;
        }
      }
      setActiveId(current);

      if (y < 60 || menuOpen) {
        setHidden(false);
      } else if (y > lastYRef.current + 6) {
        setHidden(true);
      } else if (y < lastYRef.current - 6) {
        setHidden(false);
      }
      lastYRef.current = y;
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [menuOpen]);

  // Move sliding coral underline to active or hovered link
  const moveIndicatorTo = (id) => {
    const navEl = navRef.current;
    const linkEl = id ? linkRefs.current[id] : null;
    if (!navEl || !linkEl) {
      setIndicator((prev) => ({ ...prev, visible: false }));
      return;
    }
    const navRect = navEl.getBoundingClientRect();
    const linkRect = linkEl.getBoundingClientRect();
    setIndicator({
      left: linkRect.left - navRect.left,
      width: linkRect.width,
      visible: true,
    });
  };

  useLayoutEffect(() => {
    moveIndicatorTo(activeId);
    const onResize = () => moveIndicatorTo(activeId);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [activeId]);

  // Close mobile menu on Escape and lock background scroll while open
  useEffect(() => {
    if (!menuOpen) return;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [menuOpen]);

  const handleAnchor = (e, href) => {
    setMenuOpen(false);
    if (href.startsWith('#') && onNavigate) {
      e.preventDefault();
      onNavigate(href);
    }
  };

  return (
    <>
      <header
        className={`navbar ${hidden ? 'is-hidden' : ''} ${scrolled ? 'is-scrolled' : ''} ${
          overDark ? 'is-over-dark' : ''
        }`}
        aria-label="Primary navigation"
      >
        <div className="container navbar__inner">
          <a
            href="#hero"
            className="navbar__logo"
            data-cursor="click"
            onClick={(e) => handleAnchor(e, '#hero')}
          >
            {siteConfig.brandName}
            <span className="navbar__dot" aria-hidden="true" />
          </a>

          <nav
            ref={navRef}
            className="navbar__links"
            aria-label="Page sections"
            onMouseLeave={() => moveIndicatorTo(activeId)}
          >
            {siteConfig.nav.links.map((link) => (
              <a
                key={link.id}
                ref={(el) => {
                  linkRefs.current[link.id] = el;
                }}
                href={link.href}
                className={`navbar__link ${activeId === link.id ? 'is-active' : ''}`}
                data-cursor="click"
                onMouseEnter={() => moveIndicatorTo(link.id)}
                onClick={(e) => handleAnchor(e, link.href)}
              >
                {link.label}
              </a>
            ))}
            <span
              className="navbar__underline"
              aria-hidden="true"
              style={{
                transform: `translateX(${indicator.left}px)`,
                width: `${indicator.width}px`,
                opacity: indicator.visible ? 1 : 0,
              }}
            />
          </nav>

          <div className="navbar__right">
            <a
              href={siteConfig.nav.ctaHref}
              className="btn-accent navbar__cta"
              data-cursor="click"
              onClick={(e) => handleAnchor(e, siteConfig.nav.ctaHref)}
            >
              {siteConfig.nav.ctaLabel}
            </a>

            <button
              type="button"
              className={`navbar__burger ${menuOpen ? 'is-open' : ''}`}
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={menuOpen}
              aria-controls="mobile-nav-overlay"
              data-cursor="click"
              onClick={() => setMenuOpen((v) => !v)}
            >
              <span />
              <span />
            </button>
          </div>
        </div>

        <div className="navbar__progress-track" aria-hidden="true">
          <div ref={progressRef} className="navbar__progress-bar" />
        </div>
      </header>

      {/* Mobile Overlay Menu */}
      <div
        id="mobile-nav-overlay"
        className={`mobile-menu ${menuOpen ? 'is-open' : ''}`}
        aria-hidden={!menuOpen}
      >
        <nav className="mobile-menu__nav" aria-label="Mobile sections">
          {siteConfig.nav.links.map((link) => (
            <a
              key={link.id}
              href={link.href}
              className={`mobile-menu__link ${activeId === link.id ? 'is-active' : ''}`}
              tabIndex={menuOpen ? 0 : -1}
              onClick={(e) => handleAnchor(e, link.href)}
            >
              <span>{link.label}</span>
            </a>
          ))}
          <a
            href={siteConfig.nav.ctaHref}
            className="btn-accent mobile-menu__cta"
            tabIndex={menuOpen ? 0 : -1}
            onClick={(e) => handleAnchor(e, siteConfig.nav.ctaHref)}
          >
            {siteConfig.nav.ctaLabel} the collection
          </a>
        </nav>
      </div>
    </>
  );
}
