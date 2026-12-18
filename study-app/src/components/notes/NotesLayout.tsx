import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Check,
  CheckCircle2,
  Clock,
  Columns2,
  ListTree,
  Maximize2
} from 'lucide-react';
import { useWorkspace } from '../../context/WorkspaceContext';
import { getTopicPath } from '../../data/seoRoutes';
import { TableOfContents, TOCItem } from '../dsa/TableOfContents';

interface NotesLayoutProps {
  topicId?: string;
  children: React.ReactNode;
  tocItems?: TOCItem[];
  toolbarLeft?: React.ReactNode;
  toolbarRight?: React.ReactNode;
  isCompleted?: boolean;
  onToggleComplete?: () => void;
  showTopNav?: boolean;
}

export const NotesLayout: React.FC<NotesLayoutProps> = ({
  topicId,
  children,
  tocItems: externalTocItems,
  toolbarLeft,
  toolbarRight,
  isCompleted: propCompleted,
  onToggleComplete: propToggleComplete,
  showTopNav = true
}) => {
  const workspace = useWorkspace();
  const contentRef = useRef<HTMLDivElement>(null);

  const [scrollProgress, setScrollProgress] = useState(0);
  const [readingWidth, setReadingWidth] = useState<'focused' | 'wide'>('focused');
  const [showDesktopToc, setShowDesktopToc] = useState(true);
  const [isMobileTocOpen, setIsMobileTocOpen] = useState(false);
  const [scannedToc, setScannedToc] = useState<TOCItem[]>([]);
  const [activeTocId, setActiveTocId] = useState('');

  const effectiveTopicId = topicId || workspace?.currentTopicData?.topic.id || '';
  const isCompleted =
    propCompleted ??
    (effectiveTopicId ? workspace?.completedTopics.includes(effectiveTopicId) ?? false : false);
  const isBookmarked = effectiveTopicId
    ? workspace?.bookmarkedTopics.includes(effectiveTopicId) ?? false
    : false;
  const isExplicitInProgress = effectiveTopicId
    ? Boolean(workspace?.topicEngagements[effectiveTopicId]?.explicitInProgress) && !isCompleted
    : false;

  const activeSecondsRef = useRef(0);
  const maxScrollRef = useRef(0);
  const sessionLoggedForTopicRef = useRef<string | null>(null);

  useEffect(() => {
    activeSecondsRef.current = 0;
    maxScrollRef.current = 0;
    sessionLoggedForTopicRef.current = null;
  }, [effectiveTopicId]);

  useEffect(() => {
    if (!effectiveTopicId || !workspace?.onRecordStudyEngagement) return;
    const intervalId = window.setInterval(() => {
      if (document.visibilityState !== 'visible') return;
      activeSecondsRef.current += 5;

      // Meaningful engagement threshold: >= 15s active reading AND >= 45% scroll depth
      if (
        activeSecondsRef.current >= 15 &&
        maxScrollRef.current >= 45 &&
        sessionLoggedForTopicRef.current !== effectiveTopicId
      ) {
        sessionLoggedForTopicRef.current = effectiveTopicId;
        workspace.onRecordStudyEngagement(effectiveTopicId, maxScrollRef.current, 15, true);
      }
    }, 5000);

    return () => window.clearInterval(intervalId);
  }, [effectiveTopicId, workspace]);

  useEffect(() => {
    if (scrollProgress > maxScrollRef.current) {
      maxScrollRef.current = scrollProgress;
    }
  }, [scrollProgress]);

  const handleToggleComplete = () => {
    if (propToggleComplete) {
      propToggleComplete();
    } else if (effectiveTopicId && workspace) {
      workspace.onToggleComplete(effectiveTopicId);
    }
  };

  const handleToggleInProgress = () => {
    if (effectiveTopicId && workspace?.onToggleInProgress) {
      workspace.onToggleInProgress(effectiveTopicId);
    }
  };

  const handleToggleBookmark = () => {
    if (effectiveTopicId && workspace) {
      workspace.onToggleBookmark(effectiveTopicId);
    }
  };

  // Scan headings automatically when explicit TOC items aren't passed (e.g. Aptitude lessons)
  useEffect(() => {
    if (externalTocItems && externalTocItems.length > 0) {
      setScannedToc([]);
      return;
    }

    const scanHeadings = () => {
      const root = contentRef.current;
      if (!root) return;
      const items: TOCItem[] = [];
      const seen = new Set<string>();

      const candidates = root.querySelectorAll<HTMLElement>(
        'section[id], .dsa-markdown-content h2, .dsa-markdown-content h3, .lesson-page-container > section > div > h3, .formula-sheet-container h3, .quiz-simulator-card h3'
      );

      candidates.forEach((el, idx) => {
        if (el.closest('.worked-example-box') || el.closest('.formula-card')) return;

        let id = el.id;
        let title = '';
        let level = 2;

        if (el.tagName === 'SECTION') {
          const heading = el.querySelector('h2, h3, h4');
          title = heading?.textContent?.trim() || '';
          level = 2;
        } else {
          const anchor = el.querySelector<HTMLElement>('.markdown-heading-anchor[id]');
          if (anchor?.id) {
            id = anchor.id;
          } else if (!id) {
            const raw = (el.textContent || '').trim();
            id = raw
              .toLowerCase()
              .replace(/[^a-z0-9]+/g, '-')
              .replace(/^-|-$/g, '') || `section-${idx}`;
            el.id = id;
          }
          title = (el.textContent || '').trim();
          level = el.tagName === 'H3' ? 3 : 2;
        }

        if (id && title && !seen.has(id)) {
          seen.add(id);
          items.push({ id, title, level });
        }
      });

      setScannedToc(items);
    };

    const timer = window.setTimeout(scanHeadings, 120);
    return () => window.clearTimeout(timer);
  }, [externalTocItems, effectiveTopicId, children]);

  const activeTocItems = useMemo(() => {
    if (externalTocItems && externalTocItems.length > 0) return externalTocItems;
    return scannedToc;
  }, [externalTocItems, scannedToc]);

  const primaryTocItems = useMemo(
    () => activeTocItems.filter(item => item.level <= 2).slice(0, 18),
    [activeTocItems]
  );

  // Reading progress & active TOC section tracking
  useEffect(() => {
    const onScroll = () => {
      const total = document.documentElement.scrollHeight - window.innerHeight;
      if (total > 0) {
        setScrollProgress(Math.min(100, Math.max(0, Math.round((window.scrollY / total) * 100))));
      } else {
        setScrollProgress(0);
      }

      if (activeTocItems.length === 0) return;
      const offsetTop = window.scrollY + 130;
      let current = activeTocItems[0]?.id || '';
      for (const item of activeTocItems) {
        const target = document.getElementById(item.id);
        if (target) {
          const top = target.getBoundingClientRect().top + window.scrollY;
          if (top <= offsetTop) {
            current = item.id;
          }
        }
      }
      setActiveTocId(current);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, [activeTocItems]);

  const scrollToHeading = (id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    const y = el.getBoundingClientRect().top + window.scrollY - 118;
    window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' });
    setActiveTocId(id);
    setIsMobileTocOpen(false);
  };

  const prevItem = workspace?.prevTopicItem;
  const nextItem = workspace?.nextTopicItem;
  const hasToc = activeTocItems.length > 0;
  const renderDesktopToc = hasToc && showDesktopToc;

  return (
    <>
      {/* Fixed Top Reading Progress Bar */}
      <div className="pf-reading-progress-bar" aria-hidden="true">
        <div className="pf-reading-progress-fill" style={{ width: `${scrollProgress}%` }} />
      </div>

      <div
        className={`pf-notes-shell ${readingWidth === 'wide' ? 'is-wide' : ''} ${
          !renderDesktopToc ? 'no-toc' : ''
        }`}
      >
        <div className="pf-notes-main" ref={contentRef}>
          {/* Quick Top Prev/Next Bar */}
          {showTopNav && (prevItem || nextItem) && (
            <div className="pf-top-topic-nav" aria-label="Quick topic navigation">
              <div>
                {prevItem && prevItem.topic.status === 'ready' && (
                  <Link to={getTopicPath(prevItem.topic.id)} className="pf-top-nav-link">
                    <ArrowLeft size={13} aria-hidden="true" />
                    <span>Prev: {prevItem.topic.title}</span>
                  </Link>
                )}
              </div>
              <div>
                {nextItem && nextItem.topic.status === 'ready' && (
                  <Link to={getTopicPath(nextItem.topic.id)} className="pf-top-nav-link">
                    <span>Next: {nextItem.topic.title}</span>
                    <ArrowRight size={13} aria-hidden="true" />
                  </Link>
                )}
              </div>
            </div>
          )}

          {/* Unified Sticky Notes Toolbar */}
          <div className="pf-notes-toolbar" role="toolbar" aria-label="Reading controls">
            <div className="pf-toolbar-group">
              {toolbarLeft}

              {hasToc && (
                <>
                  <button
                    type="button"
                    className={`pf-tool-btn desktop-only ${showDesktopToc ? 'is-active' : ''}`}
                    onClick={() => setShowDesktopToc(prev => !prev)}
                    title={showDesktopToc ? 'Hide Table of Contents' : 'Show Table of Contents'}
                    aria-pressed={showDesktopToc}
                  >
                    <ListTree size={13} />
                    <span>Contents</span>
                  </button>
                  <button
                    type="button"
                    className="pf-tool-btn mobile-only"
                    onClick={() => setIsMobileTocOpen(true)}
                  >
                    <ListTree size={13} />
                    <span>Contents ({primaryTocItems.length})</span>
                  </button>
                </>
              )}

              <button
                type="button"
                className={`pf-tool-btn desktop-only ${readingWidth === 'wide' ? 'is-active' : ''}`}
                onClick={() => setReadingWidth(prev => (prev === 'focused' ? 'wide' : 'focused'))}
                title="Toggle reading width (780px focused vs 1040px wide)"
                aria-pressed={readingWidth === 'wide'}
              >
                {readingWidth === 'wide' ? <Columns2 size={13} /> : <Maximize2 size={13} />}
                <span>{readingWidth === 'wide' ? 'Wide' : 'Focused'}</span>
              </button>
            </div>

            <div className="pf-toolbar-group">
              {toolbarRight}

              {effectiveTopicId && workspace && !isCompleted && (
                <button
                  type="button"
                  className={`pf-tool-btn ${isExplicitInProgress ? 'is-active' : ''}`}
                  onClick={handleToggleInProgress}
                  aria-pressed={isExplicitInProgress}
                  title="Mark topic as currently in progress"
                >
                  <Clock size={13} />
                  <span>{isExplicitInProgress ? 'In Progress' : 'Studying'}</span>
                </button>
              )}

              {effectiveTopicId && workspace && (
                <button
                  type="button"
                  className={`pf-tool-btn ${isBookmarked ? 'is-active' : ''}`}
                  onClick={handleToggleBookmark}
                  aria-pressed={isBookmarked}
                  title={isBookmarked ? 'Remove bookmark' : 'Save topic bookmark'}
                >
                  <Bookmark size={13} fill={isBookmarked ? 'currentColor' : 'none'} />
                  <span>{isBookmarked ? 'Saved' : 'Save'}</span>
                </button>
              )}

              {effectiveTopicId && (
                <button
                  type="button"
                  className={`pf-tool-btn ${isCompleted ? 'is-active' : ''}`}
                  onClick={handleToggleComplete}
                  aria-pressed={isCompleted}
                  style={
                    isCompleted
                      ? {
                          borderColor: 'var(--status-ready-border)',
                          background: 'var(--status-ready-bg)',
                          color: 'var(--status-ready-text)'
                        }
                      : undefined
                  }
                >
                  {isCompleted ? <CheckCircle2 size={13} /> : <Check size={13} />}
                  <span>{isCompleted ? 'Completed' : 'Mark Done'}</span>
                </button>
              )}
            </div>
          </div>

          {/* Main Notes Body */}
          {children}
        </div>

        {/* Desktop Contextual Right Table of Contents */}
        {renderDesktopToc && (
          <aside className="pf-toc-rail" aria-label="On-page table of contents">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span className="pf-toc-heading">On this page</span>
              <span
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.68rem',
                  color: 'var(--text-muted)'
                }}
              >
                {scrollProgress}%
              </span>
            </div>

            <ul className="pf-toc-list">
              {(primaryTocItems.length > 0 ? primaryTocItems : activeTocItems.slice(0, 18)).map(
                item => {
                  const isActive = activeTocId === item.id;
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        className={`pf-toc-btn ${item.level > 2 ? 'is-sub' : ''} ${
                          isActive ? 'is-active' : ''
                        }`}
                        onClick={() => scrollToHeading(item.id)}
                      >
                        {item.title}
                      </button>
                    </li>
                  );
                }
              )}
            </ul>
          </aside>
        )}
      </div>

      {/* Tablet/Mobile Slide-Over Table of Contents Drawer */}
      <TableOfContents
        items={activeTocItems}
        activeId={activeTocId}
        onSelectItem={scrollToHeading}
        isOpen={isMobileTocOpen}
        onClose={() => setIsMobileTocOpen(false)}
      />
    </>
  );
};

