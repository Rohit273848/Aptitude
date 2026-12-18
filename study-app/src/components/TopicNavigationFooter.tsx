import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, BookOpen, LayoutDashboard } from 'lucide-react';
import { SubjectArea, Topic, TopicGroup } from '../types/syllabus';
import { getTopicPath } from '../data/seoRoutes';
import { useWorkspace } from '../context/WorkspaceContext';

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
  const workspace = useWorkspace();
  const current = workspace?.currentTopicData;

  const relatedTopics = React.useMemo(() => {
    if (!current) return [];
    const siblings: Topic[] = [];
    for (const g of current.subject.groups) {
      for (const t of g.topics) {
        if (t.status === 'ready' && t.id !== current.topic.id) {
          siblings.push(t);
        }
      }
    }
    return siblings.slice(0, 4);
  }, [current]);

  if (!prevItem && !nextItem && relatedTopics.length === 0) return null;

  return (
    <div style={{ maxWidth: '1240px', margin: '0 auto' }}>
      <nav className="topic-nav-footer" aria-label="Topic pagination">
        {prevItem && prevItem.topic.status === 'ready' ? (
          <Link
            to={getTopicPath(prevItem.topic.id)}
            className="topic-nav-btn prev"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            style={{ textDecoration: 'none' }}
          >
            <span className="topic-nav-label">
              <ArrowLeft size={13} aria-hidden="true" />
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
              <ArrowRight size={13} aria-hidden="true" />
            </span>
            <span className="topic-nav-title">{nextItem.topic.title}</span>
            <span className="topic-nav-meta">{nextItem.subject.title}</span>
          </Link>
        ) : (
          <div className="topic-nav-spacer" aria-hidden="true" />
        )}
      </nav>

      {/* Return to Workspace & Related Ready Topics */}
      <div
        style={{
          marginTop: '1.25rem',
          padding: '1.15rem 1.25rem',
          borderRadius: 'var(--radius-md)',
          border: '1px solid var(--border-subtle)',
          background: 'var(--bg-secondary)',
          display: 'flex',
          flexDirection: 'column',
          gap: '0.85rem'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.84rem', fontWeight: 600, color: 'var(--text-main)' }}>
            <BookOpen size={14} color="var(--primary-action)" />
            <span>
              {current ? `More in ${current.subject.title}` : 'Continue in Workspace'}
            </span>
          </div>

          <Link
            to="/platform"
            className="pf-tool-btn"
            style={{ textDecoration: 'none' }}
          >
            <LayoutDashboard size={13} />
            <span>Return to Workspace</span>
          </Link>
        </div>

        {relatedTopics.length > 0 && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
            {relatedTopics.map(rel => (
              <Link
                key={rel.id}
                to={getTopicPath(rel.id)}
                className="pf-top-nav-link"
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              >
                <span>{rel.title}</span>
                <ArrowRight size={12} />
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
