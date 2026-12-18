import React, { useState, useCallback } from 'react';
import { getSQLTopicById } from '../../data/sqlRegistry';
import { MarkdownRenderer } from '../../components/dsa/MarkdownRenderer';
import { TableOfContents, TOCItem } from '../../components/dsa/TableOfContents';
import {
  Database,
  FileText,
  ListChecks,
  Copy,
  Check,
  ListTree,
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
  const [isTocOpen, setIsTocOpen] = useState(false);
  const [activeTocId, setActiveTocId] = useState('');

  const handleTOCParsed = useCallback((items: TOCItem[]) => {
    setTocItems(items);
  }, []);

  const handleSelectTocItem = (id: string) => {
    setActiveTocId(id);
    setIsTocOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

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
    <div className="lesson-page-container" style={{ maxWidth: '1120px', margin: '0 auto', paddingBottom: '4rem' }}>
      {/* Header Banner */}
      <div className="lesson-page-header" style={{ marginBottom: '1.75rem' }}>
        <div
          className="lesson-meta-bar"
          style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.85rem', flexWrap: 'wrap', gap: '0.75rem' }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flexWrap: 'wrap' }}>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.35rem',
                fontSize: '0.74rem',
                fontWeight: 700,
                padding: '0.2rem 0.6rem',
                borderRadius: '999px',
                background: 'rgba(13, 148, 136, 0.14)',
                color: '#0d9488'
              }}
            >
              <Database size={12} /> SQL &bull; {topic.category}
            </span>
            <span className="subject-difficulty-tag">{topic.difficulty}</span>
            {topic.questionNumbers && (
              <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                <Hash size={12} /> Questions {topic.questionNumbers}
              </span>
            )}
          </div>

          <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', fontSize: '0.86rem', fontWeight: 600 }}>
            <input
              type="checkbox"
              checked={isCompleted}
              onChange={onToggleComplete}
              style={{ width: '17px', height: '17px', accentColor: 'var(--primary-action)' }}
            />
            <span>{isCompleted ? 'Completed ✓' : 'Mark as Completed'}</span>
          </label>
        </div>

        <h1 style={{ fontSize: 'clamp(1.4rem, 4vw, 2.1rem)', fontWeight: 800, color: 'var(--text-main)', marginBottom: '0.5rem', lineHeight: 1.25 }}>
          {topic.title}
        </h1>
        <p style={{ fontSize: '1.05rem', color: 'var(--text-secondary)', lineHeight: 1.6, maxWidth: '850px' }}>
          {topic.summary}
        </p>
      </div>

      {/* View Mode Controls Bar */}
      <div
        className="lesson-controls-bar"
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '0.75rem',
          padding: '0.75rem 1rem',
          background: 'var(--bg-surface)',
          borderRadius: 'var(--radius-md)',
          border: '1px solid var(--border-subtle)',
          marginBottom: '2rem'
        }}
      >
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          <button
            type="button"
            className={`lesson-control-btn ${viewMode === 'markdown' ? 'active' : ''}`}
            onClick={() => setViewMode('markdown')}
            style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', fontWeight: 600 }}
          >
            <FileText size={14} />
            <span>Study Notes</span>
          </button>
          <button
            type="button"
            className={`lesson-control-btn ${viewMode === 'syllabus' ? 'active' : ''}`}
            onClick={() => setViewMode('syllabus')}
            style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', fontWeight: 600 }}
          >
            <ListChecks size={14} />
            <span>Syllabus &amp; Practice Questions</span>
          </button>
        </div>

        <div style={{ display: 'flex', gap: '0.5rem' }}>
          {viewMode === 'markdown' && tocItems.length > 0 && (
            <button
              type="button"
              className="lesson-control-btn"
              onClick={() => setIsTocOpen(true)}
              style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.82rem' }}
            >
              <ListTree size={14} />
              <span>Contents ({tocItems.filter(i => i.level <= 2).length})</span>
            </button>
          )}
          {hasNotes && (
            <button
              type="button"
              className="lesson-control-btn"
              onClick={copyMarkdown}
              style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.82rem' }}
              title="Copy markdown notes to clipboard"
            >
              {copied ? <Check size={14} color="var(--primary-action)" /> : <Copy size={14} />}
              <span>{copied ? 'Copied!' : 'Copy Markdown'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Content */}
      {viewMode === 'markdown' ? (
        hasNotes ? (
          <div style={{ background: 'var(--bg-surface)', padding: '2rem', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-subtle)' }}>
            <MarkdownRenderer content={topic.markdownContent || ''} onTOCParsed={handleTOCParsed} />
          </div>
        ) : (
          <div style={{ background: 'var(--bg-surface)', padding: '2.5rem 2rem', borderRadius: 'var(--radius-lg)', border: '1.5px dashed var(--border-control)', textAlign: 'center' }}>
            <Database size={32} color="#0d9488" style={{ margin: '0 auto 0.75rem' }} />
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '0.4rem' }}>
              Notes Pending for {topic.title}
            </h3>
            <p style={{ fontSize: '0.92rem', color: 'var(--text-secondary)', maxWidth: '520px', margin: '0 auto' }}>
              Detailed SQL notes for this topic have not been added yet. Switch to the Syllabus &amp; Practice Questions tab to review the planned subtopics and questions.
            </p>
          </div>
        )
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
          {/* Topics to Cover */}
          <div style={{ background: 'var(--bg-surface)', padding: '1.5rem', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-subtle)' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <ListChecks size={18} color="#0d9488" /> Topics to Cover
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '0.65rem' }}>
              {topic.topicsToCover.map((item, idx) => (
                <div
                  key={idx}
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '0.55rem',
                    padding: '0.65rem 0.85rem',
                    borderRadius: 'var(--radius-md)',
                    background: 'var(--bg-secondary)',
                    fontSize: '0.88rem',
                    color: 'var(--text-main)',
                    fontWeight: 500
                  }}
                >
                  <span style={{ color: '#0d9488', fontWeight: 700, minWidth: '20px' }}>{idx + 1}.</span>
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Practice Questions */}
          {topic.practiceQuestions.length > 0 && (
            <div style={{ background: 'var(--bg-surface)', padding: '1.5rem', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-subtle)' }}>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Hash size={18} color="#0d9488" /> Practice Questions
              </h3>
              <div style={{ overflowX: 'auto' }}>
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
                        <td style={{ fontWeight: 700, color: '#0d9488' }}>{q.no}</td>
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

      {/* Slide-out Table of Contents Drawer */}
      <TableOfContents
        items={tocItems}
        activeId={activeTocId}
        onSelectItem={handleSelectTocItem}
        isOpen={isTocOpen}
        onClose={() => setIsTocOpen(false)}
      />
    </div>
  );
};
