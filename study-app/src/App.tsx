import React, { Suspense, lazy, useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { flushSync } from 'react-dom';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { syllabusData, findTopicById, getAllTopics } from './data/syllabusData';
import {
  SITE_NAME,
  SITE_URL,
  getCanonicalUrl,
  getTopicIdFromPath,
  getTopicPath,
  getTopicSEO,
  normalizePathname
} from './data/seoRoutes';
import { SEO } from './components/SEO';
import { BreadcrumbItem } from './types/syllabus';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { Breadcrumbs } from './components/Breadcrumbs';
import { Dashboard } from './components/Dashboard';
import { EmptyTopicView } from './components/EmptyTopicView';
import { AddNotesModal } from './components/AddNotesModal';
import { TopicNavigationFooter } from './components/TopicNavigationFooter';
import { LandingPage } from './pages/LandingPage';
import { QuizProgressPayload, WorkspaceProvider } from './context/WorkspaceContext';
import {
  ActivityLogMap,
  QuizResultsMap,
  TopicEngagementMap,
  applyInProgressToggle,
  applyMeaningfulStudyEvent,
  applyQuizProgressEvent,
  applyTopicCompletionEvent,
  loadActivityLog,
  loadQuizResults,
  loadTopicEngagements,
  saveActivityLog,
  saveQuizResults,
  saveTopicEngagements
} from './services/learningAnalytics';
import { ArrowRight } from 'lucide-react';
import { motion, MotionConfig } from 'framer-motion';
import { EDITORIAL_EASE } from './components/landing/motion';

const PercentageView = lazy(() =>
  import('./components/PercentageView').then(m => ({ default: m.PercentageView }))
);
const TSDView = lazy(() =>
  import('./components/TSDView').then(m => ({ default: m.TSDView }))
);
const TimeWorkView = lazy(() =>
  import('./components/TimeWorkView').then(m => ({ default: m.TimeWorkView }))
);
const RatioView = lazy(() =>
  import('./components/RatioView').then(m => ({ default: m.RatioView }))
);
const ProfitLossView = lazy(() =>
  import('./components/ProfitLossView').then(m => ({ default: m.ProfitLossView }))
);
const NumberSystemView = lazy(() =>
  import('./components/NumberSystemView').then(m => ({ default: m.NumberSystemView }))
);
const DSANotesPage = lazy(() =>
  import('./components/dsa/DSANotesPage').then(m => ({ default: m.DSANotesPage }))
);
const SystemDesignNotesPage = lazy(() =>
  import('./pages/SystemDesign/SystemDesignNotesPage').then(m => ({
    default: m.SystemDesignNotesPage
  }))
);
const DevOpsNotesPage = lazy(() =>
  import('./pages/DevOps/DevOpsNotesPage').then(m => ({ default: m.DevOpsNotesPage }))
);
const SQLNotesPage = lazy(() =>
  import('./pages/SQL/SQLNotesPage').then(m => ({ default: m.SQLNotesPage }))
);

const STORAGE_KEY = 'tcs_nqt_completed_topics';
const BOOKMARKS_KEY = 'readyforplac_bookmarked_topics';
const RECENT_KEY = 'readyforplac_recent_topics';
const SIDEBAR_COLLAPSED_KEY = 'tcs_nqt_sidebar_collapsed';
const THEME_KEY = 'readyforplac_theme_v2';

export const App: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const normalizedPath = normalizePathname(location.pathname);
  const isHomePath = normalizedPath === '/';
  const isWorkspacePath = normalizedPath === '/platform' || normalizedPath === '/dashboard';
  const selectedTopicId = useMemo(
    () => (isHomePath || isWorkspacePath ? null : getTopicIdFromPath(normalizedPath)),
    [isHomePath, isWorkspacePath, normalizedPath]
  );
  const isNotFoundRoute = !isHomePath && !isWorkspacePath && !selectedTopicId;

  const [searchQuery, setSearchQuery] = useState('');
  const [isAddNotesModalOpen, setIsAddNotesModalOpen] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState<boolean>(() => {
    try {
      return localStorage.getItem(SIDEBAR_COLLAPSED_KEY) === 'true';
    } catch {
      return false;
    }
  });
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  // Theme state ('dark' | 'light') — defaults to dark to match the platform identity
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    try {
      const savedTheme = localStorage.getItem(THEME_KEY);
      if (savedTheme === 'dark' || savedTheme === 'light') return savedTheme;
      return 'dark';
    } catch {
      return 'dark';
    }
  });

  // Sync theme attribute on document root
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch (e) {
      console.warn('Could not save theme preference', e);
    }
  }, [theme]);

  const isThemeTransitioningRef = useRef(false);
  const mainContentRef = useRef<HTMLElement>(null);

  const handleToggleTheme = (e?: React.MouseEvent) => {
    // Prevent overlapping transitions if user clicks repeatedly
    if (isThemeTransitioningRef.current) return;

    const nextTheme = theme === 'light' ? 'dark' : 'light';

    // Respect prefers-reduced-motion accessibility & fallback for unsupported browsers
    const isReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const doc = document as Document & {
      startViewTransition?: (callback: () => Promise<void> | void) => {
        ready: Promise<void>;
        finished: Promise<void>;
      };
    };

    if (!doc.startViewTransition || isReducedMotion) {
      setTheme(nextTheme);
      return;
    }

    isThemeTransitioningRef.current = true;

    // Calculate reveal origin coordinates from the clicked button
    let x = window.innerWidth / 2;
    let y = window.innerHeight / 2;

    const target = (e?.currentTarget || e?.target) as HTMLElement | null;
    const btn = target?.closest('button') || document.querySelector('.theme-toggle-btn');
    if (btn && typeof btn.getBoundingClientRect === 'function') {
      const rect = btn.getBoundingClientRect();
      x = rect.left + rect.width / 2;
      y = rect.top + rect.height / 2;
    } else if (e && typeof e.clientX === 'number' && (e.clientX !== 0 || e.clientY !== 0)) {
      x = e.clientX;
      y = e.clientY;
    }

    // Calculate dynamic maximum radius to cover the entire viewport
    const endRadius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y)
    );

    const transition = doc.startViewTransition(() => {
      flushSync(() => {
        setTheme(nextTheme);
      });
      document.documentElement.setAttribute('data-theme', nextTheme);
    });

    transition.ready
      .then(() => {
        document.documentElement.animate(
          {
            clipPath: [
              `circle(0px at ${x}px ${y}px)`,
              `circle(${endRadius}px at ${x}px ${y}px)`,
            ],
          },
          {
            duration: 600,
            easing: 'cubic-bezier(0.4, 0, 0.2, 1)',
            fill: 'forwards',
            pseudoElement: '::view-transition-new(root)',
          }
        );
      })
      .catch((err: unknown) => {
        console.warn('Theme transition ready error:', err);
      });

    transition.finished
      .catch((err: unknown) => {
        console.warn('Theme transition finished error:', err);
      })
      .finally(() => {
        isThemeTransitioningRef.current = false;
      });
  };

  // Load completed topics from localStorage
  const [completedTopics, setCompletedTopics] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Save completed topics to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(completedTopics));
    } catch (e) {
      console.warn('Could not save progress to localStorage', e);
    }
  }, [completedTopics]);

  // Real bookmarked topics (localStorage)
  const [bookmarkedTopics, setBookmarkedTopics] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(BOOKMARKS_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(bookmarkedTopics));
    } catch { }
  }, [bookmarkedTopics]);

  // Real recently visited ready topics (localStorage)
  const [recentTopicIds, setRecentTopicIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(RECENT_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(RECENT_KEY, JSON.stringify(recentTopicIds));
    } catch { }
  }, [recentTopicIds]);

  useEffect(() => {
    if (!selectedTopicId) return;
    const found = findTopicById(selectedTopicId);
    if (!found || found.topic.status !== 'ready') return;
    setRecentTopicIds(prev => [selectedTopicId, ...prev.filter(id => id !== selectedTopicId)].slice(0, 6));
  }, [selectedTopicId]);

  const handleToggleBookmark = (topicId: string) => {
    setBookmarkedTopics(prev =>
      prev.includes(topicId) ? prev.filter(id => id !== topicId) : [topicId, ...prev]
    );
  };

  // Real assessment scores, topic engagements, and daily activity log (localStorage)
  const [quizResults, setQuizResults] = useState<QuizResultsMap>(() => loadQuizResults());
  const [topicEngagements, setTopicEngagements] = useState<TopicEngagementMap>(() =>
    loadTopicEngagements()
  );
  const [activityLog, setActivityLog] = useState<ActivityLogMap>(() => loadActivityLog());

  const completedTopicsRef = useRef(completedTopics);
  completedTopicsRef.current = completedTopics;
  const quizResultsRef = useRef(quizResults);
  quizResultsRef.current = quizResults;
  const topicEngagementsRef = useRef(topicEngagements);
  topicEngagementsRef.current = topicEngagements;
  const activityLogRef = useRef(activityLog);
  activityLogRef.current = activityLog;

  useEffect(() => {
    saveQuizResults(quizResults);
  }, [quizResults]);

  useEffect(() => {
    saveTopicEngagements(topicEngagements);
  }, [topicEngagements]);

  useEffect(() => {
    saveActivityLog(activityLog);
  }, [activityLog]);

  // Keyboard shortcut: Ctrl+\ toggles sidebar collapse
  useEffect(() => {
    const handleSidebarKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === '\\') {
        e.preventDefault();
        setIsSidebarCollapsed(prev => {
          const next = !prev;
          try {
            localStorage.setItem(SIDEBAR_COLLAPSED_KEY, String(next));
          } catch { }
          return next;
        });
      }
    };
    window.addEventListener('keydown', handleSidebarKey);
    return () => window.removeEventListener('keydown', handleSidebarKey);
  }, []);

  const handleToggleSidebarCollapse = () => {
    setIsSidebarCollapsed(prev => {
      const next = !prev;
      try {
        localStorage.setItem(SIDEBAR_COLLAPSED_KEY, String(next));
      } catch { }
      return next;
    });
  };

  const handleToggleMobileSidebar = () => {
    setIsMobileSidebarOpen(prev => !prev);
  };

  const handleCloseMobileSidebar = () => {
    setIsMobileSidebarOpen(false);
  };

  // Reset scroll to top on path navigation (unless navigating to a hash anchor)
  useEffect(() => {
    if (!location.hash) {
      window.scrollTo(0, 0);
    }
  }, [normalizedPath, location.hash]);

  // Lock background body scroll when mobile sidebar drawer is open
  useEffect(() => {
    if (isMobileSidebarOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isMobileSidebarOpen]);

  const handleToggleComplete = useCallback((topicId: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const found = findTopicById(topicId);
    if (!found || found.topic.status !== 'ready') return;

    const prevCompleted = completedTopicsRef.current;
    const wasCompleted = prevCompleted.includes(topicId);
    const nextCompleted = !wasCompleted;
    const nextCompletedList = wasCompleted
      ? prevCompleted.filter(id => id !== topicId)
      : [...prevCompleted, topicId];

    const res = applyTopicCompletionEvent(
      topicEngagementsRef.current,
      activityLogRef.current,
      topicId,
      nextCompleted
    );

    completedTopicsRef.current = nextCompletedList;
    topicEngagementsRef.current = res.engagements;
    activityLogRef.current = res.activityLog;

    setCompletedTopics(nextCompletedList);
    setTopicEngagements(res.engagements);
    setActivityLog(res.activityLog);
  }, []);

  const handleToggleInProgress = useCallback((topicId: string) => {
    const found = findTopicById(topicId);
    if (!found || found.topic.status !== 'ready') return;

    const prevEng = topicEngagementsRef.current;
    const isCurrentlyExplicit = Boolean(prevEng[topicId]?.explicitInProgress);
    const nextEng = applyInProgressToggle(prevEng, topicId, !isCurrentlyExplicit);
    topicEngagementsRef.current = nextEng;
    setTopicEngagements(nextEng);
  }, []);

  const handleRecordQuizProgress = useCallback((payload: QuizProgressPayload) => {
    const found = findTopicById(payload.topicId);
    if (!found || found.topic.status !== 'ready') return;

    const res = applyQuizProgressEvent(
      quizResultsRef.current,
      topicEngagementsRef.current,
      activityLogRef.current,
      payload
    );

    quizResultsRef.current = res.quizResults;
    topicEngagementsRef.current = res.engagements;
    activityLogRef.current = res.activityLog;

    setQuizResults(res.quizResults);
    setTopicEngagements(res.engagements);
    setActivityLog(res.activityLog);
  }, []);

  const handleRecordStudyEngagement = useCallback(
    (topicId: string, scrollPct: number, secondsDelta: number, logToHeatmap: boolean) => {
      const found = findTopicById(topicId);
      if (!found || found.topic.status !== 'ready') return;

      const res = applyMeaningfulStudyEvent(
        topicEngagementsRef.current,
        activityLogRef.current,
        topicId,
        scrollPct,
        secondsDelta,
        logToHeatmap
      );

      topicEngagementsRef.current = res.engagements;
      activityLogRef.current = res.activityLog;

      setTopicEngagements(res.engagements);
      setActivityLog(res.activityLog);
    },
    []
  );

  const handleSelectTopic = (topicId: string) => {
    const targetPath = getTopicPath(topicId);
    if (normalizePathname(location.pathname) !== targetPath) {
      navigate(targetPath);
    }
    setSearchQuery('');
    setIsMobileSidebarOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleGoHome = () => {
    if (normalizePathname(location.pathname) !== '/platform') {
      navigate('/platform');
    }
    setSearchQuery('');
    setIsMobileSidebarOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Search Results across syllabus topics & lesson content
  const allTopicItems = useMemo(() => getAllTopics(), []);

  const searchResults = useMemo(() => {
    if (!searchQuery.trim()) return [];
    const q = searchQuery.toLowerCase();
    return allTopicItems.filter(item => {
      const matchTitle = item.topic.title.toLowerCase().includes(q);
      const matchGroup = item.group.title.toLowerCase().includes(q);
      const matchSubject = item.subject.title.toLowerCase().includes(q);
      const matchSummary = item.topic.summary?.toLowerCase().includes(q);
      return matchTitle || matchGroup || matchSubject || matchSummary;
    });
  }, [searchQuery, allTopicItems]);

  // Breadcrumbs
  const breadcrumbItems = useMemo<BreadcrumbItem[]>(() => {
    if (isHomePath || isWorkspacePath) {
      return [{ label: 'Dashboard', type: 'home' }];
    }

    if (isNotFoundRoute) {
      return [
        { label: 'Dashboard', type: 'home' },
        { label: 'Page Not Found' }
      ];
    }

    const found = selectedTopicId ? findTopicById(selectedTopicId) : null;
    if (!found) {
      return [
        { label: 'Dashboard', type: 'home' },
        { label: 'Topic Not Found' }
      ];
    }

    return [
      { label: 'Dashboard', type: 'home' },
      { label: found.subject.title, type: 'subject', id: found.subject.id },
      { label: found.group.title },
      { label: found.topic.title, type: 'topic', id: found.topic.id }
    ];
  }, [isHomePath, isWorkspacePath, isNotFoundRoute, selectedTopicId]);

  // Current topic detail
  const currentTopicData = selectedTopicId ? findTopicById(selectedTopicId) : null;

  // Dynamically calculate ready topics across the entire syllabus
  const readyTopicsList = useMemo(() => {
    return getAllTopics().filter(item => item.topic.status === 'ready');
  }, []);

  // Previous & Next ready topic in syllabus order
  const { prevTopicItem, nextTopicItem } = useMemo(() => {
    if (!selectedTopicId) return { prevTopicItem: null, nextTopicItem: null };
    const idx = readyTopicsList.findIndex(item => item.topic.id === selectedTopicId);
    if (idx === -1) return { prevTopicItem: null, nextTopicItem: null };
    return {
      prevTopicItem: idx > 0 ? readyTopicsList[idx - 1] : null,
      nextTopicItem: idx < readyTopicsList.length - 1 ? readyTopicsList[idx + 1] : null
    };
  }, [selectedTopicId, readyTopicsList]);

  const completedReadyCount = useMemo(() => {
    const readyIds = new Set(readyTopicsList.map(item => item.topic.id));
    return completedTopics.filter(id => readyIds.has(id)).length;
  }, [completedTopics, readyTopicsList]);

  // Dynamic SEO metadata + JSON-LD structured data
  const seoProps = useMemo(() => {
    if (searchQuery.trim()) {
      return {
        title: `Search: ${searchQuery.trim()} | ${SITE_NAME}`,
        description: `Search results on ${SITE_NAME} for aptitude, DSA, System Design, and DevOps study notes.`,
        pathname: normalizedPath,
        robots: 'noindex, follow' as const,
        ogType: 'website' as const
      };
    }

    if (isNotFoundRoute) {
      return {
        title: `Page Not Found | ${SITE_NAME}`,
        description: `The requested study page could not be found on ${SITE_NAME}. Browse aptitude, DSA, System Design, and Docker guides.`,
        pathname: normalizedPath,
        robots: 'noindex, follow' as const,
        ogType: 'website' as const
      };
    }

    if (selectedTopicId && currentTopicData) {
      const topicSEO = getTopicSEO(selectedTopicId);
      const title = topicSEO?.title || `${currentTopicData.topic.title} | ${SITE_NAME}`;
      const description =
        topicSEO?.description ||
        currentTopicData.topic.summary ||
        `Study ${currentTopicData.topic.title} on ${SITE_NAME} for campus placement preparation.`;
      const canonical = getCanonicalUrl(normalizedPath);

      const breadcrumbSchema = {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: 'Home',
            item: `${SITE_URL}/`
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: currentTopicData.topic.title,
            item: canonical
          }
        ]
      };

      const articleSchema = {
        '@context': 'https://schema.org',
        '@type': 'Article',
        headline: currentTopicData.topic.title,
        description,
        url: canonical,
        mainEntityOfPage: canonical,
        publisher: {
          '@type': 'Organization',
          name: SITE_NAME,
          url: `${SITE_URL}/`
        }
      };

      return {
        title,
        description,
        pathname: normalizedPath,
        robots: 'index, follow' as const,
        ogType: 'article' as const,
        structuredData: [breadcrumbSchema, articleSchema]
      };
    }

    if (isWorkspacePath) {
      return {
        title: `Study Workspace & Syllabus Index | ${SITE_NAME}`,
        description: `Browse all live Aptitude, DSA, System Design, and Docker notes and track study progress on ${SITE_NAME}.`,
        pathname: '/platform',
        robots: 'index, follow' as const,
        ogType: 'website' as const
      };
    }

    return {
      title: 'ReadyForPlac | Placement Preparation, Aptitude, DSA & System Design',
      description:
        'Prepare for campus placements and tech interviews with interactive Quantitative Aptitude formulas, DSA guides, System Design (HLD) notes, and Docker tutorials on ReadyForPlac.',
      pathname: '/',
      robots: 'index, follow' as const,
      ogType: 'website' as const,
      structuredData: [
        {
          '@context': 'https://schema.org',
          '@type': 'Organization',
          name: SITE_NAME,
          url: `${SITE_URL}/`
        },
        {
          '@context': 'https://schema.org',
          '@type': 'WebSite',
          name: SITE_NAME,
          url: `${SITE_URL}/`
        }
      ]
    };
  }, [searchQuery, isNotFoundRoute, isWorkspacePath, selectedTopicId, currentTopicData, normalizedPath]);

  if (isHomePath) {
    return (
      <>
        <SEO {...seoProps} />
        <LandingPage completedTopics={completedTopics} />
      </>
    );
  }

  return (
    <MotionConfig reducedMotion="user">
      <WorkspaceProvider
        value={{
          completedTopics,
          bookmarkedTopics,
          recentTopicIds,
          quizResults,
          topicEngagements,
          activityLog,
          onToggleComplete: (topicId: string) => handleToggleComplete(topicId),
          onToggleInProgress: handleToggleInProgress,
          onToggleBookmark: handleToggleBookmark,
          onRecordQuizProgress: handleRecordQuizProgress,
          onRecordStudyEngagement: handleRecordStudyEngagement,
          currentTopicData,
          prevTopicItem,
          nextTopicItem,
          onGoWorkspace: handleGoHome
        }}
      >
        <div className="app-layout">
          <SEO {...seoProps} />
          <Header
            onGoHome={handleGoHome}
            completedCount={completedReadyCount}
            totalAvailable={readyTopicsList.length}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            onToggleMobileSidebar={handleToggleMobileSidebar}
            isMobileSidebarOpen={isMobileSidebarOpen}
            onToggleCollapse={handleToggleSidebarCollapse}
            isSidebarCollapsed={isSidebarCollapsed}
            theme={theme}
            onToggleTheme={handleToggleTheme}
            breadcrumbItems={breadcrumbItems}
            onBreadcrumbNavigate={(type, id) => {
              if (type === 'home') handleGoHome();
              else if (type === 'topic' && id) handleSelectTopic(id);
            }}
            onOpenAddNotesGuide={() => setIsAddNotesModalOpen(true)}
          />

          <div className={`app-body ${isSidebarCollapsed ? 'sidebar-is-collapsed' : ''}`}>
            <div className="app-sidebar-track">
              <Sidebar
                syllabus={syllabusData}
                selectedTopicId={selectedTopicId}
                onSelectTopic={handleSelectTopic}
                completedTopics={completedTopics}
                onToggleCompleteTopic={handleToggleComplete}
                onGoHome={handleGoHome}
                isCollapsed={isSidebarCollapsed}
                onToggleCollapse={handleToggleSidebarCollapse}
                isMobileOpen={isMobileSidebarOpen}
                onCloseMobile={handleCloseMobileSidebar}
                onOpenAddNotesGuide={() => setIsAddNotesModalOpen(true)}
              />
            </div>

            {/* Main Content Area */}
            <main className="app-content" role="main" ref={mainContentRef}>
              <div className="mobile-only" style={{ marginBottom: '0.85rem' }}>
                <Breadcrumbs
                  items={breadcrumbItems}
                  onNavigate={(type, id) => {
                    if (type === 'home') handleGoHome();
                    else if (type === 'topic' && id) handleSelectTopic(id);
                  }}
                />
              </div>

          {/* Search Results View */}
          {searchQuery.trim() ? (
            <div className="search-results-panel">
              <h3 style={{ fontSize: '1.4rem', color: 'var(--text-main)', marginBottom: '0.4rem', fontWeight: 800 }}>
                Search Results for "{searchQuery}"
              </h3>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
                Found {searchResults.length} {searchResults.length === 1 ? 'match' : 'matches'} in the syllabus.
              </p>

              {searchResults.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '3rem 2rem', backgroundColor: 'var(--bg-surface)', borderRadius: 'var(--radius-lg)', border: '1.5px dashed var(--border-control)' }}>
                  <p style={{ fontSize: '1.05rem', color: 'var(--text-secondary)', marginBottom: '1rem' }}>
                    No syllabus topics matched your query.
                  </p>
                  <button
                    type="button"
                    className="add-notes-btn"
                    onClick={() => setIsAddNotesModalOpen(true)}
                  >
                    Suggest Adding Notes for This Topic
                  </button>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                  {searchResults.map(({ topic, group, subject }) => {
                    const isReady = topic.status === 'ready';
                    if (isReady) {
                      return (
                        <Link
                          key={topic.id}
                          to={getTopicPath(topic.id)}
                          className="search-result-item"
                          onClick={() => {
                            setSearchQuery('');
                            setIsMobileSidebarOpen(false);
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                          }}
                          style={{ textDecoration: 'none' }}
                        >
                          <div className="search-result-info">
                            <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)', marginBottom: '0.25rem', fontWeight: 600 }}>
                              {subject.section} Section &bull; {subject.title} &bull; {group.title}
                            </div>
                            <h4 style={{ fontSize: '1.05rem', color: 'var(--primary-action)', fontWeight: 700 }}>
                              {topic.title}
                            </h4>
                          </div>

                          <div className="search-result-actions">
                            <ArrowRight size={16} color="var(--primary-action)" />
                          </div>
                        </Link>
                      );
                    }
                    return (
                      <div
                        key={topic.id}
                        className="search-result-item"
                        aria-disabled="true"
                        style={{
                          cursor: 'not-allowed',
                          opacity: 0.5
                        }}
                      >
                        <div className="search-result-info">
                          <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)', marginBottom: '0.25rem', fontWeight: 600 }}>
                            {subject.section} Section &bull; {subject.title} &bull; {group.title}
                          </div>
                          <h4 style={{ fontSize: '1.05rem', color: 'var(--primary-action)', fontWeight: 700 }}>
                            {topic.title}
                          </h4>
                        </div>

                        <div className="search-result-actions">
                          <ArrowRight size={16} color="var(--primary-action)" />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          ) : isNotFoundRoute ? (
            <div style={{ padding: '3.5rem 2rem', textAlign: 'center', background: 'var(--bg-surface)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-subtle)' }}>
              <h1 style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--text-main)', marginBottom: '0.75rem' }}>
                404 — Page Not Found
              </h1>
              <p style={{ fontSize: '1rem', color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
                The URL <code>{normalizedPath}</code> does not match any published study module on ReadyForPlac.
              </p>
              <Link to="/" className="add-notes-btn" style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
                Return to Homepage
              </Link>
            </div>
          ) : !selectedTopicId ? (
            /* Home / Clean Dashboard & Student Index View */
            <Dashboard
              syllabus={syllabusData}
              onSelectTopic={handleSelectTopic}
              onOpenAddNotesGuide={() => setIsAddNotesModalOpen(true)}
              completedTopics={completedTopics}
              onToggleCompleteTopic={handleToggleComplete}
            />
          ) : (
            <motion.div
              key={selectedTopicId}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.26, ease: EDITORIAL_EASE }}
            >
              <Suspense
                fallback={
                  <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                    Loading study module...
                  </div>
                }
              >
                {currentTopicData && (currentTopicData.subject.section === 'DSA' || currentTopicData.topic.id.startsWith('dsa-')) && currentTopicData.topic.status === 'ready' ? (
                  /* Dedicated Dynamic DSA Learning Page */
                  <DSANotesPage
                    topicId={currentTopicData.topic.id}
                    isCompleted={completedTopics.includes(currentTopicData.topic.id)}
                    onToggleComplete={() => handleToggleComplete(currentTopicData.topic.id)}
                    onGoHome={handleGoHome}
                  />
                ) : currentTopicData && (currentTopicData.subject.section === 'System Design' || currentTopicData.topic.id.startsWith('hld-')) && currentTopicData.topic.status === 'ready' ? (
                  /* Dedicated Dynamic System Design Learning Page */
                  <SystemDesignNotesPage
                    topicId={currentTopicData.topic.id}
                    isCompleted={completedTopics.includes(currentTopicData.topic.id)}
                    onToggleComplete={() => handleToggleComplete(currentTopicData.topic.id)}
                    onGoHome={handleGoHome}
                  />
                ) : currentTopicData && (currentTopicData.subject.section === 'DevOps' || currentTopicData.topic.id.startsWith('devops-')) && currentTopicData.topic.status === 'ready' ? (
                  /* Dedicated Dynamic DevOps Learning Page */
                  <DevOpsNotesPage
                    topicId={currentTopicData.topic.id}
                    isCompleted={completedTopics.includes(currentTopicData.topic.id)}
                    onToggleComplete={() => handleToggleComplete(currentTopicData.topic.id)}
                    onGoHome={handleGoHome}
                  />
                ) : currentTopicData && (currentTopicData.subject.section === 'SQL' || currentTopicData.topic.id.startsWith('sql-')) && currentTopicData.topic.status === 'ready' ? (
                  /* Dedicated Dynamic SQL Learning Page */
                  <SQLNotesPage
                    topicId={currentTopicData.topic.id}
                    isCompleted={completedTopics.includes(currentTopicData.topic.id)}
                    onToggleComplete={() => handleToggleComplete(currentTopicData.topic.id)}
                    onGoHome={handleGoHome}
                  />
                ) : currentTopicData && currentTopicData.topic.status === 'ready' ? (
                  /* Responsive Learning Experience: Main Content + Responsive Context Rail */
                  <div className="topic-view-container">
                    <div className="topic-main-content-column">
                      {currentTopicData.topic.id === 'percentages' ? (
                        <PercentageView
                          isCompleted={completedTopics.includes('percentages')}
                          onToggleComplete={() => handleToggleComplete('percentages')}
                        />
                      ) : currentTopicData.topic.id === 'speed-time-and-distance' ? (
                        <TSDView
                          isCompleted={completedTopics.includes('speed-time-and-distance')}
                          onToggleComplete={() => handleToggleComplete('speed-time-and-distance')}
                        />
                      ) : currentTopicData.topic.id === 'number-system-lcm-hcf' ? (
                        <NumberSystemView
                          isCompleted={completedTopics.includes('number-system-lcm-hcf')}
                          onToggleComplete={() => handleToggleComplete('number-system-lcm-hcf')}
                        />
                      ) : currentTopicData.topic.id === 'work-and-time' ? (
                        <TimeWorkView
                          isCompleted={completedTopics.includes('work-and-time')}
                          onToggleComplete={() => handleToggleComplete('work-and-time')}
                        />
                      ) : (currentTopicData.topic.id === 'ratios-proportion' || currentTopicData.topic.id === 'allegations-and-mixtures') ? (
                        <RatioView
                          isCompleted={completedTopics.includes(currentTopicData.topic.id)}
                          onToggleComplete={() => handleToggleComplete(currentTopicData.topic.id)}
                        />
                      ) : currentTopicData.topic.id === 'profit-and-loss' ? (
                        <ProfitLossView
                          isCompleted={completedTopics.includes('profit-and-loss')}
                          onToggleComplete={() => handleToggleComplete('profit-and-loss')}
                        />
                      ) : (
                        <EmptyTopicView
                          topic={currentTopicData.topic}
                          group={currentTopicData.group}
                          subject={currentTopicData.subject}
                          onOpenAddNotesGuide={() => setIsAddNotesModalOpen(true)}
                        />
                      )}
                    </div>
                  </div>
                ) : currentTopicData ? (
                  /* Empty State for topics without notes */
                  <EmptyTopicView
                    topic={currentTopicData.topic}
                    group={currentTopicData.group}
                    subject={currentTopicData.subject}
                    onOpenAddNotesGuide={() => setIsAddNotesModalOpen(true)}
                  />
                ) : (
                  <div style={{ padding: '3rem', textAlign: 'center', background: 'var(--bg-surface)', borderRadius: 'var(--radius-lg)' }}>
                    <p style={{ fontSize: '1.1rem', color: 'var(--text-main)', marginBottom: '1rem' }}>Topic not found.</p>
                    <button type="button" className="add-notes-btn" onClick={handleGoHome}>
                      Return to Dashboard
                    </button>
                  </div>
                )}
              </Suspense>

              {!searchQuery.trim() && selectedTopicId && currentTopicData && (
                <TopicNavigationFooter
                  prevItem={prevTopicItem}
                  nextItem={nextTopicItem}
                  onSelectTopic={handleSelectTopic}
                />
              )}
            </motion.div>
          )}
        </main>
      </div>

      {/* Add Notes Modal */}
      <AddNotesModal
        isOpen={isAddNotesModalOpen}
        onClose={() => setIsAddNotesModalOpen(false)}
      />
    </div>
    </WorkspaceProvider>
    </MotionConfig>
  );
};
