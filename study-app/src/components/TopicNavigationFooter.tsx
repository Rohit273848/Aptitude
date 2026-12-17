import React from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { SubjectArea, Topic, TopicGroup } from '../types/syllabus';

interface TopicNavItem {
  topic: Topic;
  group: TopicGroup;
  subject: SubjectArea;
}

interface TopicNavigationFooterProps {
  prevItem: TopicNavItem | null;
  nextItem: TopicNavItem | null;
  onSelectTopic: (topicId: string) => void;
}

export const TopicNavigationFooter: React.FC<TopicNavigationFooterProps> = ({
  prevItem,
  nextItem,
  onSelectTopic
}) => {
  if (!prevItem && !nextItem) return null;

  return (
    <nav className="topic-nav-footer" aria-label="Topic pagination">
      {prevItem ? (
        <button
          type="button"
          className="topic-nav-btn prev"
          disabled={prevItem.topic.status !== 'ready'}
          onClick={() => {
            if (prevItem.topic.status === 'ready') onSelectTopic(prevItem.topic.id);
          }}
        >
          <span className="topic-nav-label">
            <ArrowLeft size={14} aria-hidden="true" />
            <span>Previous Topic</span>
          </span>
          <span
            className="topic-nav-title"
            style={{ opacity: prevItem.topic.status === 'ready' ? 1 : 0.48 }}
          >
            {prevItem.topic.title}
          </span>
          <span className="topic-nav-meta">{prevItem.subject.title}</span>
        </button>
      ) : (
        <div className="topic-nav-spacer" aria-hidden="true" />
      )}

      {nextItem ? (
        <button
          type="button"
          className="topic-nav-btn next"
          disabled={nextItem.topic.status !== 'ready'}
          onClick={() => {
            if (nextItem.topic.status === 'ready') onSelectTopic(nextItem.topic.id);
          }}
        >
          <span className="topic-nav-label">
            <span>Next Topic</span>
            <ArrowRight size={14} aria-hidden="true" />
          </span>
          <span
            className="topic-nav-title"
            style={{ opacity: nextItem.topic.status === 'ready' ? 1 : 0.48 }}
          >
            {nextItem.topic.title}
          </span>
          <span className="topic-nav-meta">{nextItem.subject.title}</span>
        </button>
      ) : (
        <div className="topic-nav-spacer" aria-hidden="true" />
      )}
    </nav>
  );
};
