import { useEffect, useRef } from 'react';
import { useWorkspace } from '../context/WorkspaceContext';

/**
 * Syncs live quiz answers and completion from Aptitude Practice Simulators
 * to the persistent learning analytics store without modifying UI quiz flow.
 */
export function useTopicQuizSync(params: {
  fallbackTopicId: string;
  userAnswers: Record<number, number>;
  correctCount: number;
  totalQuestions: number;
  isFinished?: boolean;
}) {
  const { fallbackTopicId, userAnswers, correctCount, totalQuestions, isFinished = false } = params;
  const workspace = useWorkspace();
  const prevAnsweredCountRef = useRef<number>(0);
  const prevFinishedRef = useRef<boolean>(false);

  const effectiveTopicId = workspace?.currentTopicData?.topic.id || fallbackTopicId;
  const answeredCount = Object.keys(userAnswers).length;

  useEffect(() => {
    if (!workspace?.onRecordQuizProgress) return;
    if (answeredCount === 0) {
      prevAnsweredCountRef.current = 0;
      prevFinishedRef.current = false;
      return;
    }

    const questionsDelta = Math.max(0, answeredCount - prevAnsweredCountRef.current);
    const newlyFinished = isFinished && !prevFinishedRef.current;

    if (questionsDelta > 0 || newlyFinished) {
      workspace.onRecordQuizProgress({
        topicId: effectiveTopicId,
        correctCount,
        answeredCount,
        totalQuestions,
        isFinished: isFinished || answeredCount >= totalQuestions,
        questionsDelta
      });
    }

    prevAnsweredCountRef.current = answeredCount;
    prevFinishedRef.current = isFinished;
  }, [answeredCount, correctCount, totalQuestions, isFinished, effectiveTopicId, workspace]);
}
