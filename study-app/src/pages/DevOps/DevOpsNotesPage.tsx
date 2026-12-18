import React, { useState, useCallback } from 'react';
import { getDevOpsTopicById } from '../../data/devopsRegistry';
import { MarkdownRenderer } from '../../components/dsa/MarkdownRenderer';
import { TOCItem } from '../../components/dsa/TableOfContents';
import { NotesLayout } from '../../components/notes/NotesLayout';
import {
  Container,
  FileText,
  Terminal,
  Copy,
  Check,
  Clock,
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
            className={`pf-tool-btn ${viewMode === 'builder' ? 'is-active' : ''}`}
            onClick={() => setViewMode('builder')}
          >
            <Terminal size={13} />
            <span>CLI Builder &amp; Syllabus</span>
          </button>
        </>
      }
      toolbarRight={
        <button type="button" className="pf-tool-btn" onClick={copyMarkdown} title="Copy markdown notes">
          {copied ? <Check size={13} color="var(--status-ready-text)" /> : <Copy size={13} />}
          <span>{copied ? 'Copied' : 'Copy MD'}</span>
        </button>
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
              <Container size={12} /> DevOps &amp; Containers &bull; {topic.category}
            </span>
            <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', display: 'inline-flex', alignItems: 'center', gap: '0.25rem', fontFamily: 'var(--font-mono)' }}>
              <Clock size={12} /> {topic.estimatedTime}
            </span>
          </div>
        </div>

        <h1>{topic.title}</h1>
        <p style={{ fontSize: '1.02rem', color: 'var(--text-secondary)', lineHeight: 1.65, maxWidth: '72ch', marginTop: '0.5rem' }}>
          {topic.summary}
        </p>
      </div>

      {/* Main Content */}
      {viewMode === 'markdown' ? (
        <div>
          <MarkdownRenderer content={topic.markdownContent || ''} onTOCParsed={handleTOCParsed} />
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
          {/* Interactive Docker Run Command Builder */}
          <div style={{ background: 'var(--bg-secondary)', padding: '1.5rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-card)' }}>
            <h3 style={{ fontSize: '1.08rem', fontWeight: 650, color: 'var(--text-main)', marginBottom: '0.35rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Terminal size={17} color="var(--primary-action)" /> Interactive <code>docker run</code> Command Builder
            </h3>
            <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', marginBottom: '1.25rem' }}>
              Configure flags for ports, environment variables, volumes, and custom bridge networks to inspect exact CLI syntax.
            </p>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '0.9rem', marginBottom: '1.15rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '0.35rem' }}>
                  Image &amp; Tag
                </label>
                <input
                  type="text"
                  value={imageName}
                  onChange={e => setImageName(e.target.value)}
                  placeholder="e.g. mysql:8.0 or mongo"
                  style={{ width: '100%', padding: '0.5rem 0.75rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-control)', background: 'var(--bg-surface)', color: 'var(--text-main)', fontSize: '0.85rem' }}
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
                  style={{ width: '100%', padding: '0.5rem 0.75rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-control)', background: 'var(--bg-surface)', color: 'var(--text-main)', fontSize: '0.85rem' }}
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
                    style={{ width: '50%', padding: '0.5rem 0.65rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-control)', background: 'var(--bg-surface)', color: 'var(--text-main)', fontSize: '0.85rem' }}
                  />
                  <span style={{ color: 'var(--text-muted)', fontWeight: 700 }}>:</span>
                  <input
                    type="text"
                    value={containerPort}
                    onChange={e => setContainerPort(e.target.value)}
                    placeholder="3306"
                    style={{ width: '50%', padding: '0.5rem 0.65rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-control)', background: 'var(--bg-surface)', color: 'var(--text-main)', fontSize: '0.85rem' }}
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
                  style={{ width: '100%', padding: '0.5rem 0.75rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-control)', background: 'var(--bg-surface)', color: 'var(--text-main)', fontSize: '0.85rem' }}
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
                  style={{ width: '100%', padding: '0.5rem 0.75rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-control)', background: 'var(--bg-surface)', color: 'var(--text-main)', fontSize: '0.85rem' }}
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
                  style={{ width: '100%', padding: '0.5rem 0.75rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-control)', background: 'var(--bg-surface)', color: 'var(--text-main)', fontSize: '0.85rem' }}
                />
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', cursor: 'pointer', fontSize: '0.85rem', fontWeight: 500 }}>
                <input
                  type="checkbox"
                  checked={detached}
                  onChange={e => setDetached(e.target.checked)}
                  style={{ width: '16px', height: '16px', accentColor: 'var(--primary-action)' }}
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
                padding: '0.95rem 1.1rem',
                borderRadius: 'var(--radius-sm)',
                background: '#0D0D0F',
                border: '1px solid var(--border-card)',
                color: '#E4E4E7',
                fontFamily: 'var(--font-mono)',
                fontSize: '0.84rem',
                overflowX: 'auto'
              }}
            >
              <code style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-all' }}>{generatedDockerCmd}</code>
              <button
                type="button"
                onClick={copyGeneratedCmd}
                className="pf-tool-btn"
                style={{ flexShrink: 0 }}
              >
                {cmdCopied ? <Check size={13} color="var(--status-ready-text)" /> : <Copy size={13} />}
                <span>{cmdCopied ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
          </div>

          {/* 3-Pillar Architecture Highlights */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.9rem' }}>
            <div style={{ background: 'var(--bg-secondary)', padding: '1.15rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-card)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontWeight: 650, color: 'var(--text-main)', marginBottom: '0.4rem', fontSize: '0.92rem' }}>
                <Layers size={15} color="var(--primary-action)" /> Immutable Image Layers
              </div>
              <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', lineHeight: 1.55 }}>
                Base and dependency layers are read-only and shared across images; running containers add one thin writable layer on top.
              </p>
            </div>
            <div style={{ background: 'var(--bg-secondary)', padding: '1.15rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-card)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontWeight: 650, color: 'var(--text-main)', marginBottom: '0.4rem', fontSize: '0.92rem' }}>
                <Network size={15} color="var(--primary-action)" /> Custom Bridge DNS
              </div>
              <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', lineHeight: 1.55 }}>
                Containers on a custom bridge network or Docker Compose stack resolve each other automatically by service/container name.
              </p>
            </div>
            <div style={{ background: 'var(--bg-secondary)', padding: '1.15rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-card)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontWeight: 650, color: 'var(--text-main)', marginBottom: '0.4rem', fontSize: '0.92rem' }}>
                <HardDrive size={15} color="var(--primary-action)" /> Persistent Volumes
              </div>
              <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', lineHeight: 1.55 }}>
                Named volumes decouple database state from ephemeral container lifecycles so data survives container deletion.
              </p>
            </div>
          </div>

          {/* Topics Covered Checklist */}
          <div style={{ background: 'var(--bg-secondary)', padding: '1.4rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-card)' }}>
            <h3 style={{ fontSize: '1.08rem', fontWeight: 650, color: 'var(--text-main)', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Compass size={17} color="var(--primary-action)" /> Docker Syllabus Modules Covered
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '0.65rem' }}>
              {topic.topicsCovered.map((item, idx) => (
                <div
                  key={idx}
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '0.55rem',
                    padding: '0.7rem 0.85rem',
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
        </div>
      )}
    </div>
    </NotesLayout>
  );
};
