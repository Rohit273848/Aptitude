import React, { createContext, useContext } from 'react';
import { SubjectArea, Topic, TopicGroup } from '../types/syllabus';
import {
  ActivityLogMap,
  QuizResultsMap,
  TopicEngagementMap
} from '../services/learningAnalytics';

export interface ResolvedTopicItem {
  topic: Topic;
  group: TopicGroup;
  subject: SubjectArea;
}

export interface QuizProgressPayload {
  topicId: string;
  correctCount: number;
  answeredCount: number;
  totalQuestions: number;
  isFinished: boolean;
  questionsDelta?: number;
}

export interface WorkspaceContextValue {
  completedTopics: string[];
  bookmarkedTopics: string[];
  recentTopicIds: string[];
  quizResults: QuizResultsMap;
  topicEngagements: TopicEngagementMap;
  activityLog: ActivityLogMap;
  onToggleComplete: (topicId: string) => void;
  onToggleInProgress: (topicId: string) => void;
  onToggleBookmark: (topicId: string) => void;
  onRecordQuizProgress: (params: QuizProgressPayload) => void;
  onRecordStudyEngagement: (
    topicId: string,
    scrollPct: number,
    secondsDelta: number,
    logToHeatmap: boolean
  ) => void;
  currentTopicData: ResolvedTopicItem | null;
  prevTopicItem: ResolvedTopicItem | null;
  nextTopicItem: ResolvedTopicItem | null;
  onGoWorkspace: () => void;
}

const WorkspaceContext = createContext<WorkspaceContextValue | null>(null);

export const WorkspaceProvider: React.FC<{
  value: WorkspaceContextValue;
  children: React.ReactNode;
}> = ({ value, children }) => {
  return <WorkspaceContext.Provider value={value}>{children}</WorkspaceContext.Provider>;
};

export function useWorkspace() {
  return useContext(WorkspaceContext);
}
