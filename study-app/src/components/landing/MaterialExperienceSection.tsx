import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Check, Copy, ChevronDown, ChevronUp } from 'lucide-react';
import { EDITORIAL_EASE, SECTION_VIEWPORT, fadeUpVariants } from './motion';

interface MaterialTab {
  id: 'formulas' | 'examples' | 'code' | 'architecture';
  title: string;
  desc: string;
  fileLabel: string;
  route: string;
  routeLabel: string;
}

const MATERIAL_TABS: MaterialTab[] = [
  {
    id: 'formulas',
    title: 'Formulas & Mental Shortcuts',
    desc: 'Structured KaTeX identities, reciprocal tables, and copyable equation blocks built for rapid timed recall.',
    fileLabel: 'Aptitude / Profit,Loss&Discount.md · 13 Formulas',
    route: '/aptitude/profit-and-loss',
    routeLabel: 'Open Profit & Loss Guide'
  },
  {
    id: 'examples',
    title: 'Step-by-Step Worked Examples',
    desc: 'Clear multi-step derivations using LCM unit methods and invariant checks—with revealable final solutions.',
    fileLabel: 'Aptitude / Work & Time · 3-Step LCM Workflow',
    route: '/aptitude/work-and-time',
    routeLabel: 'Open Work & Time Guide'
  },
  {
    id: 'code',
    title: 'Programming Code & Complexity',
    desc: 'Production-ready Java templates paired with intuition analogies, call stack traces, and tight Big-O bounds.',
    fileLabel: 'DSA / Trees_03_Level_Order_Traversal.md · LC 102',
    route: '/dsa/level-order-traversal',
    routeLabel: 'Open Level Order BFS Guide'
  },
  {
    id: 'architecture',
    title: 'System Design & Interview Prep',
    desc: 'High-Level Design trade-off matrices, availability nines, and Docker runtime guides grounded in real infrastructure.',
    fileLabel: 'SystemDesign / Foundations.md · 9 Core Pillars',
    route: '/system-design/foundations',
    routeLabel: 'Open HLD Foundations'
  }
];

export const MaterialExperienceSection: React.FC = () => {
  const [activeTabId, setActiveTabId] = useState<MaterialTab['id']>('formulas');
  const [showSolutionSteps, setShowSolutionSteps] = useState(true);
  const [copiedCode, setCopiedCode] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  const activeTab = MATERIAL_TABS.find(t => t.id === activeTabId) || MATERIAL_TABS[0];

  const handleCopySnippet = (text: string) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 1800);
    });
  };

  return (
    <section
      id="learning-material"
      className="lp-section"
      aria-labelledby="material-heading"
    >
      <div className="lp-container">
        <div className="lp-material-grid">
          {/* Left Narrative & Tab Switcher */}
          <div>
            <motion.div
              className="lp-section-head"
              style={{ marginBottom: '2rem' }}
              variants={fadeUpVariants}
              initial={prefersReducedMotion ? 'visible' : 'hidden'}
              whileInView="visible"
              viewport={SECTION_VIEWPORT}
            >
              <div className="lp-eyebrow">
                <span className="lp-eyebrow-rule" aria-hidden="true" />
                <span>Section 05 · Learning Material Experience</span>
              </div>
              <h2 id="material-heading" className="lp-section-title">
                What you actually study <em>inside every guide.</em>
              </h2>
              <p className="lp-section-desc">
                No surface-level summaries. Each live module combines structured intuition,
                mathematical identities, worked derivations, runnable code patterns, and interview heuristics.
              </p>
            </motion.div>

            <div className="lp-material-tabs" role="tablist" aria-label="Learning material format">
              {MATERIAL_TABS.map((tab, idx) => {
                const isActive = tab.id === activeTab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    className={`lp-material-tab ${isActive ? 'is-active' : ''}`}
                    onClick={() => setActiveTabId(tab.id)}
                  >
                    <div>
                      <div className="lp-material-tab-title">
                        <span className="lp-mono" style={{ fontSize: '0.72rem', color: isActive ? '#8B5CF6' : '#52525B', marginRight: '0.65rem' }}>
                          0{idx + 1}
                        </span>
                        {tab.title}
                      </div>
                      <div className="lp-material-tab-desc">{tab.desc}</div>
                    </div>
                    <ArrowRight
                      size={15}
                      color={isActive ? '#F5F5F5' : '#52525B'}
                      style={{ flexShrink: 0, marginTop: '0.25rem' }}
                    />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Animated Product Preview */}
          <div className="lp-preview-window">
            <div className="lp-preview-chrome">
              <span>{activeTab.fileLabel}</span>
              <span style={{ color: '#4ADE80' }}>LIVE CONTENT</span>
            </div>

            <div className="lp-preview-body">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeTab.id}
                  initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
                  transition={{ duration: 0.26, ease: EDITORIAL_EASE }}
                  style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem' }}
                >
                  {activeTab.id === 'formulas' && (
                    <>
                      <div style={{ border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', padding: '1rem', background: '#0B0B0C' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.6rem' }}>
                          <span className="lp-mono" style={{ fontSize: '0.72rem', color: '#C4B5FD' }}>
                            GOLDEN RATIO IDENTITY · BYPASS SELLING PRICE
                          </span>
                          <button
                            type="button"
                            className="lp-mono"
                            onClick={() => handleCopySnippet('MP / CP = (100 + P%) / (100 - D%)')}
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '0.35rem',
                              background: 'rgba(255,255,255,0.04)',
                              border: '1px solid rgba(255,255,255,0.1)',
                              borderRadius: '4px',
                              padding: '0.25rem 0.5rem',
                              color: '#D4D4D8',
                              fontSize: '0.7rem',
                              cursor: 'pointer'
                            }}
                          >
                            {copiedCode ? <Check size={12} color="#4ADE80" /> : <Copy size={12} />}
                            {copiedCode ? 'Copied' : 'Copy'}
                          </button>
                        </div>
                        <div className="lp-mono" style={{ fontSize: '1.08rem', color: '#F5F5F5', padding: '0.75rem', background: '#141416', borderRadius: '6px', textAlign: 'center', border: '1px solid rgba(255,255,255,0.06)' }}>
                          MP / CP = (100 + P%) / (100 − D%)
                        </div>
                        <p style={{ fontSize: '0.84rem', color: '#A3A3A3', marginTop: '0.7rem', lineHeight: 1.55 }}>
                          Directly relates Marked Price and Cost Price when both Discount % and Profit % are given—eliminating intermediate SP calculation.
                        </p>
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.65rem' }}>
                        {[
                          { frac: '1 / 6', pct: '16.67%', dec: '0.1667' },
                          { frac: '1 / 8', pct: '12.5%', dec: '0.125' },
                          { frac: '1 / 9', pct: '11.11%', dec: '0.1111' }
                        ].map(item => (
                          <div key={item.frac} style={{ padding: '0.75rem', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '6px', background: '#0D0D0F' }}>
                            <div className="lp-mono" style={{ fontSize: '0.85rem', color: '#F5F5F5' }}>{item.frac}</div>
                            <div className="lp-mono" style={{ fontSize: '0.74rem', color: '#C4B5FD', marginTop: '0.15rem' }}>{item.pct}</div>
                            <div className="lp-mono" style={{ fontSize: '0.68rem', color: '#737373' }}>{item.dec}</div>
                          </div>
                        ))}
                      </div>
                    </>
                  )}

                  {activeTab.id === 'examples' && (
                    <div style={{ border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', padding: '1rem', background: '#0B0B0C', display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                        <span className="lp-mono" style={{ fontSize: '0.72rem', color: '#C4B5FD' }}>
                          WORKED EXAMPLE · 3-STEP LCM METHOD
                        </span>
                        <button
                          type="button"
                          onClick={() => setShowSolutionSteps(prev => !prev)}
                          className="lp-mono"
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.3rem',
                            background: 'transparent',
                            border: '1px solid rgba(255,255,255,0.12)',
                            borderRadius: '4px',
                            padding: '0.24rem 0.5rem',
                            color: '#D4D4D8',
                            fontSize: '0.7rem',
                            cursor: 'pointer'
                          }}
                        >
                          {showSolutionSteps ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
                          {showSolutionSteps ? 'Hide Steps' : 'Reveal Steps'}
                        </button>
                      </div>

                      <p style={{ fontSize: '0.88rem', color: '#F5F5F5', lineHeight: 1.55 }}>
                        A can complete a job in 12 days and B in 18 days. Working together, how many days will they take?
                      </p>

                      {showSolutionSteps && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem', paddingTop: '0.5rem', borderTop: '1px solid rgba(255,255,255,0.08)' }}>
                          <div className="lp-mono" style={{ fontSize: '0.78rem', color: '#A3A3A3' }}>
                            Step 1 · Assume Total Work = LCM(12, 18) = <strong style={{ color: '#F5F5F5' }}>36 units</strong>
                          </div>
                          <div className="lp-mono" style={{ fontSize: '0.78rem', color: '#A3A3A3' }}>
                            Step 2 · Efficiencies: A = 36/12 = <strong style={{ color: '#F5F5F5' }}>3 u/day</strong>, B = 36/18 = <strong style={{ color: '#F5F5F5' }}>2 u/day</strong>
                          </div>
                          <div className="lp-mono" style={{ fontSize: '0.78rem', color: '#4ADE80' }}>
                            Step 3 · Combined Time = 36 / (3 + 2) = 7.2 days (7 days 4.8 hrs)
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {activeTab.id === 'code' && (
                    <div style={{ border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', overflow: 'hidden', background: '#0B0B0C' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.65rem 0.9rem', borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
                        <span className="lp-mono" style={{ fontSize: '0.72rem', color: '#C4B5FD' }}>
                          LevelOrderTemplate.java · Time O(N) · Space O(W)
                        </span>
                        <button
                          type="button"
                          className="lp-mono"
                          onClick={() =>
                            handleCopySnippet(
                              `int levelSize = q.size();\nfor (int i = 0; i < levelSize; i++) {\n  TreeNode curr = q.poll();\n  level.add(curr.val);\n}`
                            )
                          }
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.3rem',
                            background: 'transparent',
                            border: '1px solid rgba(255,255,255,0.12)',
                            borderRadius: '4px',
                            padding: '0.2rem 0.45rem',
                            color: '#D4D4D8',
                            fontSize: '0.68rem',
                            cursor: 'pointer'
                          }}
                        >
                          {copiedCode ? <Check size={11} color="#4ADE80" /> : <Copy size={11} />}
                          {copiedCode ? 'Copied' : 'Copy'}
                        </button>
                      </div>
                      <pre className="lp-mono" style={{ padding: '0.95rem', fontSize: '0.76rem', lineHeight: 1.6, color: '#E4E4E7', overflowX: 'auto', margin: 0 }}>
{`Queue<TreeNode> q = new LinkedList<>();
q.offer(root);
while (!q.isEmpty()) {
    int levelSize = q.size(); // Snapshot generation
    List<Integer> level = new ArrayList<>();
    for (int i = 0; i < levelSize; i++) {
        TreeNode curr = q.poll();
        level.add(curr.val);
        if (curr.left != null) q.offer(curr.left);
        if (curr.right != null) q.offer(curr.right);
    }
    ans.add(level);
}`}
                      </pre>
                    </div>
                  )}

                  {activeTab.id === 'architecture' && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
                      <div style={{ padding: '0.95rem', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', background: '#0B0B0C' }}>
                        <div className="lp-mono" style={{ fontSize: '0.7rem', color: '#C4B5FD', marginBottom: '0.4rem' }}>
                          TRADE-OFF MATRIX · BANKING (SBI) VS SOCIAL FEED (INSTAGRAM)
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', fontSize: '0.82rem', color: '#A3A3A3' }}>
                          <div style={{ padding: '0.65rem', background: '#141416', borderRadius: '6px' }}>
                            <strong style={{ color: '#F5F5F5', display: 'block', marginBottom: '0.25rem' }}>SBI Ledger</strong>
                            Strict Consistency (CP) · Zero double-spend tolerance
                          </div>
                          <div style={{ padding: '0.65rem', background: '#141416', borderRadius: '6px' }}>
                            <strong style={{ color: '#F5F5F5', display: 'block', marginBottom: '0.25rem' }}>Instagram Feed</strong>
                            High Availability (AP) · Sub-100ms eventual sync
                          </div>
                        </div>
                      </div>

                      <div style={{ padding: '0.85rem 0.95rem', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '8px', background: '#0B0B0C', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span className="lp-mono" style={{ fontSize: '0.75rem', color: '#D4D4D8' }}>
                          99.99% Availability SLA
                        </span>
                        <span className="lp-mono" style={{ fontSize: '0.75rem', color: '#737373' }}>
                          ≤ 52.6 mins downtime / year
                        </span>
                      </div>
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>

              {/* Preview Footer Action */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem', paddingTop: '0.85rem', borderTop: '1px solid rgba(255,255,255,0.08)' }}>
                <span className="lp-mono" style={{ fontSize: '0.72rem', color: '#737373' }}>
                  Route: {activeTab.route}
                </span>
                <Link to={activeTab.route} className="lp-btn-primary">
                  <span>{activeTab.routeLabel}</span>
                  <ArrowRight size={14} />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
