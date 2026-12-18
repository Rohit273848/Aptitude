import React, { useState, useCallback } from 'react';
import { getSQLTopicById } from '../../data/sqlRegistry';
import { MarkdownRenderer } from '../../components/dsa/MarkdownRenderer';
import { TOCItem } from '../../components/dsa/TableOfContents';
import { NotesLayout } from '../../components/notes/NotesLayout';
import {
  Database,
  FileText,
  ListChecks,
  Copy,
  Check,
  Hash
} from 'lucide-react';

interface SQLNotesPageProps {
  topicId: string;
  isCompleted: boolean;
  onToggleComplete: () => void;
  onGoHome?: () => void;
}

export const SQLNotesPage: React.FC<SQLNotesPageProps> = ({
  topicId,
  isCompleted,
  onToggleComplete,
  onGoHome
}) => {
  const topic = getSQLTopicById(topicId);
  const [viewMode, setViewMode] = useState<'markdown' | 'syllabus'>(
    topic?.markdownContent ? 'markdown' : 'syllabus'
  );
  const [copied, setCopied] = useState(false);
  const [tocItems, setTocItems] = useState<TOCItem[]>([]);

  const handleTOCParsed = useCallback((items: TOCItem[]) => {
    setTocItems(items);
  }, []);

  if (!topic) {
    return (
      <div style={{ padding: '3rem', textAlign: 'center', background: 'var(--bg-surface)', borderRadius: 'var(--radius-lg)' }}>
        <Database size={42} color="#0d9488" style={{ margin: '0 auto 1rem' }} />
        <h3>SQL Topic Not Found</h3>
        <p>No registry entry found for topic ID: <code>{topicId}</code>.</p>
        {onGoHome && (
          <button type="button" className="add-notes-btn" style={{ marginTop: '1rem' }} onClick={onGoHome}>
            Return to Dashboard
          </button>
        )}
      </div>
    );
  }

  const hasNotes = Boolean(topic.markdownContent);

  const copyMarkdown = () => {
    if (!topic.markdownContent) return;
    navigator.clipboard.writeText(topic.markdownContent).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <NotesLayout
      topicId={topic.id}
      tocItems={viewMode === 'markdown' ? tocItems : undefined}
      isCompleted={isCompleted}
      onToggleComplete={onToggleComplete}
      toolbarLeft={
        <>
          <button
            type="button"
            className={`pf-tool-btn ${viewMode === 'markdown' ? 'is-active' : ''}`}
            onClick={() => setViewMode('markdown')}
          >
            <FileText size={13} />
            <span>Study Notes</span>
          </button>
          <button
            type="button"
            className={`pf-tool-btn ${viewMode === 'syllabus' ? 'is-active' : ''}`}
            onClick={() => setViewMode('syllabus')}
          >
            <ListChecks size={13} />
            <span>Syllabus &amp; Practice Questions</span>
          </button>
        </>
      }
      toolbarRight={
        hasNotes ? (
          <button type="button" className="pf-tool-btn" onClick={copyMarkdown}>
            {copied ? <Check size={13} color="var(--status-ready-text)" /> : <Copy size={13} />}
            <span>{copied ? 'Copied' : 'Copy MD'}</span>
          </button>
        ) : undefined
      }
    >
    <div className="lesson-page-container" style={{ paddingBottom: '2rem' }}>
      {/* Header Banner */}
      <div className="lesson-page-header">
        <div className="lesson-meta-bar">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flexWrap: 'wrap' }}>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.35rem',
                fontSize: '0.74rem',
                fontWeight: 600,
                padding: '0.2rem 0.55rem',
                borderRadius: '4px',
                background: 'var(--primary-action-light)',
                border: '1px solid rgba(139, 92, 246, 0.3)',
                color: 'var(--accent-text)'
              }}
            >
              <Database size={12} /> SQL &bull; {topic.category}
            </span>
            <span className="subject-difficulty-tag">{topic.difficulty}</span>
            {topic.questionNumbers && (
              <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', display: 'inline-flex', alignItems: 'center', gap: '0.25rem', fontFamily: 'var(--font-mono)' }}>
                <Hash size={12} /> Questions {topic.questionNumbers}
              </span>
            )}
          </div>
        </div>

        <h1>{topic.title}</h1>
        <p style={{ fontSize: '1.02rem', color: 'var(--text-secondary)', lineHeight: 1.65, maxWidth: '72ch', marginTop: '0.5rem' }}>
          {topic.summary}
        </p>
      </div>

      {/* Main Content */}
      {viewMode === 'markdown' ? (
        hasNotes ? (
          <div>
            <MarkdownRenderer content={topic.markdownContent || ''} onTOCParsed={handleTOCParsed} />
          </div>
        ) : (
          <div style={{ background: 'var(--bg-secondary)', padding: '2.5rem 2rem', borderRadius: 'var(--radius-md)', border: '1px dashed var(--border-control)', textAlign: 'center' }}>
            <Database size={28} color="var(--text-muted)" style={{ margin: '0 auto 0.75rem' }} />
            <h3 style={{ fontSize: '1.08rem', fontWeight: 650, color: 'var(--text-main)', marginBottom: '0.4rem' }}>
              Notes Pending for {topic.title}
            </h3>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', maxWidth: '520px', margin: '0 auto' }}>
              Detailed SQL notes for this topic have not been added yet. Switch to Syllabus &amp; Practice Questions to review the scoped subtopics and practice questions.
            </p>
          </div>
        )
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {/* Topics to Cover */}
          <div style={{ background: 'var(--bg-secondary)', padding: '1.4rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-card)' }}>
            <h3 style={{ fontSize: '1.08rem', fontWeight: 650, color: 'var(--text-main)', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <ListChecks size={17} color="var(--primary-action)" /> Topics to Cover
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: '0.65rem' }}>
              {topic.topicsToCover.map((item, idx) => (
                <div
                  key={idx}
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '0.55rem',
                    padding: '0.65rem 0.85rem',
                    borderRadius: 'var(--radius-sm)',
                    background: 'var(--bg-surface)',
                    border: '1px solid var(--border-subtle)',
                    fontSize: '0.86rem',
                    color: 'var(--text-body)'
                  }}
                >
                  <span style={{ color: 'var(--accent-text)', fontFamily: 'var(--font-mono)', fontSize: '0.78rem', fontWeight: 600, minWidth: '20px' }}>{idx + 1}.</span>
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Practice Questions */}
          {topic.practiceQuestions.length > 0 && (
            <div style={{ background: 'var(--bg-secondary)', padding: '1.4rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-card)' }}>
              <h3 style={{ fontSize: '1.08rem', fontWeight: 650, color: 'var(--text-main)', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Hash size={17} color="var(--primary-action)" /> Practice Questions
              </h3>
              <div className="editorial-table-wrapper">
                <table className="editorial-table" style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr>
                      <th style={{ width: '80px', textAlign: 'left' }}>No.</th>
                      <th style={{ textAlign: 'left' }}>Question</th>
                    </tr>
                  </thead>
                  <tbody>
                    {topic.practiceQuestions.map(q => (
                      <tr key={q.no}>
                        <td style={{ fontWeight: 600, fontFamily: 'var(--font-mono)', color: 'var(--accent-text)' }}>{q.no}</td>
                        <td>{q.question}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
    </NotesLayout>
  );
};
