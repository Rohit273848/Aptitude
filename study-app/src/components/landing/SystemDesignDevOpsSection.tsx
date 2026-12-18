import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Container, Server } from 'lucide-react';
import { systemDesignRegistry } from '../../data/systemDesignRegistry';
import { EDITORIAL_EASE, SECTION_VIEWPORT, fadeUpVariants } from './motion';

type StudioMode = 'hld' | 'devops';
type TrafficFlowMode = 'cache-hit' | 'cache-miss' | 'async-write';

const TRAFFIC_FLOWS: Record<
  TrafficFlowMode,
  {
    label: string;
    latency: string;
    summary: string;
    activeNodes: string[];
    activePath: string;
  }
> = {
  'cache-hit': {
    label: 'Read · Cache Hit',
    latency: '~4 ms',
    summary: 'Hot 20% read traffic resolves directly at the Redis cluster without touching primary storage.',
    activeNodes: ['client', 'edge', 'api', 'redis'],
    activePath: 'M 55 88 L 155 88 L 255 88 L 355 44'
  },
  'cache-miss': {
    label: 'Read · Cache Miss',
    latency: '~38 ms',
    summary: 'On a cold key miss, the API service queries a Read Replica and hydrates Redis via Cache-Aside.',
    activeNodes: ['client', 'edge', 'api', 'redis', 'db'],
    activePath: 'M 55 88 L 155 88 L 255 88 L 355 44 L 355 132'
  },
  'async-write': {
    label: 'Write · Event Queue',
    latency: '~14 ms',
    summary: 'Mutations commit to Primary DB and emit events to an async message broker for fan-out workers.',
    activeNodes: ['client', 'edge', 'api', 'db', 'queue'],
    activePath: 'M 55 88 L 155 88 L 255 88 L 355 132 L 455 132'
  }
};

const HLD_FUNDAMENTALS = [
  'Architecture Fundamentals (HLD vs LLD)',
  'Scaling Applications (L4/L7 LB, Stateless)',
  'Database Design (SQL/NoSQL, Sharding)',
  'Caching Tiers & Eviction (LRU/LFU)',
  'Communication Protocols (REST, gRPC, WS)',
  'Distributed Systems (CAP, Consensus, Locks)',
  'Production Systems (Observability, SLOs)',
  'Interview Playbook & 8 Case Studies'
];

export const SystemDesignDevOpsSection: React.FC = () => {
  const [studioMode, setStudioMode] = useState<StudioMode>('hld');
  const [trafficMode, setTrafficMode] = useState<TrafficFlowMode>('cache-hit');

  // Interactive Docker runtime configuration flags
  const [usePortBind, setUsePortBind] = useState(true);
  const [useVolume, setUseVolume] = useState(true);
  const [useBridgeNet, setUseBridgeNet] = useState(true);

  const prefersReducedMotion = useReducedMotion();
  const activeFlow = TRAFFIC_FLOWS[trafficMode];

  const caseStudies = Object.values(systemDesignRegistry).filter(
    item => item.category === 'High-Level Design Case Studies'
  );

  const dockerCommand = [
    'docker run -d --name app-db',
    usePortBind ? '-p 8080:3306' : '',
    useBridgeNet ? '--network app-net' : '',
    useVolume ? '-v pgdata:/var/lib/postgresql/data' : '',
    'postgres:16'
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <section
      id="system-design-devops"
      className="lp-section"
      aria-labelledby="sys-devops-heading"
    >
      <div className="lp-container">
        <motion.div
          className="lp-section-head"
          variants={fadeUpVariants}
          initial={prefersReducedMotion ? 'visible' : 'hidden'}
          whileInView="visible"
          viewport={SECTION_VIEWPORT}
        >
          <div className="lp-eyebrow">
            <span className="lp-eyebrow-rule" aria-hidden="true" />
            <span>Section 07 · System Design &amp; DevOps</span>
          </div>
          <h2 id="sys-devops-heading" className="lp-section-title">
            Understand how <em>production systems scale and ship.</em>
          </h2>
          <p className="lp-section-desc">
            Switch between High-Level Design architecture flows and Docker container runtime internals
            to inspect latency boundaries, caching paths, and container isolation.
          </p>
        </motion.div>

        <div className="lp-arch-shell">
          {/* Workbench Header Bar */}
          <div className="lp-arch-header">
            <div className="lp-mode-group" role="tablist" aria-label="Engineering domain">
              <button
                type="button"
                role="tab"
                aria-selected={studioMode === 'hld'}
                className={`lp-mode-btn ${studioMode === 'hld' ? 'is-active' : ''}`}
                onClick={() => setStudioMode('hld')}
                style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}
              >
                <Server size={13} />
                <span>System Design (HLD)</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={studioMode === 'devops'}
                className={`lp-mode-btn ${studioMode === 'devops' ? 'is-active' : ''}`}
                onClick={() => setStudioMode('devops')}
                style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}
              >
                <Container size={13} />
                <span>DevOps &amp; Containers (Docker)</span>
              </button>
            </div>

            <span className="lp-mono" style={{ fontSize: '0.72rem', color: '#737373' }}>
              {studioMode === 'hld'
                ? '1 Live Foundations Guide · 15 Planned Architecture Modules'
                : 'Complete Docker Master Guide + CLI Builder Live'}
            </span>
          </div>

          <AnimatePresence mode="wait">
            {studioMode === 'hld' ? (
              <motion.div
                key="hld-pane"
                className="lp-arch-canvas-grid"
                initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0 }}
                transition={{ duration: 0.24, ease: EDITORIAL_EASE }}
              >
                {/* Left Interactive Architecture Flow */}
                <div className="lp-arch-diagram-pane">
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.6rem' }}>
                    <div className="lp-mode-group">
                      {(Object.keys(TRAFFIC_FLOWS) as TrafficFlowMode[]).map(key => (
                        <button
                          key={key}
                          type="button"
                          className={`lp-mode-btn ${trafficMode === key ? 'is-active' : ''}`}
                          onClick={() => setTrafficMode(key)}
                        >
                          {TRAFFIC_FLOWS[key].label}
                        </button>
                      ))}
                    </div>
                    <span className="lp-mono" style={{ fontSize: '0.74rem', color: '#4ADE80' }}>
                      Est. Latency: {activeFlow.latency}
                    </span>
                  </div>

                  {/* Interactive System Topology SVG */}
                  <div style={{ padding: '0.75rem 0' }}>
                    <svg viewBox="0 0 510 178" width="100%" height="auto" role="img" aria-label="Distributed system request flow">
                      {/* Static Structural Edges */}
                      <g stroke="rgba(255,255,255,0.14)" strokeWidth="1.2" fill="none">
                        <line x1="55" y1="88" x2="155" y2="88" />
                        <line x1="155" y1="88" x2="255" y2="88" />
                        <path d="M 255 88 L 305 88 L 305 44 L 355 44" />
                        <path d="M 255 88 L 305 88 L 305 132 L 355 132" />
                        <line x1="355" y1="132" x2="455" y2="132" />
                      </g>

                      {/* Active Flow Path & Animated Data Pulse */}
                      <path
                        d={activeFlow.activePath}
                        fill="none"
                        stroke="#8B5CF6"
                        strokeWidth="1.8"
                        strokeDasharray="4 4"
                      />
                      {!prefersReducedMotion && (
                        <circle r="3.4" fill="#F5F5F5">
                          <animateMotion dur="2.1s" repeatCount="indefinite" path={activeFlow.activePath} />
                        </circle>
                      )}

                      {/* Architecture Nodes */}
                      {[
                        { id: 'client', x: 55, y: 88, title: 'Client', sub: 'HTTPS' },
                        { id: 'edge', x: 155, y: 88, title: 'CDN / LB', sub: 'L7 Route' },
                        { id: 'api', x: 255, y: 88, title: 'API Tier', sub: 'Stateless' },
                        { id: 'redis', x: 355, y: 44, title: 'Redis', sub: 'Cache' },
                        { id: 'db', x: 355, y: 132, title: 'Primary DB', sub: 'Sharded' },
                        { id: 'queue', x: 455, y: 132, title: 'Kafka', sub: 'Async' }
                      ].map(node => {
                        const isActive = activeFlow.activeNodes.includes(node.id);
                        return (
                          <g key={node.id} transform={`translate(${node.x}, ${node.y})`}>
                            <rect
                              x="-38"
                              y="-22"
                              width="76"
                              height="44"
                              rx="6"
                              fill={isActive ? '#17171D' : '#111111'}
                              stroke={isActive ? '#8B5CF6' : 'rgba(255,255,255,0.14)'}
                              strokeWidth={isActive ? 1.5 : 1}
                            />
                            <text
                              y="-2"
                              textAnchor="middle"
                              fill={isActive ? '#F5F5F5' : '#A3A3A3'}
                              fontSize="10.5"
                              fontWeight="600"
                              fontFamily="Plus Jakarta Sans, sans-serif"
                            >
                              {node.title}
                            </text>
                            <text
                              y="12"
                              textAnchor="middle"
                              fill={isActive ? '#C4B5FD' : '#52525B'}
                              fontSize="8.5"
                              fontFamily="JetBrains Mono, monospace"
                            >
                              {node.sub}
                            </text>
                          </g>
                        );
                      })}
                    </svg>
                  </div>

                  <div style={{ borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: '0.85rem' }}>
                    <p style={{ fontSize: '0.86rem', color: '#D4D4D8', lineHeight: 1.55 }}>
                      {activeFlow.summary}
                    </p>
                  </div>
                </div>

                {/* Right Pane: HLD Curriculum & Case Studies */}
                <div className="lp-arch-info-pane">
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
                    <div>
                      <div className="lp-mono" style={{ fontSize: '0.68rem', color: '#C4B5FD', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: '0.5rem' }}>
                        Core Architecture Track
                      </div>
                      <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gridTemplateColumns: '1fr', gap: '0.35rem' }}>
                        {HLD_FUNDAMENTALS.map((item, idx) => (
                          <li key={item} style={{ fontSize: '0.82rem', color: idx === 0 ? '#F5F5F5' : '#A3A3A3', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <span className={idx === 0 ? 'lp-dot-ready' : 'lp-dot-planned'} />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div style={{ borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: '0.9rem' }}>
                      <div className="lp-mono" style={{ fontSize: '0.68rem', color: '#737373', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: '0.5rem' }}>
                        8 Scoped Case Studies (Modules 9–16)
                      </div>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                        {caseStudies.map(cs => (
                          <span
                            key={cs.id}
                            className="lp-mono"
                            style={{
                              fontSize: '0.7rem',
                              padding: '0.24rem 0.5rem',
                              border: '1px solid rgba(255,255,255,0.1)',
                              borderRadius: '4px',
                              color: '#A3A3A3',
                              background: '#0C0C0D'
                            }}
                          >
                            {cs.title.replace('Case Studies: Design a ', '')}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem', paddingTop: '0.9rem', borderTop: '1px solid rgba(255,255,255,0.08)' }}>
                    <Link to="/system-design/foundations" className="lp-btn-primary">
                      <span>Open HLD Foundations</span>
                      <ArrowRight size={14} />
                    </Link>
                  </div>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="devops-pane"
                className="lp-arch-canvas-grid"
                initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0 }}
                transition={{ duration: 0.24, ease: EDITORIAL_EASE }}
              >
                {/* Left Interactive Docker Runtime Diagram */}
                <div className="lp-arch-diagram-pane">
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
                    <button
                      type="button"
                      className={`lp-mode-btn ${usePortBind ? 'is-active' : ''}`}
                      onClick={() => setUsePortBind(p => !p)}
                    >
                      -p 8080:3306 (Port Bind)
                    </button>
                    <button
                      type="button"
                      className={`lp-mode-btn ${useBridgeNet ? 'is-active' : ''}`}
                      onClick={() => setUseBridgeNet(p => !p)}
                    >
                      --network app-net (Bridge DNS)
                    </button>
                    <button
                      type="button"
                      className={`lp-mode-btn ${useVolume ? 'is-active' : ''}`}
                      onClick={() => setUseVolume(p => !p)}
                    >
                      -v pgdata (Volume)
                    </button>
                  </div>

                  <div style={{ padding: '0.6rem 0' }}>
                    <svg viewBox="0 0 510 178" width="100%" height="auto" role="img" aria-label="Docker client, daemon, image layers, and runtime architecture">
                      <g stroke="rgba(255,255,255,0.16)" strokeWidth="1.2" fill="none">
                        <line x1="65" y1="88" x2="175" y2="88" />
                        <line x1="175" y1="88" x2="295" y2="88" />
                        <line x1="295" y1="88" x2="415" y2="45" />
                        <line x1="295" y1="88" x2="415" y2="132" />
                      </g>

                      {!prefersReducedMotion && (
                        <circle r="3" fill="#C4B5FD">
                          <animateMotion dur="2.4s" repeatCount="indefinite" path="M 65 88 L 175 88 L 295 88" />
                        </circle>
                      )}

                      {[
                        { x: 65, y: 88, title: 'Docker CLI', sub: 'REST API', active: true },
                        { x: 175, y: 88, title: 'dockerd', sub: 'Daemon', active: true },
                        { x: 295, y: 88, title: 'Container', sub: usePortBind ? ':8080->3306' : 'Isolated', active: true },
                        { x: 415, y: 45, title: 'Bridge Net', sub: useBridgeNet ? 'app-net DNS' : 'Default', active: useBridgeNet },
                        { x: 415, y: 132, title: 'Volume', sub: useVolume ? 'pgdata RW' : 'Ephemeral', active: useVolume }
                      ].map(box => (
                        <g key={box.title} transform={`translate(${box.x}, ${box.y})`}>
                          <rect
                            x="-44"
                            y="-22"
                            width="88"
                            height="44"
                            rx="6"
                            fill={box.active ? '#17171D' : '#101012'}
                            stroke={box.active ? '#8B5CF6' : 'rgba(255,255,255,0.12)'}
                            strokeWidth={box.active ? 1.4 : 1}
                          />
                          <text
                            y="-2"
                            textAnchor="middle"
                            fill={box.active ? '#F5F5F5' : '#737373'}
                            fontSize="10.5"
                            fontWeight="600"
                            fontFamily="Plus Jakarta Sans, sans-serif"
                          >
                            {box.title}
                          </text>
                          <text
                            y="12"
                            textAnchor="middle"
                            fill={box.active ? '#C4B5FD' : '#52525B'}
                            fontSize="8.5"
                            fontFamily="JetBrains Mono, monospace"
                          >
                            {box.sub}
                          </text>
                        </g>
                      ))}
                    </svg>
                  </div>

                  <pre className="lp-stage-preview-code" style={{ margin: 0 }}>
                    <code>$ {dockerCommand}</code>
                  </pre>
                </div>

                {/* Right Pane: Docker Topics Covered */}
                <div className="lp-arch-info-pane">
                  <div>
                    <div className="lp-mono" style={{ fontSize: '0.68rem', color: '#4ADE80', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: '0.5rem' }}>
                      Live Guide · DevOps &amp; Containers
                    </div>
                    <h3 className="lp-serif" style={{ fontSize: '1.75rem', color: '#F5F5F5', lineHeight: 1.12, marginBottom: '0.7rem' }}>
                      Docker Master Guide
                    </h3>
                    <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                      {[
                        'Images vs Containers (Read-Only Layers vs R/W Layer)',
                        'Docker vs Virtual Machines (Shared OS Kernel)',
                        'Docker Client, Daemon Engine & Docker Hub Workflow',
                        'Bridge Networking & Custom DNS Discovery',
                        'Multi-Container Orchestration with Docker Compose',
                        'Named Volumes vs Bind Mounts for Persistence'
                      ].map(item => (
                        <li key={item} style={{ fontSize: '0.83rem', color: '#D4D4D8', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          <span className="lp-dot-ready" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div style={{ paddingTop: '0.9rem', borderTop: '1px solid rgba(255,255,255,0.08)' }}>
                    <Link to="/devops/docker" className="lp-btn-primary">
                      <span>Open Docker Master Guide</span>
                      <ArrowRight size={14} />
                    </Link>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
};
