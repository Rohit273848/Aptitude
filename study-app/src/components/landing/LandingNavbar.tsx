import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Menu, X } from 'lucide-react';
import { EDITORIAL_EASE } from './motion';

interface LandingNavbarProps {
  activeSection: string;
  onScrollToSection: (sectionId: string) => void;
  getStartedPath: string;
}

const NAV_LINKS = [
  { id: 'hero', label: 'Home' },
  { id: 'learning-ecosystem', label: 'Learning Paths' },
  { id: 'curriculum-explorer', label: 'Subjects' },
  { id: 'technical-prep', label: 'Practice' },
  { id: 'future-features', label: 'Resources' }
];

export const LandingNavbar: React.FC<LandingNavbarProps> = ({
  activeSection,
  onScrollToSection,
  getStartedPath
}) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    const onScroll = () => {
      setIsScrolled(window.scrollY > 24);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && mobileOpen) setMobileOpen(false);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [mobileOpen]);

  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  const handleLinkClick = (id: string) => {
    setMobileOpen(false);
    onScrollToSection(id);
  };

  return (
    <>
      <header className={`lp-nav ${isScrolled ? 'is-scrolled' : ''}`} role="banner">
        <div className="lp-container lp-nav-inner">
          {/* Left: Platform Wordmark */}
          <Link
            to="/"
            className="lp-brand"
            onClick={e => {
              e.preventDefault();
              handleLinkClick('hero');
            }}
            aria-label="ReadyForPlac Home"
          >
            <span className="lp-brand-mark" aria-hidden="true">
              <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                <path
                  d="M8 1.5L14 4.8V11.2L8 14.5L2 11.2V4.8L8 1.5Z"
                  stroke="currentColor"
                  strokeWidth="1.4"
                />
                <circle cx="8" cy="8" r="2" fill="#8B5CF6" />
              </svg>
            </span>
            <span>ReadyForPlac</span>
          </Link>

          {/* Center: Navigation Links */}
          <nav aria-label="Primary Navigation">
            <ul className="lp-nav-links">
              {NAV_LINKS.map(item => {
                const isActive = activeSection === item.id;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      className={`lp-nav-link ${isActive ? 'is-active' : ''}`}
                      onClick={() => handleLinkClick(item.id)}
                    >
                      <span>{item.label}</span>
                      {isActive && !prefersReducedMotion && (
                        <motion.span
                          layoutId="lp-nav-underline"
                          className="lp-nav-active-bar"
                          transition={{ duration: 0.28, ease: EDITORIAL_EASE }}
                        />
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          </nav>

          {/* Right: Platform Actions */}
          <div className="lp-nav-actions">
            <Link to="/platform" className="lp-nav-explore">
              Explore Platform
            </Link>
            <Link to={getStartedPath} className="lp-btn-primary lp-nav-cta">
              <span>Get Started</span>
              <ArrowRight size={14} aria-hidden="true" />
            </Link>
          </div>

          {/* Mobile Drawer Trigger */}
          <button
            type="button"
            className="lp-mobile-menu-btn"
            onClick={() => setMobileOpen(prev => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            className="lp-mobile-drawer"
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -10 }}
            transition={{ duration: 0.24, ease: EDITORIAL_EASE }}
            role="dialog"
            aria-modal="true"
            aria-label="Mobile Navigation"
          >
            <div className="lp-mobile-drawer-links">
              {NAV_LINKS.map((item, idx) => (
                <motion.button
                  key={item.id}
                  type="button"
                  className="lp-mobile-drawer-link"
                  onClick={() => handleLinkClick(item.id)}
                  initial={prefersReducedMotion ? false : { opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.04, duration: 0.28, ease: EDITORIAL_EASE }}
                >
                  <span>{item.label}</span>
                  <ArrowRight size={18} color="#737373" />
                </motion.button>
              ))}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <Link
                to="/platform"
                className="lp-btn-secondary"
                onClick={() => setMobileOpen(false)}
                style={{ width: '100%' }}
              >
                Explore Platform Workspace
              </Link>
              <Link
                to={getStartedPath}
                className="lp-btn-primary"
                onClick={() => setMobileOpen(false)}
                style={{ width: '100%' }}
              >
                <span>Get Started</span>
                <ArrowRight size={15} />
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
