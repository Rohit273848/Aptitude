import { SubjectArea, Topic, TopicGroup } from '../types/syllabus';
import { getTopicPath } from '../data/seoRoutes';
import { getTopicDetailedMeta } from '../data/landingCurriculumMeta';
import {
  ActivityLogMap,
  QuizAttemptRecord,
  QuizResultsMap,
  TOPICS_WITH_LIVE_QUIZ,
  TopicEngagementMap,
  TopicEngagementRecord,
  getLocalDateKey
} from '../services/learningAnalytics';

export type DomainId =
  | 'domain-foundation'
  | 'domain-advance'
  | 'domain-dsa'
  | 'domain-system-design'
  | 'domain-devops'
  | 'domain-sql';

export type TopicLearningState =
  | 'mastered'
  | 'completed'
  | 'in_progress'
  | 'available'
  | 'unavailable';

export interface DomainConfig {
  id: DomainId;
  label: string;
  shortLabel: string;
  sections: SubjectArea['section'][];
  description: string;
}

export const DOMAIN_CONFIGS: DomainConfig[] = [
  {
    id: 'domain-foundation',
    label: 'Foundation / Aptitude',
    shortLabel: 'Foundation',
    sections: ['Foundation'],
    description: 'Numerical Ability, Reasoning Ability, and Verbal Ability core screening modules.'
  },
  {
    id: 'domain-advance',
    label: 'Advanced Aptitude',
    shortLabel: 'Adv. Aptitude',
    sections: ['Advance'],
    description: 'Multi-step Advanced Quantitative & Advanced Reasoning problem solving.'
  },
  {
    id: 'domain-dsa',
    label: 'Data Structures & Algorithms',
    shortLabel: 'DSA',
    sections: ['DSA'],
    description: 'Linear structures, Binary Trees, BST, Greedy Algorithms, Graphs, and DP.'
  },
  {
    id: 'domain-system-design',
    label: 'System Design',
    shortLabel: 'System Design',
    sections: ['System Design'],
    description: 'Architecture fundamentals, distributed systems, and 8 scale case studies.'
  },
  {
    id: 'domain-devops',
    label: 'DevOps & Containers',
    shortLabel: 'DevOps',
    sections: ['DevOps'],
    description: 'Docker runtime architecture, CLI workflows, networking, Compose, and volumes.'
  },
  {
    id: 'domain-sql',
    label: 'SQL & Databases',
    shortLabel: 'SQL & DB',
    sections: ['SQL'],
    description: 'Querying, joins, window functions, CTEs, optimization, and relational design.'
  }
];

export const MASTERY_ACCURACY_THRESHOLD = 75;

export interface TopicAnalyticsItem {
  topic: Topic;
  group: TopicGroup;
  subject: SubjectArea;
  domainId: DomainId;
  domainLabel: string;
  state: TopicLearningState;
  isAvailable: boolean;
  isCompleted: boolean;
  isMastered: boolean;
  isInProgress: boolean;
  isBookmarked: boolean;
  hasLiveQuiz: boolean;
  path: string | null;
  quizRecord: QuizAttemptRecord | null;
  engagement: TopicEngagementRecord | null;
  meta: ReturnType<typeof getTopicDetailedMeta>;
}

export interface GroupAnalyticsMetrics {
  group: TopicGroup;
  topics: TopicAnalyticsItem[];
  totalTopics: number;
  availableTopics: number;
  unavailableTopics: number;
  completedTopics: number;
  inProgressTopics: number;
  remainingAvailableTopics: number;
  masteredTopics: number;
}

export interface SubjectAnalyticsMetrics {
  subject: SubjectArea;
  domainId: DomainId;
  groups: GroupAnalyticsMetrics[];
  topics: TopicAnalyticsItem[];
  totalTopics: number;
  availableTopics: number;
  unavailableTopics: number;
  completedTopics: number;
  inProgressTopics: number;
  remainingAvailableTopics: number;
  masteredTopics: number;
  liveCoveragePct: number;
  totalSyllabusCoveragePct: number;
  hasAssessmentEvidence: boolean;
  practicePerformancePct: number | null;
}

export interface DomainAnalyticsMetrics {
  id: DomainId;
  label: string;
  shortLabel: string;
  description: string;
  sections: SubjectArea['section'][];
  subjects: SubjectAnalyticsMetrics[];
  topics: TopicAnalyticsItem[];
  totalTopics: number;
  availableTopics: number;
  unavailableTopics: number;
  completedTopics: number;
  inProgressTopics: number;
  remainingAvailableTopics: number;
  masteredTopics: number;
  /** Percentage of available ('ready') modules completed */
  liveCoveragePct: number;
  /** Percentage of total scoped modules (ready + coming soon) completed */
  totalSyllabusCoveragePct: number;
  /** True only when at least one assessment/quiz attempt exists in this domain */
  hasAssessmentEvidence: boolean;
  /** Number of quiz-capable topics in this domain */
  quizCapableCount: number;
  /** Number of topics with real recorded quiz attempts */
  quizzesAttemptedCount: number;
  /** Mean best accuracy % across attempted quizzes in this domain, or null if none */
  practicePerformancePct: number | null;
  /** Percentage of available topics demonstrated as mastered (Completed + >=75% quiz), or null if no assessment evidence */
  masteryPct: number | null;
}

export interface OverallDashboardMetrics {
  totalTopics: number;
  availableTopics: number;
  unavailableTopics: number;
  completedAvailableCount: number;
  inProgressCount: number;
  remainingAvailableCount: number;
  masteredCount: number;
  overallLiveCoveragePct: number;
  overallTotalCoveragePct: number;
  hasAnyQuizResults: boolean;
  overallPracticeAvgPct: number | null;
  totalQuizzesAttempted: number;
  totalQuizCapableTopics: number;
  totalQuestionsAnswered: number;
  lastStudiedTopic: TopicAnalyticsItem | null;
  todayActiveCount: number;
  todayQuestionsAnswered: number;
  todayCompletedCount: number;
  hasMeaningfulActivityToday: boolean;
  strongestDomainByCoverage: DomainAnalyticsMetrics | null;
  strongestDomainByPerformance: DomainAnalyticsMetrics | null;
  weakestDomainByPerformance: DomainAnalyticsMetrics | null;
}

export interface HeatmapDayCell {
  date: string;
  label: string;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
  topicsCompleted: string[];
  quizzesPracticed: string[];
  questionsAnswered: number;
  studySessions: string[];
  isToday: boolean;
  isFuturePadding: boolean;
}

export interface ActivityHeatmapSummary {
  days: HeatmapDayCell[];
  weeks: HeatmapDayCell[][];
  activeDaysCount: number;
  currentStreakDays: number;
  longestStreakDays: number;
  totalCompletedInRange: number;
  totalQuestionsInRange: number;
  totalSessionsInRange: number;
  hasAnyLoggedActivity: boolean;
  legacyCompletedWithoutDatesCount: number;
}

export interface NextFocusRecommendation {
  id: string;
  priority: 'revision' | 'continue' | 'verify' | 'next' | 'bookmark';
  badgeLabel: string;
  title: string;
  domainLabel: string;
  subjectTitle: string;
  reason: string;
  ctaLabel: string;
  path: string;
  topicId: string;
}

function getDomainConfigForSection(section: SubjectArea['section']): DomainConfig {
  return (
    DOMAIN_CONFIGS.find(d => d.sections.includes(section)) || DOMAIN_CONFIGS[0]
  );
}

export function resolveTopicState(
  topic: Topic,
  completedSet: Set<string>,
  quizResults: QuizResultsMap,
  engagements: TopicEngagementMap
): TopicLearningState {
  // Unavailable / coming soon topics are NEVER counted as completed or accessible
  if (topic.status !== 'ready') {
    return 'unavailable';
  }

  const quiz = quizResults[topic.id];
  const engagement = engagements[topic.id];
  const isCompleted = completedSet.has(topic.id);

  if (isCompleted && quiz && quiz.answeredCount > 0 && quiz.bestAccuracyPct >= MASTERY_ACCURACY_THRESHOLD) {
    return 'mastered';
  }

  if (isCompleted) {
    return 'completed';
  }

  const hasQuizProgress = Boolean(quiz && quiz.answeredCount > 0);
  const hasMeaningfulReadProgress = Boolean(
    engagement &&
      (engagement.explicitInProgress ||
        ((engagement.maxScrollPct ?? 0) >= 35 && (engagement.engagedSeconds ?? 0) >= 15))
  );

  if (hasQuizProgress || hasMeaningfulReadProgress) {
    return 'in_progress';
  }

  return 'available';
}

export function computeDashboardAnalytics(params: {
  syllabus: SubjectArea[];
  completedTopics: string[];
  bookmarkedTopics: string[];
  recentTopicIds: string[];
  quizResults: QuizResultsMap;
  engagements: TopicEngagementMap;
  activityLog: ActivityLogMap;
}): {
  domains: DomainAnalyticsMetrics[];
  allTopicItems: TopicAnalyticsItem[];
  topicItemById: Record<string, TopicAnalyticsItem>;
  overall: OverallDashboardMetrics;
} {
  const {
    syllabus,
    completedTopics,
    bookmarkedTopics,
    recentTopicIds,
    quizResults,
    engagements,
    activityLog
  } = params;

  const completedSet = new Set(completedTopics);
  const bookmarkedSet = new Set(bookmarkedTopics);
  const allTopicItems: TopicAnalyticsItem[] = [];
  const topicItemById: Record<string, TopicAnalyticsItem> = {};

  const subjectMetricsMap = new Map<string, SubjectAnalyticsMetrics>();

  for (const subject of syllabus) {
    const domainCfg = getDomainConfigForSection(subject.section);
    const groupMetricsList: GroupAnalyticsMetrics[] = [];
    const subjectTopics: TopicAnalyticsItem[] = [];

    for (const group of subject.groups) {
      const groupItems: TopicAnalyticsItem[] = [];

      for (const topic of group.topics) {
        const isAvailable = topic.status === 'ready';
        const state = resolveTopicState(topic, completedSet, quizResults, engagements);
        const item: TopicAnalyticsItem = {
          topic,
          group,
          subject,
          domainId: domainCfg.id,
          domainLabel: domainCfg.label,
          state,
          isAvailable,
          isCompleted: state === 'completed' || state === 'mastered',
          isMastered: state === 'mastered',
          isInProgress: state === 'in_progress',
          isBookmarked: bookmarkedSet.has(topic.id),
          hasLiveQuiz: isAvailable && TOPICS_WITH_LIVE_QUIZ.has(topic.id),
          path: isAvailable ? getTopicPath(topic.id) : null,
          quizRecord: isAvailable ? quizResults[topic.id] || null : null,
          engagement: isAvailable ? engagements[topic.id] || null : null,
          meta: getTopicDetailedMeta(topic)
        };

        groupItems.push(item);
        subjectTopics.push(item);
        allTopicItems.push(item);
        topicItemById[topic.id] = item;
      }

      const gAvailable = groupItems.filter(i => i.isAvailable).length;
      const gCompleted = groupItems.filter(i => i.isCompleted).length;
      const gInProgress = groupItems.filter(i => i.isInProgress).length;
      const gMastered = groupItems.filter(i => i.isMastered).length;

      groupMetricsList.push({
        group,
        topics: groupItems,
        totalTopics: groupItems.length,
        availableTopics: gAvailable,
        unavailableTopics: groupItems.length - gAvailable,
        completedTopics: gCompleted,
        inProgressTopics: gInProgress,
        remainingAvailableTopics: Math.max(0, gAvailable - gCompleted),
        masteredTopics: gMastered
      });
    }

    const sTotal = subjectTopics.length;
    const sAvailable = subjectTopics.filter(i => i.isAvailable).length;
    const sUnavailable = sTotal - sAvailable;
    const sCompleted = subjectTopics.filter(i => i.isCompleted).length;
    const sInProgress = subjectTopics.filter(i => i.isInProgress).length;
    const sMastered = subjectTopics.filter(i => i.isMastered).length;

    const attemptedQuizzes = subjectTopics
      .map(i => i.quizRecord)
      .filter((q): q is QuizAttemptRecord => Boolean(q && q.answeredCount > 0));

    const practicePerformancePct =
      attemptedQuizzes.length > 0
        ? Math.round(
            attemptedQuizzes.reduce((acc, q) => acc + q.bestAccuracyPct, 0) /
              attemptedQuizzes.length
          )
        : null;

    subjectMetricsMap.set(subject.id, {
      subject,
      domainId: domainCfg.id,
      groups: groupMetricsList,
      topics: subjectTopics,
      totalTopics: sTotal,
      availableTopics: sAvailable,
      unavailableTopics: sUnavailable,
      completedTopics: sCompleted,
      inProgressTopics: sInProgress,
      remainingAvailableTopics: Math.max(0, sAvailable - sCompleted),
      masteredTopics: sMastered,
      liveCoveragePct: sAvailable > 0 ? Math.round((sCompleted / sAvailable) * 100) : 0,
      totalSyllabusCoveragePct: sTotal > 0 ? Math.round((sCompleted / sTotal) * 100) : 0,
      hasAssessmentEvidence: attemptedQuizzes.length > 0,
      practicePerformancePct
    });
  }

  const domains: DomainAnalyticsMetrics[] = DOMAIN_CONFIGS.map(cfg => {
    const domainSubjects = syllabus
      .filter(s => cfg.sections.includes(s.section))
      .map(s => subjectMetricsMap.get(s.id)!)
      .filter(Boolean);

    const domainTopics = domainSubjects.flatMap(s => s.topics);
    const totalTopics = domainTopics.length;
    const availableTopics = domainTopics.filter(t => t.isAvailable).length;
    const unavailableTopics = totalTopics - availableTopics;
    const completed = domainTopics.filter(t => t.isCompleted).length;
    const inProgress = domainTopics.filter(t => t.isInProgress).length;
    const mastered = domainTopics.filter(t => t.isMastered).length;

    const quizCapableCount = domainTopics.filter(t => t.hasLiveQuiz).length;
    const attemptedQuizzes = domainTopics
      .map(t => t.quizRecord)
      .filter((q): q is QuizAttemptRecord => Boolean(q && q.answeredCount > 0));

    const hasAssessmentEvidence = attemptedQuizzes.length > 0;
    const practicePerformancePct = hasAssessmentEvidence
      ? Math.round(
          attemptedQuizzes.reduce((sum, q) => sum + q.bestAccuracyPct, 0) /
            attemptedQuizzes.length
        )
      : null;

    // Mastery % requires real evidence: only compute if assessment evidence exists in this domain
    const masteryPct =
      hasAssessmentEvidence && availableTopics > 0
        ? Math.round((mastered / availableTopics) * 100)
        : null;

    return {
      id: cfg.id,
      label: cfg.label,
      shortLabel: cfg.shortLabel,
      description: cfg.description,
      sections: cfg.sections,
      subjects: domainSubjects,
      topics: domainTopics,
      totalTopics,
      availableTopics,
      unavailableTopics,
      completedTopics: completed,
      inProgressTopics: inProgress,
      remainingAvailableTopics: Math.max(0, availableTopics - completed),
      masteredTopics: mastered,
      liveCoveragePct: availableTopics > 0 ? Math.round((completed / availableTopics) * 100) : 0,
      totalSyllabusCoveragePct: totalTopics > 0 ? Math.round((completed / totalTopics) * 100) : 0,
      hasAssessmentEvidence,
      quizCapableCount,
      quizzesAttemptedCount: attemptedQuizzes.length,
      practicePerformancePct,
      masteryPct
    };
  });

  const availableTopicsList = allTopicItems.filter(i => i.isAvailable);
  const completedAvailableCount = availableTopicsList.filter(i => i.isCompleted).length;
  const inProgressCount = availableTopicsList.filter(i => i.isInProgress).length;
  const masteredCount = availableTopicsList.filter(i => i.isMastered).length;
  const totalTopics = allTopicItems.length;
  const availableTopics = availableTopicsList.length;

  const allAttemptedQuizzes = availableTopicsList
    .map(i => i.quizRecord)
    .filter((q): q is QuizAttemptRecord => Boolean(q && q.answeredCount > 0));

  const hasAnyQuizResults = allAttemptedQuizzes.length > 0;
  const overallPracticeAvgPct = hasAnyQuizResults
    ? Math.round(
        allAttemptedQuizzes.reduce((acc, q) => acc + q.bestAccuracyPct, 0) /
          allAttemptedQuizzes.length
      )
    : null;

  const totalQuestionsAnswered = Object.values(activityLog).reduce(
    (sum, day) => sum + (day.questionsAnswered || 0),
    0
  );

  // Real last studied topic from recentTopicIds (only ready topics)
  let lastStudiedTopic: TopicAnalyticsItem | null = null;
  for (const id of recentTopicIds) {
    const found = topicItemById[id];
    if (found && found.isAvailable) {
      lastStudiedTopic = found;
      break;
    }
  }

  const todayKey = getLocalDateKey();
  const todayLog = activityLog[todayKey];
  const todayCompletedCount = todayLog ? todayLog.topicsCompleted.length : 0;
  const todayQuestionsAnswered = todayLog ? todayLog.questionsAnswered : 0;
  const todaySessionsCount = todayLog ? todayLog.studySessions.length : 0;
  const todayActiveCount =
    todayCompletedCount +
    todaySessionsCount +
    (todayLog ? todayLog.quizzesPracticed.length : 0);

  const domainsWithCoverage = domains.filter(d => d.completedTopics > 0);
  const strongestDomainByCoverage =
    domainsWithCoverage.length > 0
      ? [...domainsWithCoverage].sort((a, b) => b.liveCoveragePct - a.liveCoveragePct)[0]
      : null;

  const domainsWithPerf = domains.filter(d => d.practicePerformancePct !== null);
  const strongestDomainByPerformance =
    domainsWithPerf.length > 0
      ? [...domainsWithPerf].sort(
          (a, b) => (b.practicePerformancePct ?? 0) - (a.practicePerformancePct ?? 0)
        )[0]
      : null;
  const weakestDomainByPerformance =
    domainsWithPerf.length > 0
      ? [...domainsWithPerf].sort(
          (a, b) => (a.practicePerformancePct ?? 0) - (b.practicePerformancePct ?? 0)
        )[0]
      : null;

  return {
    domains,
    allTopicItems,
    topicItemById,
    overall: {
      totalTopics,
      availableTopics,
      unavailableTopics: totalTopics - availableTopics,
      completedAvailableCount,
      inProgressCount,
      remainingAvailableCount: Math.max(0, availableTopics - completedAvailableCount),
      masteredCount,
      overallLiveCoveragePct:
        availableTopics > 0 ? Math.round((completedAvailableCount / availableTopics) * 100) : 0,
      overallTotalCoveragePct:
        totalTopics > 0 ? Math.round((completedAvailableCount / totalTopics) * 100) : 0,
      hasAnyQuizResults,
      overallPracticeAvgPct,
      totalQuizzesAttempted: allAttemptedQuizzes.length,
      totalQuizCapableTopics: availableTopicsList.filter(i => i.hasLiveQuiz).length,
      totalQuestionsAnswered,
      lastStudiedTopic,
      todayActiveCount,
      todayQuestionsAnswered,
      todayCompletedCount,
      hasMeaningfulActivityToday: todayActiveCount > 0 || todayQuestionsAnswered > 0,
      strongestDomainByCoverage,
      strongestDomainByPerformance,
      weakestDomainByPerformance
    }
  };
}

export function computeActivityHeatmap(
  activityLog: ActivityLogMap,
  completedTopics: string[],
  engagements: TopicEngagementMap,
  topicItemById: Record<string, TopicAnalyticsItem>,
  rangeDays: 30 | 90 | 180 | 365
): ActivityHeatmapSummary {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todayKey = getLocalDateKey(today);

  const startDate = new Date(today);
  startDate.setDate(startDate.getDate() - (rangeDays - 1));

  // Align grid cleanly to Sunday-Saturday weeks
  const gridStart = new Date(startDate);
  gridStart.setDate(gridStart.getDate() - gridStart.getDay());

  const gridEnd = new Date(today);
  gridEnd.setDate(gridEnd.getDate() + (6 - gridEnd.getDay()));

  const days: HeatmapDayCell[] = [];
  const cursor = new Date(gridStart);

  let activeDaysCount = 0;
  let totalCompletedInRange = 0;
  let totalQuestionsInRange = 0;
  let totalSessionsInRange = 0;

  while (cursor <= gridEnd) {
    const dateKey = getLocalDateKey(cursor);
    const isFuturePadding = cursor > today;
    const isInsideRequestedRange = cursor >= startDate && cursor <= today;
    const entry = !isFuturePadding ? activityLog[dateKey] : undefined;

    const topicsCompleted = entry?.topicsCompleted || [];
    const quizzesPracticed = entry?.quizzesPracticed || [];
    const questionsAnswered = entry?.questionsAnswered || 0;
    const studySessions = entry?.studySessions || [];

    // Activity weight: completions (2 pts each) + quizzes/questions + reading sessions
    const rawActivityScore =
      topicsCompleted.length * 2 +
      studySessions.length +
      (questionsAnswered > 0 ? Math.max(1, Math.ceil(questionsAnswered / 3)) : 0);

    let level: 0 | 1 | 2 | 3 | 4 = 0;
    if (rawActivityScore >= 6) level = 4;
    else if (rawActivityScore >= 4) level = 3;
    else if (rawActivityScore >= 2) level = 2;
    else if (rawActivityScore >= 1) level = 1;

    if (isInsideRequestedRange && rawActivityScore > 0) {
      activeDaysCount += 1;
      totalCompletedInRange += topicsCompleted.length;
      totalQuestionsInRange += questionsAnswered;
      totalSessionsInRange += studySessions.length;
    }

    const formattedLabel = cursor.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });

    days.push({
      date: dateKey,
      label: formattedLabel,
      count: rawActivityScore,
      level,
      topicsCompleted,
      quizzesPracticed,
      questionsAnswered,
      studySessions,
      isToday: dateKey === todayKey,
      isFuturePadding
    });

    cursor.setDate(cursor.getDate() + 1);
  }

  // Group into 7-day Sunday->Saturday columns
  const weeks: HeatmapDayCell[][] = [];
  for (let i = 0; i < days.length; i += 7) {
    weeks.push(days.slice(i, i + 7));
  }

  // Compute true streaks from entire activityLog (never fabricated)
  const activeDatesSet = new Set(
    Object.entries(activityLog)
      .filter(([, rec]) => {
        const score =
          (rec.topicsCompleted?.length || 0) +
          (rec.studySessions?.length || 0) +
          (rec.quizzesPracticed?.length || 0) +
          (rec.questionsAnswered || 0);
        return score > 0;
      })
      .map(([d]) => d)
  );

  let currentStreakDays = 0;
  const streakCursor = new Date(today);
  if (!activeDatesSet.has(getLocalDateKey(streakCursor))) {
    // Allow yesterday to preserve ongoing streak if today hasn't started yet
    streakCursor.setDate(streakCursor.getDate() - 1);
  }
  while (activeDatesSet.has(getLocalDateKey(streakCursor))) {
    currentStreakDays += 1;
    streakCursor.setDate(streakCursor.getDate() - 1);
  }

  // Longest streak across all logged active days
  const sortedDates = Array.from(activeDatesSet).sort();
  let longestStreakDays = 0;
  let runningStreak = 0;
  let prevTime: number | null = null;
  for (const dateStr of sortedDates) {
    const [y, m, d] = dateStr.split('-').map(Number);
    const t = new Date(y, m - 1, d).getTime();
    if (prevTime !== null && Math.round((t - prevTime) / 86400000) === 1) {
      runningStreak += 1;
    } else {
      runningStreak = 1;
    }
    if (runningStreak > longestStreakDays) {
      longestStreakDays = runningStreak;
    }
    prevTime = t;
  }

  // Legacy completed topics without timestamp
  const legacyCompletedWithoutDatesCount = completedTopics.filter(id => {
    const item = topicItemById[id];
    if (!item || !item.isAvailable) return false;
    return !engagements[id]?.completedAt;
  }).length;

  return {
    days,
    weeks,
    activeDaysCount,
    currentStreakDays,
    longestStreakDays,
    totalCompletedInRange,
    totalQuestionsInRange,
    totalSessionsInRange,
    hasAnyLoggedActivity: activeDatesSet.size > 0,
    legacyCompletedWithoutDatesCount
  };
}

export function computeNextFocusRecommendations(params: {
  allTopicItems: TopicAnalyticsItem[];
  domains: DomainAnalyticsMetrics[];
  recentTopicIds: string[];
}): NextFocusRecommendation[] {
  const { allTopicItems, domains, recentTopicIds } = params;
  const recommendations: NextFocusRecommendation[] = [];
  const usedTopicIds = new Set<string>();

  const readyItems = allTopicItems.filter(i => i.isAvailable && i.path);

  // 1. Revisit topics with low assessment accuracy (< 70%)
  const weakQuizItems = readyItems
    .filter(i => i.quizRecord && i.quizRecord.answeredCount > 0 && i.quizRecord.bestAccuracyPct < 70)
    .sort(
      (a, b) =>
        (a.quizRecord?.bestAccuracyPct ?? 0) - (b.quizRecord?.bestAccuracyPct ?? 0)
    );

  for (const item of weakQuizItems) {
    if (recommendations.length >= 4) break;
    usedTopicIds.add(item.topic.id);
    const q = item.quizRecord!;
    recommendations.push({
      id: `rec-rev-${item.topic.id}`,
      priority: 'revision',
      badgeLabel: 'Needs Revision',
      title: item.topic.title,
      domainLabel: item.domainLabel,
      subjectTitle: item.subject.title,
      reason: `Recorded ${q.bestScore}/${q.totalQuestions} (${q.bestAccuracyPct}%) on the practice quiz — below the ${MASTERY_ACCURACY_THRESHOLD}% mastery threshold.`,
      ctaLabel: 'Revise & Retake Quiz',
      path: item.path!,
      topicId: item.topic.id
    });
  }

  // 2. Continue unfinished in-progress topics
  const inProgressItems = readyItems.filter(
    i => i.isInProgress && !usedTopicIds.has(i.topic.id)
  );
  for (const item of inProgressItems) {
    if (recommendations.length >= 4) break;
    usedTopicIds.add(item.topic.id);
    const scrollPct = item.engagement?.maxScrollPct ?? 0;
    const quizPart = item.quizRecord;
    const reason = quizPart
      ? `You answered ${quizPart.answeredCount}/${quizPart.totalQuestions} quiz questions here without completing the full module.`
      : scrollPct > 0
      ? `You have engaged with ~${scrollPct}% of this study guide — finish the remaining modules and mark it complete.`
      : `Marked as in progress in your study workspace.`;

    recommendations.push({
      id: `rec-cont-${item.topic.id}`,
      priority: 'continue',
      badgeLabel: 'In Progress',
      title: item.topic.title,
      domainLabel: item.domainLabel,
      subjectTitle: item.subject.title,
      reason,
      ctaLabel: 'Continue Module',
      path: item.path!,
      topicId: item.topic.id
    });
  }

  // 3. Verify completed topics that have an unattempted built-in quiz
  const unverifiedCompletedQuizItems = readyItems.filter(
    i =>
      i.isCompleted &&
      i.hasLiveQuiz &&
      (!i.quizRecord || i.quizRecord.answeredCount === 0) &&
      !usedTopicIds.has(i.topic.id)
  );
  for (const item of unverifiedCompletedQuizItems) {
    if (recommendations.length >= 4) break;
    usedTopicIds.add(item.topic.id);
    recommendations.push({
      id: `rec-verify-${item.topic.id}`,
      priority: 'verify',
      badgeLabel: 'Verify Mastery',
      title: item.topic.title,
      domainLabel: item.domainLabel,
      subjectTitle: item.subject.title,
      reason: `Notes are marked complete, but the built-in Placement Practice Quiz has not been attempted yet to verify retention.`,
      ctaLabel: 'Take Practice Quiz',
      path: item.path!,
      topicId: item.topic.id
    });
  }

  // 4. Bookmarked items still pending completion
  const pendingBookmarks = readyItems.filter(
    i => i.isBookmarked && !i.isCompleted && !usedTopicIds.has(i.topic.id)
  );
  for (const item of pendingBookmarks) {
    if (recommendations.length >= 4) break;
    usedTopicIds.add(item.topic.id);
    recommendations.push({
      id: `rec-bm-${item.topic.id}`,
      priority: 'bookmark',
      badgeLabel: 'Bookmarked',
      title: item.topic.title,
      domainLabel: item.domainLabel,
      subjectTitle: item.subject.title,
      reason: `Saved to your bookmarks for focused review and still pending completion.`,
      ctaLabel: 'Open Saved Note',
      path: item.path!,
      topicId: item.topic.id
    });
  }

  // 5. Next available unstarted topic prioritized by recent domain or lowest coverage domain with live notes
  if (recommendations.length < 4) {
    const recentDomainId = recentTopicIds
      .map(id => readyItems.find(i => i.topic.id === id)?.domainId)
      .find(Boolean);

    const domainsWithLive = domains
      .filter(d => d.remainingAvailableTopics > 0)
      .sort((a, b) => {
        // Prioritize domain matching last activity if it still has uncompleted topics, or lowest coverage live domain
        if (recentDomainId && a.id === recentDomainId && b.id !== recentDomainId) return -1;
        if (recentDomainId && b.id === recentDomainId && a.id !== recentDomainId) return 1;
        return a.liveCoveragePct - b.liveCoveragePct;
      });

    for (const dom of domainsWithLive) {
      if (recommendations.length >= 4) break;
      const nextTopic = dom.topics.find(
        t => t.isAvailable && !t.isCompleted && !usedTopicIds.has(t.topic.id)
      );
      if (!nextTopic || !nextTopic.path) continue;
      usedTopicIds.add(nextTopic.topic.id);

      const reason =
        dom.completedTopics === 0
          ? `0 of ${dom.availableTopics} live modules covered in ${dom.label} — start with this core module.`
          : `${dom.completedTopics} of ${dom.availableTopics} live modules completed in ${dom.label}; this is the next module in sequence.`;

      recommendations.push({
        id: `rec-next-${nextTopic.topic.id}`,
        priority: 'next',
        badgeLabel: 'Next Available',
        title: nextTopic.topic.title,
        domainLabel: dom.label,
        subjectTitle: nextTopic.subject.title,
        reason,
        ctaLabel: 'Start Studying',
        path: nextTopic.path,
        topicId: nextTopic.topic.id
      });
    }
  }

  return recommendations.slice(0, 4);
}
