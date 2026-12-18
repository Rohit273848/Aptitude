import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ChevronDown,
  ChevronRight,
  Search,
  X,
  Calculator,
  Brain,
  BookOpen,
  TrendingUp,
  Sparkles,
  Code,
  CheckCircle2,
  Circle,
  Layers,
  AlertCircle,
  Server,
  Container,
  Database,
  Compass,
  Plus
} from 'lucide-react';
import { SubjectArea, Topic, TopicGroup } from '../types/syllabus';
import { getTopicPath } from '../data/seoRoutes';
import { EDITORIAL_EASE } from './landing/motion';

interface SidebarProps {
  syllabus: SubjectArea[];
  selectedTopicId: string | null;
  onSelectTopic: (topicId: string) => void;
  completedTopics: string[];
  onToggleCompleteTopic: (topicId: string, e: React.MouseEvent) => void;
  onGoHome: () => void;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
  isMobileOpen: boolean;
  onCloseMobile: () => void;
  onOpenAddNotesGuide?: () => void;
}

const getSubjectIcon = (subjectId: string, size = 15) => {
  switch (subjectId) {
    case 'foundation-numerical-ability':
      return <Calculator size={size} aria-hidden="true" />;
    case 'foundation-reasoning-ability':
      return <Brain size={size} aria-hidden="true" />;
    case 'foundation-verbal-ability':
      return <BookOpen size={size} aria-hidden="true" />;
    case 'advance-quantitative-ability':
      return <TrendingUp size={size} aria-hidden="true" />;
    case 'advance-reasoning-ability':
      return <Sparkles size={size} aria-hidden="true" />;
    case 'advance-coding-ability':
    case 'dsa-data-structures-algorithms':
      return <Code size={size} aria-hidden="true" />;
    case 'system-design-hld':
      return <Server size={size} aria-hidden="true" />;
    case 'devops-cloud-containers':
      return <Container size={size} aria-hidden="true" />;
    case 'sql-databases':
      return <Database size={size} aria-hidden="true" />;
    default:
      return <BookOpen size={size} aria-hidden="true" />;
  }
};

export const Sidebar: React.FC<SidebarProps> = ({
  syllabus,
  selectedTopicId,
  onSelectTopic,
  completedTopics,
  onToggleCompleteTopic,
  onGoHome,
  isCollapsed,
  onToggleCollapse,
  isMobileOpen,
  onCloseMobile,
  onOpenAddNotesGuide
}) => {
  const location = useLocation();
  const prefersReducedMotion = useReducedMotion();
  const [searchFilter, setSearchFilter] = useState('');
  const searchInputRef = useRef<HTMLInputElement>(null);

  const [expandedSubjects, setExpandedSubjects] = useState<{ [key: string]: boolean }>({});

  useEffect(() => {
    if (!selectedTopicId) return;
    for (const subject of syllabus) {
      for (const group of subject.groups) {
        if (group.topics.some(t => t.id === selectedTopicId)) {
          setExpandedSubjects(prev => ({
            ...prev,
            [subject.id]: true
          }));
          return;
        }
      }
    }
  }, [selectedTopicId, syllabus]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (isMobileOpen) {
          onCloseMobile();
        } else if (searchFilter) {
          setSearchFilter('');
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isMobileOpen, onCloseMobile, searchFilter]);

  const toggleSubject = (subjectId: string) => {
    setExpandedSubjects(prev => ({
      ...prev,
      [subjectId]: !prev[subjectId]
    }));
  };

  const { filteredSyllabus, totalMatches, isSearching } = useMemo(() => {
    const trimmed = searchFilter.trim().toLowerCase();
    if (!trimmed) {
      return {
        filteredSyllabus: syllabus,
        totalMatches: 0,
        isSearching: false
      };
    }

    let matchCount = 0;
    const filtered: SubjectArea[] = syllabus
      .map(subject => {
        const subjectMatches = subject.title.toLowerCase().includes(trimmed);
        const filteredGroups = subject.groups
          .map(group => {
            const groupMatches = group.title.toLowerCase().includes(trimmed);
            const matchingTopics = group.topics.filter(topic => {
              const titleMatches = topic.title.toLowerCase().includes(trimmed);
              const summaryMatches = topic.summary?.toLowerCase().includes(trimmed) || false;
              return titleMatches || summaryMatches || groupMatches || subjectMatches;
            });
            matchCount += matchingTopics.length;
            return { ...group, topics: matchingTopics };
          })
          .filter(group => group.topics.length > 0);

        return { ...subject, groups: filteredGroups };
      })
      .filter(subject => subject.groups.length > 0);

    return {
      filteredSyllabus: filtered,
      totalMatches: matchCount,
      isSearching: true
    };
  }, [syllabus, searchFilter]);

  const foundationSubjects = filteredSyllabus.filter(s => s.section === 'Foundation');
  const advanceSubjects = filteredSyllabus.filter(s => s.section === 'Advance');
  const dsaSubjects = filteredSyllabus.filter(s => s.section === 'DSA');
  const systemDesignSubjects = filteredSyllabus.filter(s => s.section === 'System Design');
  const devopsSubjects = filteredSyllabus.filter(s => s.section === 'DevOps');
  const sqlSubjects = filteredSyllabus.filter(s => s.section === 'SQL');

  const isWorkspaceActive =
    !selectedTopicId &&
    (location.pathname === '/platform' || location.pathname === '/dashboard');

  const handleGoHomeWrapper = () => {
    onGoHome();
    if (isMobileOpen) onCloseMobile();
  };

  const handleRailSubjectClick = (subjectId: string) => {
    onToggleCollapse();
    setExpandedSubjects(prev => ({ ...prev, [subjectId]: true }));
  };

  const renderTopicItem = (topic: Topic) => {
    const isSelected = selectedTopicId === topic.id;
    const isDone = completedTopics.includes(topic.id);
    const isReady = topic.status === 'ready';

    return (
      <li key={topic.id} className="sidebar-topic-row">
        <div
          className={`sidebar-topic-item ${isSelected ? 'active' : ''} ${!isReady ? 'not-ready' : ''}`}
          aria-disabled={!isReady}
          title={!isReady ? 'Planned in syllabus (notes not published yet)' : topic.title}
        >
          {isReady ? (
            <Link
              to={getTopicPath(topic.id)}
              className="sidebar-topic-name"
              title={topic.title}
              aria-current={isSelected ? 'page' : undefined}
              onClick={() => {
                if (isMobileOpen) onCloseMobile();
                onSelectTopic(topic.id);
              }}
              style={{ textDecoration: 'none', color: 'inherit', flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
            >
              {topic.title}
            </Link>
          ) : (
            <span
              className="sidebar-topic-name"
              title={topic.title}
              style={{ flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
            >
              {topic.title}
            </span>
          )}

          {isReady && (
            <div className="sidebar-topic-meta">
              <button
                type="button"
                className={`sidebar-complete-btn ${isDone ? 'checked' : ''}`}
                onClick={e => onToggleCompleteTopic(topic.id, e)}
                title={isDone ? 'Mark as incomplete' : 'Mark as completed'}
                aria-label={
                  isDone ? `Mark ${topic.title} as incomplete` : `Mark ${topic.title} as completed`
                }
              >
                {isDone ? (
                  <CheckCircle2 size={14} color="var(--status-ready-text)" />
                ) : (
                  <Circle size={14} color="var(--text-muted)" />
                )}
              </button>
            </div>
          )}
        </div>
      </li>
    );
  };

  const renderGroup = (group: TopicGroup) => (
    <div key={group.id} className="sidebar-group-wrap" style={{ marginBottom: '0.35rem' }}>
      {group.title !== 'General Overview' && (
        <div className="sidebar-group-title">{group.title}</div>
      )}
      <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
        {group.topics.map(topic => renderTopicItem(topic))}
      </ul>
    </div>
  );

  const renderSubject = (subject: SubjectArea) => {
    const isExpanded = expandedSubjects[subject.id] || isSearching;
    const readyCount = subject.groups.reduce(
      (acc, g) => acc + g.topics.filter(t => t.status === 'ready').length,
      0
    );

    return (
      <div key={subject.id} className="sidebar-subject-group">
        <button
          type="button"
          className={`sidebar-subject-btn ${isExpanded ? 'expanded' : ''}`}
          onClick={() => toggleSubject(subject.id)}
          aria-expanded={isExpanded}
        >
          <div className="sidebar-subject-icon-wrap" style={{ color: isExpanded ? 'var(--primary-action)' : 'var(--text-secondary)' }}>
            {getSubjectIcon(subject.id, 15)}
            <span className="sidebar-subject-title">{subject.title}</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', flexShrink: 0 }}>
            {readyCount > 0 && (
              <span className="sidebar-subject-ready-badge" title={`${readyCount} ready topics`}>
                {readyCount}
              </span>
            )}
            {isExpanded ? (
              <ChevronDown size={13} color="var(--text-muted)" />
            ) : (
              <ChevronRight size={13} color="var(--text-muted)" />
            )}
          </div>
        </button>

        <AnimatePresence initial={false}>
          {isExpanded && (
            <motion.div
              className="sidebar-subject-content"
              initial={prefersReducedMotion ? false : { height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
              transition={{ duration: 0.2, ease: EDITORIAL_EASE }}
              style={{ overflow: 'hidden', marginLeft: '0.75rem', paddingLeft: '0.2rem', borderLeft: '1px solid var(--border-subtle)' }}
            >
              {subject.groups.length === 0 ? (
                <div style={{ padding: '0.4rem 0.6rem', fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                  No topics listed
                </div>
              ) : (
                subject.groups.map(group => renderGroup(group))
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  };

  const renderSection = (label: string, badge: string, subjects: SubjectArea[]) => {
    if (subjects.length === 0) return null;
    return (
      <div style={{ marginTop: '0.5rem' }}>
        <div className="sidebar-section-divider">
          <span className="sidebar-section-label">{label}</span>
          <span className="sidebar-section-badge">{badge}</span>
        </div>
        <div className="sidebar-section-list">
          {subjects.map(subject => renderSubject(subject))}
        </div>
      </div>
    );
  };

  const renderTreeContent = (isMobileView: boolean) => (
    <>
      {/* Mobile Drawer Header Only (Desktop toggle lives cleanly in Top Navbar) */}
      {isMobileView && (
        <div className="sidebar-header">
          <div className="sidebar-title-badge">
            <span>Curriculum Index</span>
          </div>

          <button
            type="button"
            className="pf-icon-btn mobile-only"
            onClick={onCloseMobile}
            title="Close navigation drawer"
            aria-label="Close navigation drawer"
            style={{ width: '28px', height: '28px' }}
          >
            <X size={15} />
          </button>
        </div>
      )}

      {/* Quick Filter */}
      <div className="sidebar-search-box" style={{ margin: '0.1rem 0' }}>
        <Search size={13} className="sidebar-search-icon" aria-hidden="true" />
        <input
          ref={!isMobileView ? searchInputRef : undefined}
          type="search"
          className="sidebar-search-input"
          placeholder="Filter topics..."
          value={searchFilter}
          onChange={e => setSearchFilter(e.target.value)}
          aria-label="Filter syllabus topics"
        />
        {searchFilter && (
          <button
            type="button"
            className="sidebar-search-clear"
            onClick={() => setSearchFilter('')}
            aria-label="Clear filter"
          >
            <X size={12} />
          </button>
        )}
      </div>

      {isSearching && (
        <div className="sidebar-search-meta" aria-live="polite" style={{ padding: '0.1rem 0.25rem' }}>
          <span>
            {totalMatches} {totalMatches === 1 ? 'topic' : 'topics'}
          </span>
          <button
            type="button"
            className="sidebar-search-reset-link"
            onClick={() => setSearchFilter('')}
          >
            Clear
          </button>
        </div>
      )}

      {/* Primary Workspace & Landing Links */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
        <Link
          to="/platform"
          className={`sidebar-dashboard-nav-btn ${isWorkspaceActive ? 'active' : ''}`}
          onClick={handleGoHomeWrapper}
          style={{ textDecoration: 'none' }}
        >
          <Layers size={15} />
          <span>Dashboard</span>
        </Link>

        <Link
          to="/"
          className="sidebar-dashboard-nav-btn"
          onClick={() => {
            if (isMobileOpen) onCloseMobile();
          }}
          style={{ textDecoration: 'none' }}
        >
          <Compass size={15} />
          <span>Platform Overview</span>
        </Link>
      </div>

      {/* Curriculum Hierarchy */}
      <div className="sidebar-scroll-area" style={{ padding: '0.1rem 0.05rem 0.5rem' }}>
        {isSearching && totalMatches === 0 ? (
          <div style={{ textAlign: 'center', padding: '1.75rem 0.75rem', color: 'var(--text-muted)' }}>
            <AlertCircle size={22} style={{ margin: '0 auto 0.45rem', color: 'var(--text-muted)' }} />
            <div style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-main)' }}>
              No topics matched
            </div>
            <button
              type="button"
              className="pf-btn-secondary"
              style={{ marginTop: '0.75rem', height: '30px', fontSize: '0.76rem' }}
              onClick={() => setSearchFilter('')}
            >
              Reset Filter
            </button>
          </div>
        ) : (
          <>
            {renderSection('Foundation', 'Core', foundationSubjects)}
            {renderSection('Advanced Aptitude', 'Hard', advanceSubjects)}
            {renderSection('DSA', 'Coding', dsaSubjects)}
            {renderSection('System Design', 'HLD', systemDesignSubjects)}
            {renderSection('DevOps', 'Runtime', devopsSubjects)}
            {renderSection('SQL & Databases', 'Planned', sqlSubjects)}
          </>
        )}
      </div>

      {/* Footer Utility Bar */}
      <div className="sidebar-footer-bar">
        {onOpenAddNotesGuide && (
          <button
            type="button"
            className="pf-tool-btn"
            onClick={() => {
              onOpenAddNotesGuide();
              if (isMobileOpen) onCloseMobile();
            }}
            style={{ width: '100%', justifyContent: 'space-between', height: '32px' }}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
              <Plus size={13} />
              <span>Contribution Guide</span>
            </span>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.68rem', color: 'var(--text-muted)' }}>
              MD
            </span>
          </button>
        )}
      </div>
    </>
  );

  return (
    <>
      {/* Mobile Backdrop */}
      {isMobileOpen && (
        <div
          className="sidebar-backdrop mobile-only"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      {/* Desktop View: Collapsed Rail OR Full Tree */}
      {isCollapsed ? (
        <aside className="app-sidebar collapsed desktop-only" aria-label="Collapsed Navigation Rail">
          <div className="sidebar-rail-scroll">
            <button
              type="button"
              className={`sidebar-rail-btn ${isWorkspaceActive ? 'active' : ''}`}
              onClick={handleGoHomeWrapper}
              title="Dashboard"
              aria-label="Dashboard"
            >
              <Layers size={16} />
            </button>

            <div style={{ width: '24px', height: '1px', background: 'var(--border-subtle)', margin: '0.2rem 0' }} />

            {syllabus.map(subject => {
              const hasReady = subject.groups.some(g => g.topics.some(t => t.status === 'ready'));
              return (
                <button
                  key={subject.id}
                  type="button"
                  className="sidebar-rail-btn"
                  onClick={() => handleRailSubjectClick(subject.id)}
                  title={`${subject.title} (${subject.section})`}
                  aria-label={`Open ${subject.title}`}
                >
                  {getSubjectIcon(subject.id, 16)}
                  {hasReady && (
                    <span
                      style={{
                        position: 'absolute',
                        top: '7px',
                        right: '7px',
                        width: '5px',
                        height: '5px',
                        borderRadius: '50%',
                        background: 'var(--status-ready-text)'
                      }}
                    />
                  )}
                </button>
              );
            })}
          </div>
        </aside>
      ) : (
        <aside className="app-sidebar desktop-only" aria-label="Syllabus Navigation Tree">
          {renderTreeContent(false)}
        </aside>
      )}

      {/* Mobile Slide-In Drawer */}
      <aside
        className={`app-sidebar mobile-only ${isMobileOpen ? 'mobile-open' : ''}`}
        aria-label="Mobile Syllabus Navigation Drawer"
      >
        {renderTreeContent(true)}
      </aside>
    </>
  );
};
