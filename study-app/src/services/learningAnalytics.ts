export const QUIZ_RESULTS_STORAGE_KEY = 'readyforplac_quiz_results_v1';
export const TOPIC_ENGAGEMENT_STORAGE_KEY = 'readyforplac_topic_engagement_v1';
export const ACTIVITY_LOG_STORAGE_KEY = 'readyforplac_activity_log_v1';

export interface QuizAttemptRecord {
  topicId: string;
  bestScore: number;
  lastScore: number;
  totalQuestions: number;
  answeredCount: number;
  bestAccuracyPct: number;
  lastAccuracyPct: number;
  attemptsCount: number;
  completedQuiz: boolean;
  lastAttemptedAt: string; // ISO timestamp
}

export interface TopicEngagementRecord {
  topicId: string;
  explicitInProgress?: boolean;
  firstEngagedAt?: string;
  lastEngagedAt?: string;
  completedAt?: string;
  maxScrollPct?: number;
  engagedSeconds?: number;
}

export interface DailyActivityRecord {
  date: string; // YYYY-MM-DD (local time)
  topicsCompleted: string[];
  quizzesPracticed: string[];
  questionsAnswered: number;
  studySessions: string[];
}

export type QuizResultsMap = Record<string, QuizAttemptRecord>;
export type TopicEngagementMap = Record<string, TopicEngagementRecord>;
export type ActivityLogMap = Record<string, DailyActivityRecord>;

/**
 * Topics that currently contain an interactive Placement Practice Quiz simulator.
 */
export const TOPICS_WITH_LIVE_QUIZ = new Set<string>([
  'number-system-lcm-hcf',
  'work-and-time',
  'speed-time-and-distance',
  'ratios-proportion',
  'allegations-and-mixtures',
  'profit-and-loss'
]);

export function getLocalDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function safeReadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as T) : fallback;
  } catch {
    return fallback;
  }
}

function safeWriteJson<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or private browsing errors cleanly
  }
}

export function loadQuizResults(): QuizResultsMap {
  return safeReadJson<QuizResultsMap>(QUIZ_RESULTS_STORAGE_KEY, {});
}

export function saveQuizResults(data: QuizResultsMap): void {
  safeWriteJson(QUIZ_RESULTS_STORAGE_KEY, data);
}

export function loadTopicEngagements(): TopicEngagementMap {
  return safeReadJson<TopicEngagementMap>(TOPIC_ENGAGEMENT_STORAGE_KEY, {});
}

export function saveTopicEngagements(data: TopicEngagementMap): void {
  safeWriteJson(TOPIC_ENGAGEMENT_STORAGE_KEY, data);
}

export function loadActivityLog(): ActivityLogMap {
  return safeReadJson<ActivityLogMap>(ACTIVITY_LOG_STORAGE_KEY, {});
}

export function saveActivityLog(data: ActivityLogMap): void {
  safeWriteJson(ACTIVITY_LOG_STORAGE_KEY, data);
}

function ensureDailyRecord(log: ActivityLogMap, dateKey: string): DailyActivityRecord {
  return (
    log[dateKey] || {
      date: dateKey,
      topicsCompleted: [],
      quizzesPracticed: [],
      questionsAnswered: 0,
      studySessions: []
    }
  );
}

function appendUnique(arr: string[], item: string): string[] {
  return arr.includes(item) ? arr : [...arr, item];
}

export function applyTopicCompletionEvent(
  prevEngagements: TopicEngagementMap,
  prevLog: ActivityLogMap,
  topicId: string,
  nowCompleted: boolean,
  now: Date = new Date()
): { engagements: TopicEngagementMap; activityLog: ActivityLogMap } {
  const iso = now.toISOString();
  const dateKey = getLocalDateKey(now);
  const existing = prevEngagements[topicId] || { topicId };

  const engagements: TopicEngagementMap = {
    ...prevEngagements,
    [topicId]: {
      ...existing,
      topicId,
      explicitInProgress: nowCompleted ? false : existing.explicitInProgress,
      firstEngagedAt: existing.firstEngagedAt || iso,
      lastEngagedAt: iso,
      completedAt: nowCompleted ? iso : undefined
    }
  };

  if (!nowCompleted) {
    return { engagements, activityLog: prevLog };
  }

  const day = ensureDailyRecord(prevLog, dateKey);
  const activityLog: ActivityLogMap = {
    ...prevLog,
    [dateKey]: {
      ...day,
      topicsCompleted: appendUnique(day.topicsCompleted, topicId)
    }
  };

  return { engagements, activityLog };
}

export function applyInProgressToggle(
  prevEngagements: TopicEngagementMap,
  topicId: string,
  inProgress: boolean,
  now: Date = new Date()
): TopicEngagementMap {
  const iso = now.toISOString();
  const existing = prevEngagements[topicId] || { topicId };
  return {
    ...prevEngagements,
    [topicId]: {
      ...existing,
      topicId,
      explicitInProgress: inProgress,
      firstEngagedAt: existing.firstEngagedAt || (inProgress ? iso : undefined),
      lastEngagedAt: inProgress ? iso : existing.lastEngagedAt
    }
  };
}

/**
 * Records genuine reading engagement (never triggered by merely opening a page).
 */
export function applyMeaningfulStudyEvent(
  prevEngagements: TopicEngagementMap,
  prevLog: ActivityLogMap,
  topicId: string,
  scrollPct: number,
  engagedSecondsDelta: number,
  logSessionToHeatmap: boolean,
  now: Date = new Date()
): { engagements: TopicEngagementMap; activityLog: ActivityLogMap } {
  const iso = now.toISOString();
  const dateKey = getLocalDateKey(now);
  const existing = prevEngagements[topicId] || { topicId };

  const engagements: TopicEngagementMap = {
    ...prevEngagements,
    [topicId]: {
      ...existing,
      topicId,
      firstEngagedAt: existing.firstEngagedAt || iso,
      lastEngagedAt: iso,
      maxScrollPct: Math.max(existing.maxScrollPct ?? 0, Math.min(100, Math.round(scrollPct))),
      engagedSeconds: (existing.engagedSeconds ?? 0) + Math.max(0, Math.round(engagedSecondsDelta))
    }
  };

  if (!logSessionToHeatmap) {
    return { engagements, activityLog: prevLog };
  }

  const day = ensureDailyRecord(prevLog, dateKey);
  const activityLog: ActivityLogMap = {
    ...prevLog,
    [dateKey]: {
      ...day,
      studySessions: appendUnique(day.studySessions, topicId)
    }
  };

  return { engagements, activityLog };
}

export function applyQuizProgressEvent(
  prevQuizzes: QuizResultsMap,
  prevEngagements: TopicEngagementMap,
  prevLog: ActivityLogMap,
  params: {
    topicId: string;
    correctCount: number;
    answeredCount: number;
    totalQuestions: number;
    isFinished: boolean;
    questionsDelta?: number;
  },
  now: Date = new Date()
): {
  quizResults: QuizResultsMap;
  engagements: TopicEngagementMap;
  activityLog: ActivityLogMap;
} {
  const { topicId, correctCount, answeredCount, totalQuestions, isFinished, questionsDelta = 0 } = params;
  if (!topicId || totalQuestions <= 0 || answeredCount <= 0) {
    return { quizResults: prevQuizzes, engagements: prevEngagements, activityLog: prevLog };
  }

  const iso = now.toISOString();
  const dateKey = getLocalDateKey(now);
  const denominator = isFinished ? totalQuestions : answeredCount;
  const currentAccuracy = Math.round((correctCount / Math.max(1, denominator)) * 100);
  const prev = prevQuizzes[topicId];

  const isNewAttempt = !prev || (isFinished && !prev.completedQuiz) || answeredCount === 1;
  const attemptsCount = prev
    ? isFinished && !prev.completedQuiz
      ? Math.max(1, prev.attemptsCount)
      : prev.attemptsCount + (questionsDelta > 0 && answeredCount === 1 ? 1 : 0)
    : 1;

  const updatedQuiz: QuizAttemptRecord = {
    topicId,
    bestScore: prev ? Math.max(prev.bestScore, correctCount) : correctCount,
    lastScore: correctCount,
    totalQuestions,
    answeredCount,
    bestAccuracyPct: prev ? Math.max(prev.bestAccuracyPct, currentAccuracy) : currentAccuracy,
    lastAccuracyPct: currentAccuracy,
    attemptsCount: Math.max(1, attemptsCount),
    completedQuiz: Boolean(prev?.completedQuiz || isFinished || answeredCount >= totalQuestions),
    lastAttemptedAt: iso
  };

  // Update engagement timestamps as well
  const existingEng = prevEngagements[topicId] || { topicId };
  const engagements: TopicEngagementMap = {
    ...prevEngagements,
    [topicId]: {
      ...existingEng,
      topicId,
      firstEngagedAt: existingEng.firstEngagedAt || iso,
      lastEngagedAt: iso,
      explicitInProgress: existingEng.completedAt ? false : true
    }
  };

  // Update activity log only when at least 1 new question was answered or quiz finished
  let activityLog = prevLog;
  if (questionsDelta > 0 || isFinished || isNewAttempt) {
    const day = ensureDailyRecord(prevLog, dateKey);
    activityLog = {
      ...prevLog,
      [dateKey]: {
        ...day,
        quizzesPracticed: appendUnique(day.quizzesPracticed, topicId),
        questionsAnswered: day.questionsAnswered + Math.max(0, questionsDelta)
      }
    };
  }

  return {
    quizResults: {
      ...prevQuizzes,
      [topicId]: updatedQuiz
    },
    engagements,
    activityLog
  };
}
