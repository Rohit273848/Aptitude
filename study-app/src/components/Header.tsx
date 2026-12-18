import React, { useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  Menu,
  GraduationCap,
  CheckCircle2,
  X,
  Sun,
  Moon
} from 'lucide-react';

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
}

export const Header: React.FC<HeaderProps> = ({
  onGoHome,
  completedCount,
  totalAvailable,
  searchQuery,
  onSearchChange,
  onToggleMobileSidebar,
  isMobileSidebarOpen,
  theme = 'light',
  onToggleTheme
}) => {
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Global keyboard shortcut ('/' or 'Cmd/Ctrl + K' to focus search)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      const isInput = target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable);

      if ((e.key === '/' && !isInput) || ((e.metaKey || e.ctrlKey) && e.key === 'k')) {
        e.preventDefault();
        searchInputRef.current?.focus();
        searchInputRef.current?.select();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const progressPercent = Math.min(
    100,
    Math.round((completedCount / Math.max(1, totalAvailable)) * 100)
  );

  return (
    <header className="site-header" role="banner">
      <div className="header-inner">
        {/* Left Section: Mobile Drawer Toggle & Brand */}
        <div className="header-brand-group">
          {onToggleMobileSidebar && (
            <button
              type="button"
              className="header-icon-action-btn mobile-only"
              onClick={onToggleMobileSidebar}
              aria-label={isMobileSidebarOpen ? 'Close navigation drawer' : 'Open navigation drawer'}
              aria-expanded={isMobileSidebarOpen}
              title="Toggle mobile navigation"
            >
              <Menu size={18} strokeWidth={2.2} />
            </button>
          )}

          <Link
            to="/"
            className="brand-button"
            onClick={() => onSearchChange('')}
            aria-label="Return to ReadyForPlac Home"
            title="ReadyForPlac Home"
            style={{ textDecoration: 'none' }}
          >
            <div className="brand-logo-emblem" aria-hidden="true">
              <GraduationCap size={20} strokeWidth={2.3} />
            </div>
            <div className="brand-text-group">
              <div className="brand-title-row">
                <span className="brand-title-main">ReadyForPlac</span>
                <span className="brand-status-tag">
                  <span className="status-dot-pulse" aria-hidden="true" />
                  Placement Hub
                </span>
              </div>
              <div className="brand-subtext desktop-only">
                Aptitude &bull; DSA &bull; System Design &bull; DevOps
              </div>
            </div>
          </Link>
        </div>

        {/* Center: Command-Style Search Bar (Desktop / Tablet) */}
        <div className="header-search-box desktop-search desktop-only">
          <label htmlFor="header-global-search" className="visually-hidden">
            Search syllabus topics, formulas, and shortcuts
          </label>
          <Search size={15} className="search-icon-left" aria-hidden="true" />
          <input
            ref={searchInputRef}
            id="header-global-search"
            type="search"
            className="header-search-input"
            placeholder="Search topics, formulas, shortcuts... (Ctrl+K)"
            value={searchQuery}
            onChange={e => onSearchChange(e.target.value)}
            aria-label="Search syllabus topics and available notes"
          />
          {searchQuery ? (
            <button
              type="button"
              className="search-clear-btn"
              onClick={() => onSearchChange('')}
              aria-label="Clear search query"
            >
              <X size={14} />
            </button>
          ) : (
            <span className="search-kbd-hint desktop-only" title="Press Ctrl+K or / to search">
              <kbd>Ctrl+K</kbd>
            </span>
          )}
        </div>

        {/* Right Section: Progress Indicator & Theme Toggle */}
        <div className="header-nav-actions">
          {/* Sleek Progress Indicator Card (Desktop) */}
          <div
            className="header-progress-widget desktop-only"
            title={`${completedCount} of ${totalAvailable} ready topics completed (${progressPercent}%)`}
          >
            <div className="progress-widget-icon" aria-hidden="true">
              <CheckCircle2 size={15} color="var(--primary-action)" />
            </div>
            <div className="progress-widget-info">
              <div className="progress-widget-stats">
                <span className="progress-widget-count">{completedCount}/{totalAvailable}</span>
                <span className="progress-widget-pct">{progressPercent}%</span>
              </div>
              <div className="progress-widget-track" aria-hidden="true">
                <div
                  className="progress-widget-fill"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>
          </div>

          {/* Compact Progress Badge for Tablet Screens */}
          <div
            className="header-tablet-progress tablet-only"
            title={`${completedCount} of ${totalAvailable} completed (${progressPercent}%)`}
          >
            <CheckCircle2 size={13} color="var(--primary-action)" />
            <span>{progressPercent}%</span>
          </div>

          {/* Theme Toggle (Sun/Moon) */}
          {onToggleTheme && (
            <button
              type="button"
              className="theme-toggle-btn"
              onClick={onToggleTheme}
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
              title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
            >
              {theme === 'dark' ? (
                <Sun size={17} color="#FB923C" />
              ) : (
                <Moon size={17} color="#727B83" />
              )}
            </button>
          )}
        </div>
      </div>

      {/* Mobile Search Row (Full width underneath on mobile screens) */}
      <div className="header-mobile-search-bar mobile-only" style={{ padding: '0.5rem 1rem 0.75rem' }}>
        <div className="header-search-box mobile-search-box" style={{ width: '100%', maxWidth: 'none' }}>
          <Search size={14} className="search-icon-left" aria-hidden="true" />
          <input
            type="search"
            className="header-search-input"
            placeholder="Search syllabus & notes..."
            value={searchQuery}
            onChange={e => onSearchChange(e.target.value)}
            aria-label="Search syllabus topics and available notes"
          />
          {searchQuery && (
            <button
              type="button"
              className="search-clear-btn"
              onClick={() => onSearchChange('')}
              aria-label="Clear search"
            >
              <X size={13} />
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
