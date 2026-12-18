import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import {
  Activity,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  Compass,
  Plus,
  Target
} from 'lucide-react';
import { SubjectArea } from '../types/syllabus';
import { useWorkspace } from '../context/WorkspaceContext';
import {
  DomainId,
  computeDashboardAnalytics,
  computeNextFocusRecommendations
} from '../utils/dashboardCalculations';
import { SkillProfileRadar } from './dashboard/SkillProfileRadar';
import { LearningMapExplorer } from './dashboard/LearningMapExplorer';
import { LearningActivityHeatmap } from './dashboard/LearningActivityHeatmap';
import { DomainBreakdownSection } from './dashboard/DomainBreakdownSection';
import { NextFocusSection } from './dashboard/NextFocusSection';
import { EDITORIAL_EASE } from './landing/motion';

interface DashboardProps {
  syllabus: SubjectArea[];
  onSelectTopic: (topicId: string) => void;
  onOpenAddNotesGuide: () => void;
  completedTopics: string[];
  onToggleCompleteTopic?: (topicId: string, e?: React.MouseEvent) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({
  syllabus,
  onOpenAddNotesGuide,
  completedTopics,
  onToggleCompleteTopic
}) => {
  const workspace = useWorkspace();
  const prefersReducedMotion = useReducedMotion();

  const bookmarkedTopics = workspace?.bookmarkedTopics || [];
  const recentTopicIds = workspace?.recentTopicIds || [];
  const quizResults = workspace?.quizResults || {};
  const topicEngagements = workspace?.topicEngagements || {};
  const activityLog = workspace?.activityLog || {};

  const { domains, allTopicItems, topicItemById, overall } = useMemo(
    () =>
      computeDashboardAnalytics({
        syllabus,
        completedTopics,
        bookmarkedTopics,
        recentTopicIds,
        quizResults,
        engagements: topicEngagements,
        activityLog
      }),
    [
      syllabus,
      completedTopics,
      bookmarkedTopics,
      recentTopicIds,
      quizResults,
      topicEngagements,
      activityLog
    ]
  );

  const recommendations = useMemo(
    () =>
      computeNextFocusRecommendations({
        allTopicItems,
        domains,
        recentTopicIds
      }),
    [allTopicItems, domains, recentTopicIds]
  );

  // Default selected domain: last studied domain if any, otherwise DSA or Foundation
  const initialDomainId: DomainId = useMemo(() => {
    if (overall.lastStudiedTopic) return overall.lastStudiedTopic.domainId;
    return 'domain-foundation';
  }, [overall.lastStudiedTopic]);

  const [activeDomainId, setActiveDomainId] = useState<DomainId>(initialDomainId);
  const [breakdownDomainId, setBreakdownDomainId] = useState<DomainId>('domain-dsa');

  const handleToggleComplete = (topicId: string) => {
    if (onToggleCompleteTopic) {
      onToggleCompleteTopic(topicId);
    } else if (workspace?.onToggleComplete) {
      workspace.onToggleComplete(topicId);
    }
  };

  const handleToggleInProgress = (topicId: string) => {
    workspace?.onToggleInProgress(topicId);
  };

  const handleToggleBookmark = (topicId: string) => {
    workspace?.onToggleBookmark(topicId);
  };

  const handleExploreDomainInMap = (domainId: DomainId) => {
    setActiveDomainId(domainId);
    setBreakdownDomainId(domainId);
    const el = document.getElementById('learning-map-section');
    if (el) {
      el.scrollIntoView({
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
        block: 'start'
      });
    }
  };

  const primaryContinuePath =
    overall.lastStudiedTopic?.path ||
    recommendations[0]?.path ||
    '/aptitude/percentages';

  const primaryContinueLabel = overall.lastStudiedTopic
    ? `Resume: ${overall.lastStudiedTopic.topic.title}`
    : recommendations[0]
    ? `Start: ${recommendations[0].title}`
    : 'Start Learning';

  const currentActivityText = overall.hasMeaningfulActivityToday
    ? overall.todayQuestionsAnswered > 0
      ? `${overall.todayQuestionsAnswered} quiz answers today`
      : `${overall.todayActiveCount} milestone${overall.todayActiveCount === 1 ? '' : 's'} today`
    : overall.inProgressCount > 0
    ? `${overall.inProgressCount} topic${overall.inProgressCount === 1 ? '' : 's'} in progress`
    : 'No active session today';

  return (
    <motion.div
      className="pf-dashboard sd-dashboard"
      initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: EDITORIAL_EASE }}
    >
      {/* SECTION A — Learning Overview */}
      <section className="sd-overview-section" aria-label="Learning overview">
        <div className="pf-dash-welcome">
          <div>
            <span className="pf-section-eyebrow">Student Progress &amp; Analytics Workspace</span>
            <h1 className="pf-dash-title">Welcome back.</h1>
            <p className="pf-dash-sub">
              {overall.completedAvailableCount > 0
                ? `${overall.completedAvailableCount} of ${overall.availableTopics} live modules completed (${overall.overallLiveCoveragePct}%).${
                    overall.hasAnyQuizResults && overall.overallPracticeAvgPct !== null
                      ? ` Mean practice score: ${overall.overallPracticeAvgPct}%.`
                      : ' Complete built-in practice quizzes to unlock mastery scoring.'
                  }`
                : `Track syllabus coverage, assessment performance, and study activity across ${overall.availableTopics} live placement modules.`}
            </p>
          </div>

          <div className="sd-overview-actions">
            <Link to={primaryContinuePath} className="pf-btn-primary">
              <span className="sd-cta-truncate">{primaryContinueLabel}</span>
              <ArrowRight size={14} />
            </Link>
            <button type="button" className="pf-btn-secondary" onClick={onOpenAddNotesGuide}>
              <Plus size={14} />
              <span>Add Notes Guide</span>
            </button>
          </div>
        </div>

        {/* 5 Compact Grounded Overview Blocks */}
        <div className="sd-overview-strip" role="region" aria-label="Key progress summary">
          <div className="sd-overview-cell">
            <div className="sd-oc-head">
              <span>Overall Coverage</span>
              <Target size={13} aria-hidden="true" />
            </div>
            <div className="sd-oc-value">
              {overall.overallLiveCoveragePct}%
              <span className="sd-oc-sub-inline">live</span>
            </div>
            <div className="sd-oc-meta">
              {overall.completedAvailableCount}/{overall.availableTopics} live ·{' '}
              {overall.overallTotalCoveragePct}% of {overall.totalTopics} total
            </div>
          </div>

          <div className="sd-overview-cell">
            <div className="sd-oc-head">
              <span>Topics Completed</span>
              <CheckCircle2 size={13} aria-hidden="true" />
            </div>
            <div className="sd-oc-value">{overall.completedAvailableCount}</div>
            <div className="sd-oc-meta">
              {overall.hasAnyQuizResults
                ? `${overall.masteredCount} quiz-mastered (≥75%)`
                : '0 quiz-verified yet'}
            </div>
          </div>

          <div className="sd-overview-cell">
            <div className="sd-oc-head">
              <span>Topics Remaining</span>
              <BookOpen size={13} aria-hidden="true" />
            </div>
            <div className="sd-oc-value">{overall.remainingAvailableCount}</div>
            <div className="sd-oc-meta">
              +{overall.unavailableTopics} coming soon
            </div>
          </div>

          <div className="sd-overview-cell">
            <div className="sd-oc-head">
              <span>Current Activity</span>
              <Activity size={13} aria-hidden="true" />
            </div>
            <div className="sd-oc-value sm">{currentActivityText}</div>
            <div className="sd-oc-meta">
              {overall.inProgressCount} in progress · {overall.totalQuizzesAttempted} quizzes taken
            </div>
          </div>

          <div className="sd-overview-cell">
            <div className="sd-oc-head">
              <span>Last Studied Topic</span>
              <Clock size={13} aria-hidden="true" />
            </div>
            {overall.lastStudiedTopic && overall.lastStudiedTopic.path ? (
              <>
                <Link to={overall.lastStudiedTopic.path} className="sd-oc-link">
                  {overall.lastStudiedTopic.topic.title}
                </Link>
                <div className="sd-oc-meta">{overall.lastStudiedTopic.subject.title}</div>
              </>
            ) : (
              <>
                <div className="sd-oc-value sm muted">None recorded yet</div>
                <div className="sd-oc-meta">
                  <button
                    type="button"
                    onClick={() => handleExploreDomainInMap('domain-foundation')}
                    className="sd-inline-link-btn"
                  >
                    Pick a live topic below
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </section>

      {/* SECTION B — My Skill Profile (Hero Visualization) */}
      <SkillProfileRadar
        domains={domains}
        selectedDomainId={activeDomainId}
        onSelectDomain={setActiveDomainId}
        onExploreDomainInMap={handleExploreDomainInMap}
        hasAnyQuizResults={overall.hasAnyQuizResults}
      />

      {/* SECTION 6 — Personalized Next Steps (High-Signal Action Row right under Profile or below?) */}
      {/* Wait: Follow prompt order cleanly: Overview -> Skill Profile -> Learning Map & Topic Grid -> Learning Activity -> Learning Breakdown -> Your Next Focus */}

      {/* SECTION 2 & 3 — Interactive Learning Map & Topic Completion Grid */}
      <LearningMapExplorer
        domains={domains}
        activeDomainId={activeDomainId}
        onSelectDomain={setActiveDomainId}
        onToggleComplete={handleToggleComplete}
        onToggleInProgress={handleToggleInProgress}
        onToggleBookmark={handleToggleBookmark}
        onOpenAddNotesGuide={onOpenAddNotesGuide}
      />

      {/* SECTION 4 — Learning Activity Heatmap */}
      <LearningActivityHeatmap
        activityLog={activityLog}
        completedTopics={completedTopics}
        engagements={topicEngagements}
        topicItemById={topicItemById}
      />

      {/* SECTION 5 — Learning Breakdown Explorer */}
      <DomainBreakdownSection
        domains={domains}
        selectedDomainId={breakdownDomainId}
        onSelectDomain={setBreakdownDomainId}
      />

      {/* SECTION 6 — Personalized Next Steps ("Your Next Focus") */}
      <NextFocusSection recommendations={recommendations} />

      {/* Subtle Platform Footer Navigation */}
      <div className="sd-dash-footer">
        <Link to="/" className="pf-btn-secondary">
          <Compass size={14} />
          <span>Platform Overview</span>
        </Link>
        <span className="sd-dash-footer-note">
          All progress, quiz scores, and activity logs persist locally in your browser without
          simulated metrics.
        </span>
      </div>
    </motion.div>
  );
};
