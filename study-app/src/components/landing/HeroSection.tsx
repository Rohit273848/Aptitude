import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { MagneticButton } from './MagneticButton';
import { EDITORIAL_EASE, maskLineVariants } from './motion';
import { PlatformStatsSummary } from '../../data/landingData';

interface HeroSectionProps {
  stats: PlatformStatsSummary;
  completedReadyCount: number;
  onExplorePaths: () => void;
}

interface DomainPreviewNode {
  id: 'aptitude' | 'dsa' | 'hld' | 'devops' | 'sql';
  label: string;
  tag: string;
  statusLabel: string;
  isReady: boolean;
  title: string;
  meta: string;
  codePreview: string;
  route: string;
  cx: number;
  cy: number;
}

const DOMAIN_NODES: DomainPreviewNode[] = [
  {
    id: 'aptitude',
    label: 'Aptitude',
    tag: 'FOUNDATION',
    statusLabel: '7 live modules',
    isReady: true,
    title: 'Profit & Loss — Golden Ratio MP / CP',
    meta: '13 master formulas · 13 worked examples',
    codePreview: `MP / CP = (100 + Profit%) / (100 - Discount%)\n// Skip intermediate Selling Price calculation\n// e.g. D = 20%, P = 20% => MP : CP = 120 : 80 = 3 : 2`,
    route: '/aptitude/profit-and-loss',
    cx: 82,
    cy: 42
  },
  {
    id: 'dsa',
    label: 'DSA',
    tag: 'CORE CODING',
    statusLabel: '11 live modules',
    isReady: true,
    title: 'Trees 02 — Inorder Traversal (L -> Self -> R)',
    meta: 'Time O(N) · Call Stack Space O(H)',
    codePreview: `void inorder(TreeNode node, List<Integer> res) {\n    if (node == null) return;\n    inorder(node.left, res);   // 1. Left\n    res.add(node.val);         // 2. Self\n    inorder(node.right, res);  // 3. Right\n}`,
    route: '/dsa/tree-traversals',
    cx: 190,
    cy: 28
  },
  {
    id: 'hld',
    label: 'System Design',
    tag: 'ARCHITECTURE',
    statusLabel: '1 live + 15 scoped',
    isReady: true,
    title: 'HLD Foundations — Availability & Scale',
    meta: '9 architectural pillars · SBI vs Instagram matrix',
    codePreview: `Client -> Edge CDN -> L7 Load Balancer\n       -> App Service Cluster -> Redis (80/20 Hit)\n       -> Primary DB + Async Event Queue`,
    route: '/system-design/foundations',
    cx: 312,
    cy: 38
  },
  {
    id: 'devops',
    label: 'DevOps',
    tag: 'CONTAINERS',
    statusLabel: 'Live master guide',
    isReady: true,
    title: 'Docker — Client, Daemon & Layered Images',
    meta: 'CLI lifecycle · Compose YAML · Bridge DNS',
    codePreview: `docker run -d --name app-db \\\n  -p 8080:3306 --network app-net \\\n  -v pgdata:/var/lib/postgresql/data postgres:16`,
    route: '/devops/docker',
    cx: 416,
    cy: 56
  },
  {
    id: 'sql',
    label: 'SQL',
    tag: 'DATABASES',
    statusLabel: '18 planned modules',
    isReady: false,
    title: 'Window Functions & Analytical SQL Blueprint',
    meta: 'Syllabus scoped · Practice drills cataloged',
    codePreview: `-- Curriculum Module 10 (Notes Planned)\nSELECT dept, emp_name, salary,\n  DENSE_RANK() OVER (PARTITION BY dept ORDER BY salary DESC)\nFROM employees;`,
    route: '/platform',
    cx: 252,
    cy: 132
  }
];

export const HeroSection: React.FC<HeroSectionProps> = ({
  stats,
  completedReadyCount,
  onExplorePaths
}) => {
  const [activeNodeId, setActiveNodeId] = useState<DomainPreviewNode['id']>('dsa');
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();

  const activeNode = DOMAIN_NODES.find(n => n.id === activeNodeId) || DOMAIN_NODES[1];

  // Subtle Popcorn-inspired dotted orbital canvas field (pauses when offscreen or reduced motion)
  useEffect(() => {
    const canvas = canvasRef.current;
    const stage = stageRef.current;
    if (!canvas || !stage) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    let isVisible = true;
    let phase = 0;

    const resize = () => {
      const rect = stage.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const observer = new IntersectionObserver(
      entries => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 }
    );
    observer.observe(stage);

    const renderFrame = () => {
      const width = stage.clientWidth;
      const height = stage.clientHeight;
      ctx.clearRect(0, 0, width, height);

      const cx = width * 0.54;
      const cy = height * 0.38;
      const radius = Math.min(width, height) * 0.44;
      const rows = 14;
      const cols = 22;

      for (let r = 0; r <= rows; r++) {
        const lat = (r / rows - 0.5) * Math.PI;
        const cosLat = Math.cos(lat);
        const y = cy + Math.sin(lat) * radius * 0.85;

        for (let c = 0; c < cols; c++) {
          const lon = (c / cols) * Math.PI * 2 + phase;
          const z = Math.sin(lon) * cosLat;
          if (z < -0.15) continue;

          const x = cx + Math.cos(lon) * cosLat * radius;
          const alpha = Math.max(0.04, Math.min(0.32, (z + 0.25) * 0.26));

          ctx.fillStyle = `rgba(245, 245, 245, ${alpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(x, y, z > 0.5 ? 1.25 : 0.9, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      if (!prefersReducedMotion && isVisible) {
        phase += 0.0022;
        animId = window.requestAnimationFrame(renderFrame);
      }
    };

    renderFrame();

    return () => {
      window.removeEventListener('resize', resize);
      observer.disconnect();
      if (animId) window.cancelAnimationFrame(animId);
    };
  }, [prefersReducedMotion]);

  return (
    <section id="hero" className="lp-hero" aria-label="Introduction">
      <div className="lp-container">
        <div className="lp-hero-grid">
          {/* Left Editorial Column */}
          <div className="lp-hero-copy">
            <motion.div
              className="lp-eyebrow"
              initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: EDITORIAL_EASE }}
            >
              <span className="lp-eyebrow-rule" aria-hidden="true" />
              <span>Placement Preparation Workspace</span>
            </motion.div>

            <h1 className="lp-hero-title">
              <span className="lp-hero-line-mask">
                <motion.span
                  style={{ display: 'block' }}
                  variants={maskLineVariants}
                  initial={prefersReducedMotion ? 'visible' : 'hidden'}
                  animate="visible"
                  custom={0.05}
                >
                  Prepare with purpose.
                </motion.span>
              </span>
              <span className="lp-hero-line-mask">
                <motion.span
                  style={{ display: 'block' }}
                  variants={maskLineVariants}
                  initial={prefersReducedMotion ? 'visible' : 'hidden'}
                  animate="visible"
                  custom={0.14}
                >
                  <em>Build skills</em> that get you hired.
                </motion.span>
              </span>
            </h1>

            <motion.p
              className="lp-hero-subtitle"
              initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.22, ease: EDITORIAL_EASE }}
            >
              One focused platform for aptitude, DSA, system design, SQL, and the technical
              skills that matter in placement preparation.
            </motion.p>

            <motion.div
              className="lp-hero-ctas"
              initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.3, ease: EDITORIAL_EASE }}
            >
              <MagneticButton className="lp-btn-primary" onClick={onExplorePaths}>
                <span>Explore Learning Paths</span>
                <ArrowRight size={15} aria-hidden="true" />
              </MagneticButton>

              <Link to="/platform" className="lp-btn-secondary">
                <span>Explore the Platform</span>
              </Link>
            </motion.div>

            {/* Show real completion progress ONLY when actual localStorage progress exists */}
            {completedReadyCount > 0 && (
              <motion.div
                className="lp-hero-progress-strip"
                initial={prefersReducedMotion ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.38, duration: 0.45 }}
              >
                <CheckCircle2 size={14} color="#22C55E" aria-hidden="true" />
                <span>
                  Local study progress: {completedReadyCount} / {stats.readyTopicsCount} live modules completed
                </span>
                <Link
                  to="/platform"
                  style={{ color: '#C4B5FD', textDecoration: 'none', marginLeft: '0.35rem' }}
                >
                  Resume →
                </Link>
              </motion.div>
            )}
          </div>

          {/* Right Interactive Syllabus Topology & Live Preview Stage */}
          <motion.div
            ref={stageRef}
            className="lp-hero-stage"
            initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.68, delay: 0.16, ease: EDITORIAL_EASE }}
          >
            <canvas ref={canvasRef} className="lp-hero-canvas" aria-hidden="true" />

            <div>
              <div className="lp-stage-topbar">
                <span className="lp-stage-title">Syllabus Topology · Live Index</span>
                <span className="lp-mono" style={{ fontSize: '0.7rem', color: '#A3A3A3' }}>
                  {stats.readyTopicsCount} live / {stats.totalTopics} topics
                </span>
              </div>

              {/* Interactive Domain Selector Nodes */}
              <div className="lp-stage-nodes-row" role="tablist" aria-label="Preview learning domain">
                {DOMAIN_NODES.map(node => {
                  const isActive = node.id === activeNode.id;
                  return (
                    <button
                      key={node.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      className={`lp-node-pill ${isActive ? 'is-active' : ''}`}
                      onClick={() => setActiveNodeId(node.id)}
                      onMouseEnter={() => setActiveNodeId(node.id)}
                    >
                      <span className="lp-node-dot" aria-hidden="true" />
                      <span>{node.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Technical Vector Network Connecting Core Platform to Active Domain */}
              <div className="lp-stage-svg-wrap" aria-hidden="true">
                <svg viewBox="0 0 500 155" width="100%" height="100%" preserveAspectRatio="xMidYMid meet">
                  <defs>
                    <linearGradient id="lp-edge-active" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="rgba(139, 92, 246, 0.25)" />
                      <stop offset="50%" stopColor="rgba(139, 92, 246, 0.9)" />
                      <stop offset="100%" stopColor="rgba(245, 245, 245, 0.85)" />
                    </linearGradient>
                  </defs>

                  {/* Hairline edges from central kernel (250, 86) */}
                  {DOMAIN_NODES.map(node => {
                    const isActive = node.id === activeNode.id;
                    const pathD = `M 250 86 Q ${(250 + node.cx) / 2} ${(86 + node.cy) / 2 - 14} ${node.cx} ${node.cy}`;
                    return (
                      <g key={node.id}>
                        <path
                          d={pathD}
                          fill="none"
                          stroke={isActive ? 'url(#lp-edge-active)' : 'rgba(255,255,255,0.12)'}
                          strokeWidth={isActive ? 1.5 : 1}
                          strokeDasharray={node.isReady ? undefined : '3 4'}
                        />
                        {isActive && !prefersReducedMotion && (
                          <circle r="2.8" fill="#C4B5FD">
                            <animateMotion dur="2.2s" repeatCount="indefinite" path={pathD} />
                          </circle>
                        )}
                      </g>
                    );
                  })}

                  {/* Central Platform Kernel */}
                  <g transform="translate(250, 86)">
                    <circle r="19" fill="#111111" stroke="rgba(255,255,255,0.22)" strokeWidth="1" />
                    <circle r="5" fill="#8B5CF6" />
                    <text
                      y="33"
                      textAnchor="middle"
                      fill="#737373"
                      fontSize="9"
                      fontFamily="JetBrains Mono, monospace"
                      letterSpacing="0.08em"
                    >
                      CORE CURRICULUM
                    </text>
                  </g>

                  {/* Domain Nodes */}
                  {DOMAIN_NODES.map(node => {
                    const isActive = node.id === activeNode.id;
                    return (
                      <g
                        key={node.id}
                        transform={`translate(${node.cx}, ${node.cy})`}
                        style={{ cursor: 'pointer' }}
                        onClick={() => setActiveNodeId(node.id)}
                      >
                        <circle
                          r={isActive ? 13 : 9}
                          fill={isActive ? 'rgba(139, 92, 246, 0.18)' : '#141414'}
                          stroke={isActive ? '#8B5CF6' : 'rgba(255,255,255,0.22)'}
                          strokeWidth="1"
                        />
                        <circle
                          r="3.2"
                          fill={isActive ? '#F5F5F5' : node.isReady ? '#A3A3A3' : '#52525B'}
                        />
                        <text
                          y={node.cy > 100 ? -16 : -15}
                          textAnchor="middle"
                          fill={isActive ? '#F5F5F5' : '#737373'}
                          fontSize="10"
                          fontFamily="JetBrains Mono, monospace"
                        >
                          {node.label}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>
            </div>

            {/* Live Material Snippet Preview */}
            <AnimatePresence mode="wait">
              <motion.div
                key={activeNode.id}
                className="lp-stage-preview-card"
                initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
                transition={{ duration: 0.24, ease: EDITORIAL_EASE }}
              >
                <div className="lp-stage-preview-head">
                  <div>
                    <div className="lp-mono" style={{ fontSize: '0.66rem', color: '#8B5CF6', letterSpacing: '0.06em' }}>
                      {activeNode.tag} · {activeNode.statusLabel}
                    </div>
                    <div style={{ fontSize: '0.9rem', fontWeight: 600, color: '#F5F5F5', marginTop: '0.15rem' }}>
                      {activeNode.title}
                    </div>
                  </div>
                  <Link
                    to={activeNode.route}
                    className="lp-mono"
                    style={{
                      fontSize: '0.72rem',
                      color: '#F5F5F5',
                      textDecoration: 'none',
                      padding: '0.3rem 0.6rem',
                      border: '1px solid rgba(255,255,255,0.14)',
                      borderRadius: '4px',
                      whiteSpace: 'nowrap'
                    }}
                  >
                    {activeNode.isReady ? 'Open Note →' : 'View Scope →'}
                  </Link>
                </div>

                <pre className="lp-stage-preview-code">
                  <code>{activeNode.codePreview}</code>
                </pre>

                <div className="lp-mono" style={{ fontSize: '0.7rem', color: '#737373' }}>
                  {activeNode.meta}
                </div>
              </motion.div>
            </AnimatePresence>
          </motion.div>
        </div>

        {/* Bottom 3-Pillar Editorial Rhythm */}
        <motion.div
          className="lp-hero-pillars"
          initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.36, ease: EDITORIAL_EASE }}
        >
          <div className="lp-hero-pillar">
            <div className="lp-hero-pillar-title">
              Structured <span>Aptitude</span>
            </div>
            <div className="lp-hero-pillar-rule" />
            <p className="lp-hero-pillar-desc">
              7 live numerical ability modules with KaTeX formula sheets, LCM efficiency workflows, and worked examples.
            </p>
          </div>

          <div className="lp-hero-pillar">
            <div className="lp-hero-pillar-title">
              Visualized <span>Algorithms</span>
            </div>
            <div className="lp-hero-pillar-rule" />
            <p className="lp-hero-pillar-desc">
              11 live DSA guides spanning Binary Trees, BST, and Greedy paradigms with Java templates and dry-run traces.
            </p>
          </div>

          <div className="lp-hero-pillar">
            <div className="lp-hero-pillar-title">
              Engineering <span>Systems</span>
            </div>
            <div className="lp-hero-pillar-rule" />
            <p className="lp-hero-pillar-desc">
              System Design foundations, Docker container internals, and an 18-module SQL curriculum scoped for interviews.
            </p>
          </div>
        </motion.div>
      </div>
    </section>
  );
};
