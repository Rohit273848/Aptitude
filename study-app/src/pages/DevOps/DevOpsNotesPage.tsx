import React, { useState, useCallback } from 'react';
import { getDevOpsTopicById } from '../../data/devopsRegistry';
import { MarkdownRenderer } from '../../components/dsa/MarkdownRenderer';
import { TableOfContents, TOCItem } from '../../components/dsa/TableOfContents';
import {
  Container,
  FileText,
  Terminal,
  Copy,
  Check,
  Clock,
  ListTree,
  Compass,
  Layers,
  Network,
  HardDrive
} from 'lucide-react';

interface DevOpsNotesPageProps {
  topicId: string;
  isCompleted: boolean;
  onToggleComplete: () => void;
  onGoHome?: () => void;
}

export const DevOpsNotesPage: React.FC<DevOpsNotesPageProps> = ({
  topicId,
  isCompleted,
  onToggleComplete,
  onGoHome
}) => {
  const topic = getDevOpsTopicById(topicId);
  const [viewMode, setViewMode] = useState<'markdown' | 'builder'>('markdown');
  const [copied, setCopied] = useState(false);
  const [tocItems, setTocItems] = useState<TOCItem[]>([]);
  const [isTocOpen, setIsTocOpen] = useState(false);
  const [activeTocId, setActiveTocId] = useState('');

  // Interactive docker run command builder state
  const [imageName, setImageName] = useState('mysql:8.0');
  const [containerName, setContainerName] = useState('my-mysql');
  const [detached, setDetached] = useState(true);
  const [hostPort, setHostPort] = useState('8080');
  const [containerPort, setContainerPort] = useState('3306');
  const [envPair, setEnvPair] = useState('MYSQL_ROOT_PASSWORD=secret');
  const [volumeMount, setVolumeMount] = useState('mysql-data:/var/lib/mysql');
  const [networkName, setNetworkName] = useState('app-net');
  const [cmdCopied, setCmdCopied] = useState(false);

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
        <Container size={42} color="#0284c7" style={{ margin: '0 auto 1rem' }} />
        <h3>DevOps Topic Not Found</h3>
        <p>No registry entry found for topic ID: <code>{topicId}</code>.</p>
        {onGoHome && (
          <button type="button" className="add-notes-btn" style={{ marginTop: '1rem' }} onClick={onGoHome}>
            Return to Dashboard
          </button>
        )}
      </div>
    );
  }

  const generatedDockerCmd = [
    'docker run',
    detached ? '-d' : '-it',
    containerName.trim() ? `--name ${containerName.trim()}` : '',
    hostPort.trim() && containerPort.trim() ? `-p ${hostPort.trim()}:${containerPort.trim()}` : '',
    envPair.trim() ? `-e ${envPair.trim()}` : '',
    volumeMount.trim() ? `-v ${volumeMount.trim()}` : '',
    networkName.trim() ? `--network ${networkName.trim()}` : '',
    imageName.trim() || 'ubuntu'
  ]
    .filter(Boolean)
    .join(' ');

  const copyMarkdown = () => {
    if (!topic.markdownContent) return;
    navigator.clipboard.writeText(topic.markdownContent).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const copyGeneratedCmd = () => {
    navigator.clipboard.writeText(generatedDockerCmd).then(() => {
      setCmdCopied(true);
      setTimeout(() => setCmdCopied(false), 2000);
    });
  };

  return (
    <div className="lesson-page-container" style={{ maxWidth: '1120px', margin: '0 auto', paddingBottom: '4rem' }}>
      {/* Header Banner */}
      <div className="lesson-page-header" style={{ marginBottom: '1.75rem' }}>
        <div className="lesson-meta-bar" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.85rem', flexWrap: 'wrap', gap: '0.75rem' }}>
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
                background: 'rgba(14, 165, 233, 0.14)',
                color: '#0284c7'
              }}
            >
              <Container size={12} /> DevOps &amp; Containers &bull; {topic.category}
            </span>
            <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
              <Clock size={12} /> {topic.estimatedTime}
            </span>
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
            <span>Full Study Notes</span>
          </button>
          <button
            type="button"
            className={`lesson-control-btn ${viewMode === 'builder' ? 'active' : ''}`}
            onClick={() => setViewMode('builder')}
            style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', fontWeight: 600 }}
          >
            <Terminal size={14} />
            <span>Interactive CLI Builder &amp; Syllabus</span>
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
        </div>
      </div>

      {/* Main Content */}
      {viewMode === 'markdown' ? (
        <div style={{ background: 'var(--bg-surface)', padding: '2rem', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-subtle)' }}>
          <MarkdownRenderer content={topic.markdownContent || ''} onTOCParsed={handleTOCParsed} />
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          {/* Interactive Docker Run Command Builder */}
          <div style={{ background: 'var(--bg-surface)', padding: '1.75rem', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-subtle)' }}>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '0.4rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Terminal size={18} color="#0284c7" /> Interactive <code>docker run</code> Command Builder
            </h3>
            <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', marginBottom: '1.25rem' }}>
              Configure flags for ports, environment variables, volumes, and custom bridge networks to see the exact CLI syntax.
            </p>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem', marginBottom: '1.25rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '0.35rem' }}>
                  Image &amp; Tag
                </label>
                <input
                  type="text"
                  value={imageName}
                  onChange={e => setImageName(e.target.value)}
                  placeholder="e.g. mysql:8.0 or mongo"
                  style={{ width: '100%', padding: '0.55rem 0.75rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-control)', background: 'var(--bg-secondary)', color: 'var(--text-main)', fontSize: '0.86rem' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '0.35rem' }}>
                  Container Name (<code>--name</code>)
                </label>
                <input
                  type="text"
                  value={containerName}
                  onChange={e => setContainerName(e.target.value)}
                  placeholder="e.g. my-mysql"
                  style={{ width: '100%', padding: '0.55rem 0.75rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-control)', background: 'var(--bg-secondary)', color: 'var(--text-main)', fontSize: '0.86rem' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '0.35rem' }}>
                  Port Binding (<code>-p host:container</code>)
                </label>
                <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center' }}>
                  <input
                    type="text"
                    value={hostPort}
                    onChange={e => setHostPort(e.target.value)}
                    placeholder="8080"
                    style={{ width: '50%', padding: '0.55rem 0.65rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-control)', background: 'var(--bg-secondary)', color: 'var(--text-main)', fontSize: '0.86rem' }}
                  />
                  <span style={{ color: 'var(--text-muted)', fontWeight: 700 }}>:</span>
                  <input
                    type="text"
                    value={containerPort}
                    onChange={e => setContainerPort(e.target.value)}
                    placeholder="3306"
                    style={{ width: '50%', padding: '0.55rem 0.65rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-control)', background: 'var(--bg-secondary)', color: 'var(--text-main)', fontSize: '0.86rem' }}
                  />
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '0.35rem' }}>
                  Environment Variable (<code>-e</code>)
                </label>
                <input
                  type="text"
                  value={envPair}
                  onChange={e => setEnvPair(e.target.value)}
                  placeholder="KEY=VALUE"
                  style={{ width: '100%', padding: '0.55rem 0.75rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-control)', background: 'var(--bg-secondary)', color: 'var(--text-main)', fontSize: '0.86rem' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '0.35rem' }}>
                  Volume Mount (<code>-v</code>)
                </label>
                <input
                  type="text"
                  value={volumeMount}
                  onChange={e => setVolumeMount(e.target.value)}
                  placeholder="vol-name:/data/db"
                  style={{ width: '100%', padding: '0.55rem 0.75rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-control)', background: 'var(--bg-secondary)', color: 'var(--text-main)', fontSize: '0.86rem' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '0.35rem' }}>
                  Custom Network (<code>--network</code>)
                </label>
                <input
                  type="text"
                  value={networkName}
                  onChange={e => setNetworkName(e.target.value)}
                  placeholder="app-net"
                  style={{ width: '100%', padding: '0.55rem 0.75rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-control)', background: 'var(--bg-secondary)', color: 'var(--text-main)', fontSize: '0.86rem' }}
                />
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', cursor: 'pointer', fontSize: '0.86rem', fontWeight: 600 }}>
                <input
                  type="checkbox"
                  checked={detached}
                  onChange={e => setDetached(e.target.checked)}
                  style={{ width: '16px', height: '16px', accentColor: '#0284c7' }}
                />
                <span>Run in Detached Mode (<code>-d</code>) instead of Interactive (<code>-it</code>)</span>
              </label>
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '1rem',
                padding: '1rem 1.15rem',
                borderRadius: 'var(--radius-md)',
                background: '#0f172a',
                color: '#e2e8f0',
                fontFamily: 'monospace',
                fontSize: '0.88rem',
                overflowX: 'auto'
              }}
            >
              <code style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-all' }}>{generatedDockerCmd}</code>
              <button
                type="button"
                onClick={copyGeneratedCmd}
                style={{
                  flexShrink: 0,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.35rem',
                  padding: '0.4rem 0.75rem',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid rgba(255,255,255,0.2)',
                  background: 'rgba(255,255,255,0.08)',
                  color: '#fff',
                  cursor: 'pointer',
                  fontSize: '0.78rem',
                  fontWeight: 600
                }}
              >
                {cmdCopied ? <Check size={13} /> : <Copy size={13} />}
                <span>{cmdCopied ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
          </div>

          {/* 3-Pillar Architecture Highlights */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1rem' }}>
            <div style={{ background: 'var(--bg-surface)', padding: '1.25rem', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-subtle)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 700, color: '#0284c7', marginBottom: '0.4rem' }}>
                <Layers size={17} /> Immutable Image Layers
              </div>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                Base and dependency layers are read-only and shared across images; running containers add one thin writable layer on top.
              </p>
            </div>
            <div style={{ background: 'var(--bg-surface)', padding: '1.25rem', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-subtle)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 700, color: '#7c3aed', marginBottom: '0.4rem' }}>
                <Network size={17} /> Custom Bridge DNS
              </div>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                Containers on a custom bridge network or Docker Compose stack resolve each other automatically by service/container name.
              </p>
            </div>
            <div style={{ background: 'var(--bg-surface)', padding: '1.25rem', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-subtle)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 700, color: 'var(--primary-action)', marginBottom: '0.4rem' }}>
                <HardDrive size={17} /> Persistent Volumes
              </div>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                Named volumes decouple database state from ephemeral container lifecycles so data survives container deletion.
              </p>
            </div>
          </div>

          {/* Topics Covered Checklist */}
          <div style={{ background: 'var(--bg-surface)', padding: '1.5rem', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-subtle)' }}>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Compass size={18} color="#0284c7" /> Docker Syllabus Modules Covered
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '0.75rem' }}>
              {topic.topicsCovered.map((item, idx) => (
                <div
                  key={idx}
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '0.6rem',
                    padding: '0.75rem 0.9rem',
                    borderRadius: 'var(--radius-md)',
                    background: 'var(--bg-secondary)',
                    fontSize: '0.88rem',
                    color: 'var(--text-main)',
                    fontWeight: 500
                  }}
                >
                  <span style={{ color: '#0284c7', fontWeight: 700, minWidth: '18px' }}>{idx + 1}.</span>
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>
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
