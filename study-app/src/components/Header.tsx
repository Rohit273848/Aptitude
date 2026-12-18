import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Home,
  Menu,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  Search,
  Sun,
  X
} from 'lucide-react';
import { BreadcrumbItem } from '../types/syllabus';
import { getAllTopics } from '../data/syllabusData';
import { getTopicPath } from '../data/seoRoutes';
import { Breadcrumbs } from './Breadcrumbs';
import { EDITORIAL_EASE } from './landing/motion';

interface HeaderProps {
  onGoHome: () => void;
  completedCount: number;
  totalAvailable: number;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  onToggleMobileSidebar?: () => void;
  isMobileSidebarOpen?: boolean;
  onToggleCollapse?: () => void;
  isSidebarCollapsed?: boolean;
  theme?: 'light' | 'dark';
  onToggleTheme?: (e?: React.MouseEvent<HTMLButtonElement>) => void;
  breadcrumbItems?: BreadcrumbItem[];
  onBreadcrumbNavigate?: (type: 'home' | 'subject' | 'topic', id?: string) => void;
  onOpenAddNotesGuide?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  onGoHome,
  completedCount,
  totalAvailable,
  searchQuery,
  onSearchChange,
  onToggleMobileSidebar,
  isMobileSidebarOpen,
  onToggleCollapse,
  isSidebarCollapsed,
  theme = 'dark',
  onToggleTheme,
  breadcrumbItems = [],
  onBreadcrumbNavigate,
  onOpenAddNotesGuide
}) => {
  const navigate = useNavigate();
  const prefersReducedMotion = useReducedMotion();

  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [modalQuery, setModalQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const modalInputRef = useRef<HTMLInputElement>(null);

  const allTopics = useMemo(() => getAllTopics(), []);

  const modalResults = useMemo(() => {
    const q = modalQuery.trim().toLowerCase();
    if (!q) {
      return allTopics.filter(t => t.topic.status === 'ready').slice(0, 12);
    }
    return allTopics
      .filter(({ topic, group, subject }) => {
        return (
          topic.title.toLowerCase().includes(q) ||
          group.title.toLowerCase().includes(q) ||
          subject.title.toLowerCase().includes(q) ||
          subject.section.toLowerCase().includes(q) ||
          (topic.summary?.toLowerCase().includes(q) ?? false)
        );
      })
      .slice(0, 18);
  }, [allTopics, modalQuery]);

  // Global keyboard shortcuts: '/' or 'Cmd/Ctrl + K' opens search, 'Escape' closes
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isInput =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable);

      if ((e.key === '/' && !isInput) || ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k')) {
        e.preventDefault();
        setIsSearchOpen(true);
        setActiveIndex(0);
      } else if (e.key === 'Escape' && isSearchOpen) {
        e.preventDefault();
        setIsSearchOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isSearchOpen]);

  useEffect(() => {
    if (isSearchOpen) {
      const id = window.setTimeout(() => modalInputRef.current?.focus(), 20);
      return () => window.clearTimeout(id);
    }
  }, [isSearchOpen]);

  const handleOpenTopicResult = (topicId: string, isReady: boolean) => {
    if (!isReady) return;
    const path = getTopicPath(topicId);
    setIsSearchOpen(false);
    setModalQuery('');
    onSearchChange('');
    navigate(path);
  };

  const handleModalKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (modalResults.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex(prev => (prev + 1) % modalResults.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex(prev => (prev - 1 + modalResults.length) % modalResults.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const chosen = modalResults[activeIndex];
      if (chosen && chosen.topic.status === 'ready') {
        handleOpenTopicResult(chosen.topic.id, true);
      }
    }
  };

  return (
    <>
      <header className="site-header" role="banner">
        <div className="header-inner">
          {/* Left: Mobile Drawer Toggle, Collapse Button, Brand, Breadcrumbs */}
          <div className="pf-header-left">
            {onToggleMobileSidebar && (
              <button
                type="button"
                className="pf-icon-btn mobile-only"
                onClick={onToggleMobileSidebar}
                aria-label={isMobileSidebarOpen ? 'Close navigation menu' : 'Open navigation menu'}
                aria-expanded={isMobileSidebarOpen}
                title="Navigation menu"
              >
                <Menu size={17} />
              </button>
            )}

            {onToggleCollapse && (
              <button
                type="button"
                className="pf-icon-btn desktop-only"
                onClick={onToggleCollapse}
                aria-label={isSidebarCollapsed ? 'Expand sidebar (Ctrl+\\)' : 'Collapse sidebar (Ctrl+\\)'}
                title={isSidebarCollapsed ? 'Expand sidebar (Ctrl+\\)' : 'Collapse sidebar (Ctrl+\\)'}
              >
                {isSidebarCollapsed ? <PanelLeftOpen size={16} /> : <PanelLeftClose size={16} />}
              </button>
            )}

            <Link
              to="/"
              className="pf-header-brand"
              onClick={() => onSearchChange('')}
              aria-label="Return to ReadyForPlac Landing Page"
              title="ReadyForPlac Home"
            >
              <span className="pf-brand-mark" aria-hidden="true">
                <svg width="13" height="13" viewBox="0 0 16 16" fill="none">
                  <path
                    d="M8 1.5L14 4.8V11.2L8 14.5L2 11.2V4.8L8 1.5Z"
                    stroke="currentColor"
                    strokeWidth="1.4"
                  />
                  <circle cx="8" cy="8" r="2" fill="var(--primary-action)" />
                </svg>
              </span>
              <span>ReadyForPlac</span>
            </Link>

            {breadcrumbItems.length > 0 && onBreadcrumbNavigate && (
              <>
                <span className="pf-header-divider" aria-hidden="true" />
                <div className="pf-header-breadcrumb-wrap">
                  <Breadcrumbs items={breadcrumbItems} onNavigate={onBreadcrumbNavigate} />
                </div>
              </>
            )}
          </div>

          {/* Right: Command Search, Real Progress Telemetry, Guide, Theme Toggle */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexShrink: 0 }}>
            <button
              type="button"
              className="pf-header-search-trigger desktop-only"
              onClick={() => {
                setModalQuery(searchQuery);
                setIsSearchOpen(true);
                setActiveIndex(0);
              }}
              aria-label="Search domains, subjects, and topics (Ctrl+K)"
            >
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}>
                <Search size={14} aria-hidden="true" />
                <span>Search syllabus...</span>
              </span>
              <kbd className="pf-kbd-pill">Ctrl K</kbd>
            </button>

            <button
              type="button"
              className="pf-icon-btn mobile-only"
              onClick={() => {
                setModalQuery(searchQuery);
                setIsSearchOpen(true);
                setActiveIndex(0);
              }}
              aria-label="Search syllabus"
              title="Search syllabus"
            >
              <Search size={16} />
            </button>

            {completedCount > 0 && (
              <div
                className="pf-progress-pill desktop-only"
                title={`${completedCount} of ${totalAvailable} live modules completed`}
              >
                <CheckCircle2 size={13} color="var(--status-ready-text)" aria-hidden="true" />
                <span>
                  {completedCount}/{totalAvailable}
                </span>
              </div>
            )}

            <Link
              to="/platform"
              onClick={onGoHome}
              className="pf-icon-btn"
              title="Learning Workspace"
              aria-label="Go to Learning Workspace"
              style={{ textDecoration: 'none' }}
            >
              <Home size={15} />
            </Link>

            {onOpenAddNotesGuide && (
              <button
                type="button"
                className="pf-icon-btn desktop-only"
                onClick={onOpenAddNotesGuide}
                title="How to Add Study Notes"
                aria-label="How to Add Study Notes"
              >
                <Plus size={16} />
              </button>
            )}

            {onToggleTheme && (
              <button
                type="button"
                className="pf-icon-btn theme-toggle-btn"
                onClick={onToggleTheme}
                aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} reading theme`}
                title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} reading theme`}
              >
                {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Command Search Palette Modal */}
      <AnimatePresence>
        {isSearchOpen && (
          <motion.div
            className="pf-cmd-backdrop"
            onClick={() => setIsSearchOpen(false)}
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0 }}
            transition={{ duration: 0.16, ease: EDITORIAL_EASE }}
          >
            <motion.div
              className="pf-cmd-dialog"
              role="dialog"
              aria-modal="true"
              aria-label="Search syllabus and notes"
              onClick={e => e.stopPropagation()}
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: -8, scale: 0.985 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -6, scale: 0.99 }}
              transition={{ duration: 0.18, ease: EDITORIAL_EASE }}
            >
              <div className="pf-cmd-input-row">
                <Search size={16} color="var(--text-muted)" aria-hidden="true" />
                <input
                  ref={modalInputRef}
                  type="search"
                  className="pf-cmd-input"
                  placeholder="Search topics, domains, formulas, DSA, System Design, SQL..."
                  value={modalQuery}
                  onChange={e => {
                    setModalQuery(e.target.value);
                    setActiveIndex(0);
                  }}
                  onKeyDown={handleModalKeyDown}
                  aria-label="Search topics"
                />
                {modalQuery && (
                  <button
                    type="button"
                    className="pf-icon-btn"
                    onClick={() => setModalQuery('')}
                    aria-label="Clear query"
                    style={{ width: '26px', height: '26px' }}
                  >
                    <X size={14} />
                  </button>
                )}
                <button
                  type="button"
                  className="pf-kbd-pill"
                  onClick={() => setIsSearchOpen(false)}
                  style={{ cursor: 'pointer' }}
                >
                  ESC
                </button>
              </div>

              <div className="pf-cmd-results" role="listbox" aria-label="Matching topics">
                {modalResults.length === 0 ? (
                  <div style={{ padding: '2rem 1rem', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.86rem' }}>
                    No syllabus topics matched "{modalQuery}".
                  </div>
                ) : (
                  modalResults.map(({ topic, group, subject }, idx) => {
                    const isReady = topic.status === 'ready';
                    const isSelected = idx === activeIndex;
                    return (
                      <button
                        key={topic.id}
                        type="button"
                        role="option"
                        aria-selected={isSelected}
                        aria-disabled={!isReady}
                        className={`pf-cmd-item ${isSelected ? 'is-active' : ''} ${!isReady ? 'is-disabled' : ''}`}
                        onMouseEnter={() => setActiveIndex(idx)}
                        onClick={() => handleOpenTopicResult(topic.id, isReady)}
                      >
                        <div style={{ minWidth: 0 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', marginBottom: '0.15rem' }}>
                            <BookOpen size={13} color={isReady ? 'var(--primary-action)' : 'var(--text-muted)'} />
                            <span style={{ fontSize: '0.88rem', fontWeight: 600, color: 'var(--text-main)' }}>
                              {topic.title}
                            </span>
                          </div>
                          <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                            {subject.section} · {subject.title} · {group.title}
                          </div>
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexShrink: 0 }}>
                          <span
                            className={`topic-status-pill ${isReady ? 'ready' : 'needed'}`}
                            style={{ fontSize: '0.68rem', padding: '0.14rem 0.45rem' }}
                          >
                            {isReady ? 'Ready' : 'Planned'}
                          </span>
                          {isReady && <ArrowRight size={13} color="var(--text-muted)" />}
                        </div>
                      </button>
                    );
                  })
                )}
              </div>

              <div className="pf-cmd-footer">
                <span>↑↓ Navigate · Enter Open · Esc Close</span>
                <span>{modalResults.length} shown</span>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
