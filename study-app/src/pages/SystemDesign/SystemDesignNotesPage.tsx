import React, { useState, useCallback } from 'react';
import { getSystemDesignTopicById } from '../../data/systemDesignRegistry';
import { MarkdownRenderer } from '../../components/dsa/MarkdownRenderer';
import { TOCItem } from '../../components/dsa/TableOfContents';
import { NotesLayout } from '../../components/notes/NotesLayout';
import {
  Server,
  Layers,
  Zap,
  FileText,
  Copy,
  Check,
  Clock,
  Compass,
  Scale
} from 'lucide-react';

interface SystemDesignNotesPageProps {
  topicId: string;
  isCompleted: boolean;
  onToggleComplete: () => void;
  onGoHome?: () => void;
}

export const SystemDesignNotesPage: React.FC<SystemDesignNotesPageProps> = ({
  topicId,
  isCompleted,
  onToggleComplete,
  onGoHome
}) => {
  const topic = getSystemDesignTopicById(topicId);
  const [viewMode, setViewMode] = useState<'architecture' | 'markdown'>('markdown');
  const [copied, setCopied] = useState(false);
  const [tocItems, setTocItems] = useState<TOCItem[]>([]);

  const handleTOCParsed = useCallback((items: TOCItem[]) => {
    setTocItems(items);
  }, []);

  // Dynamic capacity estimator state for interactive practice
  const [dauMillions, setDauMillions] = useState<number>(100);
  const [readWriteRatio, setReadWriteRatio] = useState<number>(100);
  const [avgPayloadBytes, setAvgPayloadBytes] = useState<number>(600);

  // Computed metrics
  const writeQps = Math.round((dauMillions * 1000000) / 86400);
  const readQps = writeQps * readWriteRatio;
  const peakReadQps = readQps * 2;
  const dailyStorageGb = ((dauMillions * 1000000 * avgPayloadBytes) / (1024 * 1024 * 1024)).toFixed(2);
  const fiveYearStorageTb = ((parseFloat(dailyStorageGb) * 365 * 5) / 1024).toFixed(2);
  const cacheMemoryGb = ((dauMillions * 1000000 * readWriteRatio * 0.2 * avgPayloadBytes) / (1024 * 1024 * 1024)).toFixed(2);

  if (!topic) {
    return (
      <div style={{ padding: '3rem', textAlign: 'center', background: 'var(--bg-surface)', borderRadius: 'var(--radius-lg)' }}>
        <Server size={42} color="var(--secondary-accent)" style={{ margin: '0 auto 1rem' }} />
        <h3>System Design Topic Not Found</h3>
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

  const fallbackMarkdown = `---
id: "${topic.id}"
title: "${topic.title}"
slug: "${topic.slug}"
category: "${topic.category}"
difficulty: "${topic.difficulty}"
estimatedTime: "${topic.estimatedTime}"
summary: "${topic.summary}"
---

# ${topic.title}

> **System Design Revision Notes** for technical architecture rounds (Google, Meta, Amazon, Microsoft, TCS Digital/Prime). Follows the standard 5-step interview blueprint: Requirements, Estimations, API Design, Data Modeling, High-Level Architecture, and Deep-Dive Scalability.

## 1. Requirements Clarification & System Scope
### Functional Requirements
- Core capability: High-throughput ingestion and retrieval with low latency.
- Data persistence with durability guarantees and zero message loss.

### Non-Functional Requirements
- **High Availability**: $99.99\\%$ uptime with active-active multi-region failover.
- **Latency**: Sub-$50\\text{ ms}$ response time for critical read paths.
- **Scalability**: Seamless horizontal scaling to absorb $10\\times$ peak bursts.

---

## 2. Back-of-the-Envelope Capacity Estimations
$$
\\Large
\\boxed{\\text{Write QPS} = \\frac{100\\text{ Million}}{86,400\\text{ s}} \\approx 1,160\\text{ QPS}}
$$

$$
\\Large
\\boxed{\\text{Read QPS} = 1,160 \\times 100 \\approx 116,000\\text{ QPS}}
$$

---

## 3. High-Level Architecture Flow
\`\`\`mermaid
flowchart TD
  Client([User Client]) --> DNS[Route 53 DNS]
  DNS --> CDN[Cloudflare CDN]
  CDN --> LB[Load Balancer]
  LB --> API[App Service Cluster]
  API <--> Cache[(Redis Cluster)]
  API --> DB[(Distributed Primary Database)]
\`\`\`

---

## 4. Key Trade-Off Matrix
| Approach | Pros | Cons | Decision |
| :--- | :--- | :--- | :--- |
| **SQL (RDBMS)** | ACID compliance, rich query joins | Hard to horizontally shard | Secondary / Ledger |
| **NoSQL (Key-Value)** | Sub-millisecond latency, easy horizontal scale | Eventual consistency, no joins | Primary Read/Write Tier |
`;

  const copyMarkdown = () => {
    navigator.clipboard.writeText(topic.markdownContent || fallbackMarkdown).then(() => {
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
            <span>Study Notes {hasNotes ? '' : '(Template)'}</span>
          </button>
          <button
            type="button"
            className={`pf-tool-btn ${viewMode === 'architecture' ? 'is-active' : ''}`}
            onClick={() => setViewMode('architecture')}
          >
            <Layers size={13} />
            <span>Blueprint &amp; Estimator</span>
          </button>
        </>
      }
      toolbarRight={
        <button type="button" className="pf-tool-btn" onClick={copyMarkdown} title="Copy markdown content">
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
              <Server size={12} /> System Design (HLD) &bull; {topic.category}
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

      {/* High-Level Scale Metrics Bar (for case studies) */}
      {topic.scaleMetrics && (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
            gap: '0.75rem',
            marginBottom: '1.75rem'
          }}
        >
          {topic.scaleMetrics.dau && (
            <div style={{ background: 'var(--bg-secondary)', padding: '0.9rem 1rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-card)' }}>
              <div style={{ fontSize: '0.7rem', fontFamily: 'var(--font-mono)', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Target Scale</div>
              <div style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--accent-text)', marginTop: '0.2rem' }}>{topic.scaleMetrics.dau} DAU</div>
            </div>
          )}
          {topic.scaleMetrics.readWriteRatio && (
            <div style={{ background: 'var(--bg-secondary)', padding: '0.9rem 1rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-card)' }}>
              <div style={{ fontSize: '0.7rem', fontFamily: 'var(--font-mono)', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Read/Write Ratio</div>
              <div style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-main)', marginTop: '0.2rem' }}>{topic.scaleMetrics.readWriteRatio}</div>
            </div>
          )}
          {topic.scaleMetrics.writeQps && (
            <div style={{ background: 'var(--bg-secondary)', padding: '0.9rem 1rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-card)' }}>
              <div style={{ fontSize: '0.7rem', fontFamily: 'var(--font-mono)', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Write QPS</div>
              <div style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-main)', marginTop: '0.2rem' }}>{topic.scaleMetrics.writeQps}</div>
            </div>
          )}
          {topic.scaleMetrics.readQps && (
            <div style={{ background: 'var(--bg-secondary)', padding: '0.9rem 1rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-card)' }}>
              <div style={{ fontSize: '0.7rem', fontFamily: 'var(--font-mono)', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Read QPS</div>
              <div style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-main)', marginTop: '0.2rem' }}>{topic.scaleMetrics.readQps}</div>
            </div>
          )}
          {topic.scaleMetrics.fiveYearStorage && (
            <div style={{ background: 'var(--bg-secondary)', padding: '0.9rem 1rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-card)' }}>
              <div style={{ fontSize: '0.7rem', fontFamily: 'var(--font-mono)', color: 'var(--text-muted)', textTransform: 'uppercase' }}>5-Year Storage</div>
              <div style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-main)', marginTop: '0.2rem' }}>{topic.scaleMetrics.fiveYearStorage}</div>
            </div>
          )}
        </div>
      )}

      {/* Main View Mode Body */}
      {viewMode === 'architecture' ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
          {/* Key Syllabus Coverage Checklist */}
          <div style={{ background: 'var(--bg-secondary)', padding: '1.4rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-card)' }}>
            <h3 style={{ fontSize: '1.08rem', fontWeight: 650, color: 'var(--text-main)', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Compass size={17} color="var(--primary-action)" /> Core Concepts &amp; Architecture Modules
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

          {/* Interactive Back-of-the-Envelope Capacity Estimator */}
          <div style={{ background: 'var(--bg-secondary)', padding: '1.5rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-card)' }}>
            <div style={{ marginBottom: '1.25rem' }}>
              <h3 style={{ fontSize: '1.08rem', fontWeight: 650, color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Zap size={17} color="var(--primary-action)" /> Interactive Back-of-the-Envelope Capacity Estimator
              </h3>
              <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', marginTop: '0.2rem' }}>
                Adjust live parameters to test throughput, storage, and Redis caching demands.
              </p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '1rem', marginBottom: '1.25rem' }}>
              <div style={{ background: 'var(--bg-surface)', padding: '0.9rem 1rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-subtle)' }}>
                <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '0.55rem' }}>
                  Daily Active Users (DAU): <strong style={{ color: 'var(--text-main)' }}>{dauMillions}M</strong>
                </label>
                <input
                  type="range"
                  min="5"
                  max="500"
                  step="5"
                  value={dauMillions}
                  onChange={e => setDauMillions(Number(e.target.value))}
                />
              </div>

              <div style={{ background: 'var(--bg-surface)', padding: '0.9rem 1rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-subtle)' }}>
                <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '0.55rem' }}>
                  Read-to-Write Ratio: <strong style={{ color: 'var(--text-main)' }}>{readWriteRatio} : 1</strong>
                </label>
                <input
                  type="range"
                  min="1"
                  max="200"
                  step="1"
                  value={readWriteRatio}
                  onChange={e => setReadWriteRatio(Number(e.target.value))}
                />
              </div>

              <div style={{ background: 'var(--bg-surface)', padding: '0.9rem 1rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-subtle)' }}>
                <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '0.55rem' }}>
                  Avg Payload Size: <strong style={{ color: 'var(--text-main)' }}>{avgPayloadBytes} Bytes</strong>
                </label>
                <input
                  type="range"
                  min="100"
                  max="5000"
                  step="100"
                  value={avgPayloadBytes}
                  onChange={e => setAvgPayloadBytes(Number(e.target.value))}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '0.8rem' }}>
              <div style={{ padding: '0.9rem 1rem', borderRadius: 'var(--radius-sm)', background: 'var(--bg-surface)', border: '1px solid var(--border-subtle)', borderLeft: '3px solid var(--primary-action)' }}>
                <div style={{ fontSize: '0.68rem', fontFamily: 'var(--font-mono)', color: 'var(--text-muted)' }}>WRITE QPS</div>
                <div style={{ fontSize: '1.3rem', fontWeight: 700, color: 'var(--text-main)', marginTop: '0.2rem' }}>
                  {writeQps.toLocaleString()} <span style={{ fontSize: '0.75rem', fontWeight: 500, color: 'var(--text-muted)' }}>QPS</span>
                </div>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>{dauMillions}M / 86,400s</div>
              </div>

              <div style={{ padding: '0.9rem 1rem', borderRadius: 'var(--radius-sm)', background: 'var(--bg-surface)', border: '1px solid var(--border-subtle)', borderLeft: '3px solid var(--status-ready-text)' }}>
                <div style={{ fontSize: '0.68rem', fontFamily: 'var(--font-mono)', color: 'var(--text-muted)' }}>READ QPS (AVG / PEAK)</div>
                <div style={{ fontSize: '1.3rem', fontWeight: 700, color: 'var(--text-main)', marginTop: '0.2rem' }}>
                  {readQps.toLocaleString()} <span style={{ fontSize: '0.75rem', fontWeight: 500, color: 'var(--text-muted)' }}>QPS</span>
                </div>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>Peak (~2x): {peakReadQps.toLocaleString()} QPS</div>
              </div>

              <div style={{ padding: '0.9rem 1rem', borderRadius: 'var(--radius-sm)', background: 'var(--bg-surface)', border: '1px solid var(--border-subtle)', borderLeft: '3px solid var(--border-strong)' }}>
                <div style={{ fontSize: '0.68rem', fontFamily: 'var(--font-mono)', color: 'var(--text-muted)' }}>5-YEAR STORAGE</div>
                <div style={{ fontSize: '1.3rem', fontWeight: 700, color: 'var(--text-main)', marginTop: '0.2rem' }}>
                  {fiveYearStorageTb} <span style={{ fontSize: '0.75rem', fontWeight: 500, color: 'var(--text-muted)' }}>TB</span>
                </div>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>{dailyStorageGb} GB / day</div>
              </div>

              <div style={{ padding: '0.9rem 1rem', borderRadius: 'var(--radius-sm)', background: 'var(--bg-surface)', border: '1px solid var(--border-subtle)', borderLeft: '3px solid var(--accent-text)' }}>
                <div style={{ fontSize: '0.68rem', fontFamily: 'var(--font-mono)', color: 'var(--text-muted)' }}>REDIS CACHE (80/20)</div>
                <div style={{ fontSize: '1.3rem', fontWeight: 700, color: 'var(--accent-text)', marginTop: '0.2rem' }}>
                  {cacheMemoryGb} <span style={{ fontSize: '0.75rem', fontWeight: 500, color: 'var(--text-muted)' }}>GB</span>
                </div>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>20% read volume buffer</div>
              </div>
            </div>
          </div>

          {/* Standard 5-Step System Design Interview Framework */}
          <div style={{ background: 'var(--bg-secondary)', padding: '1.5rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-card)' }}>
            <h3 style={{ fontSize: '1.08rem', fontWeight: 650, color: 'var(--text-main)', marginBottom: '1.1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Scale size={17} color="var(--primary-action)" /> The 5-Step System Design Interview Blueprint
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: '0.85rem' }}>
              {[
                { step: 'Step 1 (3–5 Mins)', title: 'Scope & Requirements', desc: 'Clarify Functional (APIs, actions) vs Non-Functional requirements (Availability, Latency, Consistency).' },
                { step: 'Step 2 (5 Mins)', title: 'Capacity Estimations', desc: 'Derive Write QPS, Read QPS, peak multipliers, 5-year storage, bandwidth, and Redis RAM (80/20).' },
                { step: 'Step 3 (10–12 Mins)', title: 'High-Level Architecture', desc: 'Sketch client flow: DNS -> CDN -> Load Balancer -> API Gateway -> Stateless Services -> Cache -> DB.' },
                { step: 'Step 4 (15 Mins)', title: 'Deep-Dive Components', desc: 'Zero in on Base62 vs hashing, token bucket atomicity, WebSocket pools, spatial indexing, or idempotency.' },
                { step: 'Step 5 (5 Mins)', title: 'Bottlenecks & Scale', desc: 'Address Single Points of Failure, replication lag, cache stampedes, partition rebalancing, and telemetry.' }
              ].map(s => (
                <div key={s.step} style={{ padding: '0.95rem', borderRadius: 'var(--radius-sm)', background: 'var(--bg-surface)', border: '1px solid var(--border-subtle)' }}>
                  <div style={{ fontSize: '0.68rem', fontFamily: 'var(--font-mono)', fontWeight: 600, color: 'var(--accent-text)', textTransform: 'uppercase' }}>{s.step}</div>
                  <div style={{ fontSize: '0.94rem', fontWeight: 650, color: 'var(--text-main)', marginTop: '0.2rem' }}>{s.title}</div>
                  <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: '0.35rem', lineHeight: 1.55 }}>{s.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div>
          <MarkdownRenderer content={topic.markdownContent || fallbackMarkdown} onTOCParsed={handleTOCParsed} />
        </div>
      )}
    </div>
    </NotesLayout>
  );
};

