import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { SubjectArea, Topic, TopicGroup } from '../types/syllabus';
import { getTopicPath } from '../data/seoRoutes';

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
  nextItem
}) => {
  if (!prevItem && !nextItem) return null;

  return (
    <nav className="topic-nav-footer" aria-label="Topic pagination">
      {prevItem && prevItem.topic.status === 'ready' ? (
        <Link
          to={getTopicPath(prevItem.topic.id)}
          className="topic-nav-btn prev"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          style={{ textDecoration: 'none' }}
        >
          <span className="topic-nav-label">
            <ArrowLeft size={14} aria-hidden="true" />
            <span>Previous Topic</span>
          </span>
          <span className="topic-nav-title">{prevItem.topic.title}</span>
          <span className="topic-nav-meta">{prevItem.subject.title}</span>
        </Link>
      ) : (
        <div className="topic-nav-spacer" aria-hidden="true" />
      )}

      {nextItem && nextItem.topic.status === 'ready' ? (
        <Link
          to={getTopicPath(nextItem.topic.id)}
          className="topic-nav-btn next"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          style={{ textDecoration: 'none' }}
        >
          <span className="topic-nav-label">
            <span>Next Topic</span>
            <ArrowRight size={14} aria-hidden="true" />
          </span>
          <span className="topic-nav-title">{nextItem.topic.title}</span>
          <span className="topic-nav-meta">{nextItem.subject.title}</span>
        </Link>
      ) : (
        <div className="topic-nav-spacer" aria-hidden="true" />
      )}
    </nav>
  );
};
