import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, ChevronLeft, ChevronRight, Pause, Play, RotateCcw } from 'lucide-react';
import { SECTION_VIEWPORT, fadeUpVariants } from './motion';

type TraversalMode = 'inorder' | 'preorder' | 'postorder' | 'bfs';

interface TreeNodePos {
  val: number;
  x: number;
  y: number;
  parent?: number;
}

const TREE_NODES: TreeNodePos[] = [
  { val: 1, x: 220, y: 42 },
  { val: 2, x: 130, y: 112, parent: 1 },
  { val: 3, x: 310, y: 112, parent: 1 },
  { val: 4, x: 80, y: 185, parent: 2 },
  { val: 5, x: 175, y: 185, parent: 2 },
  { val: 6, x: 355, y: 185, parent: 3 }
];

interface TraceStep {
  activeNode: number | null;
  visited: number[];
  structureLabel: string;
  structureItems: string[];
  codeLine: number;
  note: string;
}

const CODE_BY_MODE: Record<TraversalMode, string[]> = {
  inorder: [
    'void inorder(TreeNode node, List<Integer> res) {',
    '    if (node == null) return;',
    '    inorder(node.left, res);   // Visit Left subtree',
    '    res.add(node.val);         // Process Self (Middle)',
    '    inorder(node.right, res);  // Visit Right subtree',
    '}'
  ],
  preorder: [
    'void preorder(TreeNode node, List<Integer> res) {',
    '    if (node == null) return;',
    '    res.add(node.val);         // Process Self (First)',
    '    preorder(node.left, res);  // Visit Left subtree',
    '    preorder(node.right, res); // Visit Right subtree',
    '}'
  ],
  postorder: [
    'void postorder(TreeNode node, List<Integer> res) {',
    '    if (node == null) return;',
    '    postorder(node.left, res); // Visit Left subtree',
    '    postorder(node.right, res);// Visit Right subtree',
    '    res.add(node.val);         // Process Self (Last)',
    '}'
  ],
  bfs: [
    'Queue<TreeNode> q = new LinkedList<>();',
    'q.offer(root);',
    'while (!q.isEmpty()) {',
    '    TreeNode curr = q.poll();',
    '    res.add(curr.val);',
    '    if (curr.left != null) q.offer(curr.left);',
    '    if (curr.right != null) q.offer(curr.right);',
    '}'
  ]
};

const TRACES_BY_MODE: Record<TraversalMode, TraceStep[]> = {
  inorder: [
    { activeNode: 1, visited: [], structureLabel: 'Call Stack', structureItems: ['inorder(1)'], codeLine: 2, note: 'Start at root 1, descend left first.' },
    { activeNode: 2, visited: [], structureLabel: 'Call Stack', structureItems: ['inorder(1)', 'inorder(2)'], codeLine: 2, note: 'At node 2, continue left to node 4.' },
    { activeNode: 4, visited: [4], structureLabel: 'Call Stack', structureItems: ['inorder(1)', 'inorder(2)', 'inorder(4)'], codeLine: 3, note: 'Node 4 left is null -> print 4.' },
    { activeNode: 2, visited: [4, 2], structureLabel: 'Call Stack', structureItems: ['inorder(1)', 'inorder(2)'], codeLine: 3, note: 'Return to node 2 -> print 2, then branch right.' },
    { activeNode: 5, visited: [4, 2, 5], structureLabel: 'Call Stack', structureItems: ['inorder(1)', 'inorder(2)', 'inorder(5)'], codeLine: 3, note: 'Leaf node 5 -> print 5, unwind to root 1.' },
    { activeNode: 1, visited: [4, 2, 5, 1], structureLabel: 'Call Stack', structureItems: ['inorder(1)'], codeLine: 3, note: 'Root 1 left subtree finished -> print 1, go right.' },
    { activeNode: 3, visited: [4, 2, 5, 1, 3], structureLabel: 'Call Stack', structureItems: ['inorder(1)', 'inorder(3)'], codeLine: 3, note: 'Node 3 left is null -> print 3, move to right child 6.' },
    { activeNode: 6, visited: [4, 2, 5, 1, 3, 6], structureLabel: 'Call Stack', structureItems: ['inorder(1)', 'inorder(3)', 'inorder(6)'], codeLine: 3, note: 'Leaf 6 printed -> traversal complete.' }
  ],
  preorder: [
    { activeNode: 1, visited: [1], structureLabel: 'Call Stack', structureItems: ['preorder(1)'], codeLine: 2, note: 'Print root 1 immediately before visiting children.' },
    { activeNode: 2, visited: [1, 2], structureLabel: 'Call Stack', structureItems: ['preorder(1)', 'preorder(2)'], codeLine: 2, note: 'Descend left -> print 2 first.' },
    { activeNode: 4, visited: [1, 2, 4], structureLabel: 'Call Stack', structureItems: ['preorder(1)', 'preorder(2)', 'preorder(4)'], codeLine: 2, note: 'Descend left -> print leaf 4.' },
    { activeNode: 5, visited: [1, 2, 4, 5], structureLabel: 'Call Stack', structureItems: ['preorder(1)', 'preorder(2)', 'preorder(5)'], codeLine: 2, note: 'Backtrack to 2, take right -> print 5.' },
    { activeNode: 3, visited: [1, 2, 4, 5, 3], structureLabel: 'Call Stack', structureItems: ['preorder(1)', 'preorder(3)'], codeLine: 2, note: 'Unwind to root 1, visit right -> print 3.' },
    { activeNode: 6, visited: [1, 2, 4, 5, 3, 6], structureLabel: 'Call Stack', structureItems: ['preorder(1)', 'preorder(3)', 'preorder(6)'], codeLine: 2, note: 'Visit right child of 3 -> print 6.' }
  ],
  postorder: [
    { activeNode: 1, visited: [], structureLabel: 'Call Stack', structureItems: ['postorder(1)'], codeLine: 2, note: 'Defer root 1 until both subtrees finish.' },
    { activeNode: 4, visited: [4], structureLabel: 'Call Stack', structureItems: ['postorder(1)', 'postorder(2)', 'postorder(4)'], codeLine: 4, note: 'Leftmost leaf 4 finishes both children -> print 4.' },
    { activeNode: 5, visited: [4, 5], structureLabel: 'Call Stack', structureItems: ['postorder(1)', 'postorder(2)', 'postorder(5)'], codeLine: 4, note: 'Right child 5 of node 2 finishes -> print 5.' },
    { activeNode: 2, visited: [4, 5, 2], structureLabel: 'Call Stack', structureItems: ['postorder(1)', 'postorder(2)'], codeLine: 4, note: 'Both children of 2 done -> print 2.' },
    { activeNode: 6, visited: [4, 5, 2, 6], structureLabel: 'Call Stack', structureItems: ['postorder(1)', 'postorder(3)', 'postorder(6)'], codeLine: 4, note: 'Explore right branch -> leaf 6 prints first.' },
    { activeNode: 3, visited: [4, 5, 2, 6, 3], structureLabel: 'Call Stack', structureItems: ['postorder(1)', 'postorder(3)'], codeLine: 4, note: 'Node 3 subtree finished -> print 3.' },
    { activeNode: 1, visited: [4, 5, 2, 6, 3, 1], structureLabel: 'Call Stack', structureItems: ['postorder(1)'], codeLine: 4, note: 'Root 1 prints last after all descendants.' }
  ],
  bfs: [
    { activeNode: 1, visited: [], structureLabel: 'FIFO Queue', structureItems: ['1'], codeLine: 1, note: 'Enqueue root 1 at Level 0.' },
    { activeNode: 1, visited: [1], structureLabel: 'FIFO Queue', structureItems: ['2', '3'], codeLine: 5, note: 'Poll 1, print 1, enqueue children 2 and 3.' },
    { activeNode: 2, visited: [1, 2], structureLabel: 'FIFO Queue', structureItems: ['3', '4', '5'], codeLine: 5, note: 'Poll 2, print 2, enqueue children 4 and 5.' },
    { activeNode: 3, visited: [1, 2, 3], structureLabel: 'FIFO Queue', structureItems: ['4', '5', '6'], codeLine: 6, note: 'Poll 3, print 3, enqueue right child 6.' },
    { activeNode: 4, visited: [1, 2, 3, 4], structureLabel: 'FIFO Queue', structureItems: ['5', '6'], codeLine: 4, note: 'Poll leaf 4, print 4 (Level 2).' },
    { activeNode: 5, visited: [1, 2, 3, 4, 5], structureLabel: 'FIFO Queue', structureItems: ['6'], codeLine: 4, note: 'Poll leaf 5, print 5.' },
    { activeNode: 6, visited: [1, 2, 3, 4, 5, 6], structureLabel: 'FIFO Queue', structureItems: ['empty'], codeLine: 4, note: 'Poll 6, queue empty -> BFS complete.' }
  ]
};

interface DSACurriculumTile {
  title: string;
  status: 'ready' | 'needed';
  meta: string;
  route?: string;
}

const DSA_CURRICULUM_TILES: DSACurriculumTile[] = [
  { title: 'Programming Fundamentals', status: 'needed', meta: 'Memory & Big-O' },
  { title: 'Arrays & Strings', status: 'needed', meta: 'Two Pointers · Sliding Window' },
  { title: 'Searching & Sorting', status: 'needed', meta: 'Binary Search · Merge/Quick' },
  { title: 'Recursion & Backtracking', status: 'needed', meta: 'Subsets · N-Queens' },
  { title: 'Linked Lists', status: 'needed', meta: 'In-place Reversal · Floyd' },
  { title: 'Stacks & Queues', status: 'needed', meta: 'Monotonic Stack · Deque' },
  { title: 'Binary Trees (9 Parts)', status: 'ready', meta: '9 Live Guides · Traversals to LCA', route: '/dsa/trees-introduction' },
  { title: 'Binary Search Trees', status: 'ready', meta: 'Live Guide · LC 98 & 235', route: '/dsa/binary-search-trees' },
  { title: 'Graphs', status: 'needed', meta: 'BFS/DFS · Dijkstra · DSU' },
  { title: 'Greedy Algorithms', status: 'ready', meta: 'Live Dry-Run Visualizer', route: '/dsa/greedy-algorithms' },
  { title: 'Dynamic Programming', status: 'needed', meta: 'Knapsack · LCS · LIS' }
];

export const TechnicalPrepSection: React.FC = () => {
  const [mode, setMode] = useState<TraversalMode>('inorder');
  const [stepIdx, setStepIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const sectionRef = useRef<HTMLElement>(null);
  const prefersReducedMotion = useReducedMotion();

  const steps = TRACES_BY_MODE[mode];
  const currentStep = steps[stepIdx] || steps[0];
  const codeLines = CODE_BY_MODE[mode];

  // Pause autoplay when scrolled offscreen or reduced motion is preferred
  useEffect(() => {
    if (prefersReducedMotion) {
      setIsPlaying(false);
      return;
    }

    const section = sectionRef.current;
    if (!section) return;

    let visible = false;
    const observer = new IntersectionObserver(
      entries => {
        visible = entries[0]?.isIntersecting ?? false;
      },
      { threshold: 0.2 }
    );
    observer.observe(section);

    const timer = window.setInterval(() => {
      if (!isPlaying || !visible) return;
      setStepIdx(prev => (prev + 1) % steps.length);
    }, 1500);

    return () => {
      observer.disconnect();
      window.clearInterval(timer);
    };
  }, [isPlaying, steps.length, prefersReducedMotion]);

  const handleModeChange = (nextMode: TraversalMode) => {
    setMode(nextMode);
    setStepIdx(0);
  };

  const nodePositions = useMemo(() => {
    const map = new Map<number, TreeNodePos>();
    TREE_NODES.forEach(n => map.set(n.val, n));
    return map;
  }, []);

  return (
    <section
      id="technical-prep"
      ref={sectionRef}
      className="lp-section"
      aria-labelledby="dsa-heading"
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
            <span>Section 06 · DSA &amp; Technical Preparation</span>
          </div>
          <h2 id="dsa-heading" className="lp-section-title">
            Algorithms traced step by step, <em>not memorized blindly.</em>
          </h2>
          <p className="lp-section-desc">
            Step through tree traversals and watch the call stack or FIFO queue mutate alongside
            the exact Java line executing—directly aligned with our 9-part Binary Trees series.
          </p>
        </motion.div>

        <div className="lp-dsa-split">
          {/* Left: Interactive Binary Tree SVG */}
          <div className="lp-dsa-stage">
            <div className="lp-dsa-controls">
              <div className="lp-mode-group" role="tablist" aria-label="Traversal mode">
                {(
                  [
                    { id: 'inorder', label: 'Inorder (DFS)' },
                    { id: 'preorder', label: 'Preorder' },
                    { id: 'postorder', label: 'Postorder' },
                    { id: 'bfs', label: 'Level Order (BFS)' }
                  ] as const
                ).map(item => (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={mode === item.id}
                    className={`lp-mode-btn ${mode === item.id ? 'is-active' : ''}`}
                    onClick={() => handleModeChange(item.id)}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                <button
                  type="button"
                  className="lp-mode-btn"
                  onClick={() => {
                    setIsPlaying(false);
                    setStepIdx(prev => Math.max(0, prev - 1));
                  }}
                  aria-label="Previous step"
                  title="Previous step"
                >
                  <ChevronLeft size={14} />
                </button>
                <button
                  type="button"
                  className="lp-mode-btn"
                  onClick={() => setIsPlaying(prev => !prev)}
                  aria-label={isPlaying ? 'Pause traversal' : 'Play traversal'}
                >
                  {isPlaying ? <Pause size={14} /> : <Play size={14} />}
                </button>
                <button
                  type="button"
                  className="lp-mode-btn"
                  onClick={() => {
                    setIsPlaying(false);
                    setStepIdx(prev => Math.min(steps.length - 1, prev + 1));
                  }}
                  aria-label="Next step"
                  title="Next step"
                >
                  <ChevronRight size={14} />
                </button>
                <button
                  type="button"
                  className="lp-mode-btn"
                  onClick={() => {
                    setIsPlaying(false);
                    setStepIdx(0);
                  }}
                  aria-label="Reset traversal"
                  title="Reset"
                >
                  <RotateCcw size={14} />
                </button>
              </div>
            </div>

            {/* Interactive SVG Binary Tree */}
            <div style={{ display: 'flex', justifyContent: 'center', padding: '0.35rem 0' }}>
              <svg
                viewBox="0 0 440 225"
                style={{ width: '100%', maxWidth: '460px', height: 'auto' }}
                role="img"
                aria-label="Interactive binary tree traversal visualization"
              >
                {/* Edges */}
                {TREE_NODES.map(node => {
                  if (!node.parent) return null;
                  const parentPos = nodePositions.get(node.parent);
                  if (!parentPos) return null;
                  const isActiveEdge =
                    currentStep.activeNode === node.val ||
                    (currentStep.visited.includes(node.val) &&
                      currentStep.visited.includes(node.parent));
                  return (
                    <line
                      key={`edge-${node.parent}-${node.val}`}
                      x1={parentPos.x}
                      y1={parentPos.y}
                      x2={node.x}
                      y2={node.y}
                      stroke={isActiveEdge ? 'rgba(139, 92, 246, 0.75)' : 'rgba(255,255,255,0.14)'}
                      strokeWidth={isActiveEdge ? 1.8 : 1.2}
                    />
                  );
                })}

                {/* Nodes */}
                {TREE_NODES.map(node => {
                  const isCurrent = currentStep.activeNode === node.val;
                  const visitOrder = currentStep.visited.indexOf(node.val);
                  const isVisited = visitOrder !== -1;

                  return (
                    <g key={node.val} transform={`translate(${node.x}, ${node.y})`}>
                      <circle
                        r={isCurrent ? 22 : 19}
                        fill={
                          isCurrent
                            ? 'rgba(139, 92, 246, 0.25)'
                            : isVisited
                            ? '#1B1B20'
                            : '#111111'
                        }
                        stroke={
                          isCurrent
                            ? '#8B5CF6'
                            : isVisited
                            ? 'rgba(255,255,255,0.38)'
                            : 'rgba(255,255,255,0.14)'
                        }
                        strokeWidth={isCurrent ? 2 : 1.2}
                      />
                      <text
                        dy="4"
                        textAnchor="middle"
                        fill="#F5F5F5"
                        fontSize="13"
                        fontWeight="600"
                        fontFamily="JetBrains Mono, monospace"
                      >
                        {node.val}
                      </text>
                      {isVisited && (
                        <g transform="translate(17, -15)">
                          <circle r="8.5" fill="#171717" stroke="rgba(139, 92, 246, 0.65)" strokeWidth="1" />
                          <text
                            dy="3"
                            textAnchor="middle"
                            fill="#C4B5FD"
                            fontSize="9"
                            fontFamily="JetBrains Mono, monospace"
                          >
                            {visitOrder + 1}
                          </text>
                        </g>
                      )}
                    </g>
                  );
                })}
              </svg>
            </div>

            {/* Output Sequence & Step Caption */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', paddingTop: '0.85rem', borderTop: '1px solid rgba(255,255,255,0.08)' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem' }}>
                <span className="lp-mono" style={{ fontSize: '0.73rem', color: '#A3A3A3' }}>
                  Output: [
                  <strong style={{ color: '#F5F5F5' }}>
                    {currentStep.visited.length > 0 ? currentStep.visited.join(', ') : '—'}
                  </strong>
                  ]
                </span>
                <span className="lp-mono" style={{ fontSize: '0.72rem', color: '#737373' }}>
                  Step {stepIdx + 1} / {steps.length}
                </span>
              </div>
              <p style={{ fontSize: '0.86rem', color: '#D4D4D8' }}>{currentStep.note}</p>
            </div>
          </div>

          {/* Right: Synchronized Code Execution & Stack/Queue State */}
          <div className="lp-code-tracer">
            <div>
              <div className="lp-preview-chrome">
                <span>
                  {mode === 'bfs' ? 'LevelOrderBFS.java' : 'TreeTraversals.java'}
                </span>
                <span style={{ color: '#C4B5FD' }}>
                  {mode === 'bfs' ? 'Time O(N) · Space O(W)' : 'Time O(N) · Space O(H)'}
                </span>
              </div>

              <div style={{ padding: '0.9rem 0' }}>
                {codeLines.map((line, idx) => {
                  const active = currentStep.codeLine === idx;
                  return (
                    <div
                      key={idx}
                      className={`lp-code-line ${active ? 'is-highlighted' : ''}`}
                    >
                      <span style={{ color: '#52525B', minWidth: '18px', userSelect: 'none' }}>
                        {idx + 1}
                      </span>
                      <span>{line}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div style={{ padding: '1rem 1.15rem', borderTop: '1px solid rgba(255,255,255,0.08)', background: '#111114', display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              <div>
                <div className="lp-mono" style={{ fontSize: '0.68rem', color: '#737373', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.45rem' }}>
                  Active {currentStep.structureLabel}
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                  {currentStep.structureItems.map((item, i) => (
                    <span
                      key={`${item}-${i}`}
                      className="lp-mono"
                      style={{
                        fontSize: '0.74rem',
                        padding: '0.24rem 0.55rem',
                        borderRadius: '4px',
                        border: '1px solid rgba(139, 92, 246, 0.32)',
                        background: 'rgba(139, 92, 246, 0.1)',
                        color: '#E4E4E7'
                      }}
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
                <Link to="/dsa/tree-traversals" className="lp-btn-quiet" style={{ color: '#F5F5F5' }}>
                  <span>Study Full Traversal Notes</span>
                  <ArrowRight size={13} />
                </Link>
                <Link to="/dsa/greedy-algorithms" className="lp-btn-quiet">
                  <span>Greedy Dry-Run Lab</span>
                  <ArrowRight size={13} />
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Full DSA Syllabus Matrix */}
        <div className="lp-dsa-topics-strip" aria-label="DSA curriculum coverage">
          {DSA_CURRICULUM_TILES.map(tile => {
            const isReady = tile.status === 'ready' && tile.route;
            if (isReady && tile.route) {
              return (
                <Link key={tile.title} to={tile.route} className="lp-dsa-topic-cell">
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem' }}>
                    <span style={{ fontSize: '0.9rem', fontWeight: 600, color: '#F5F5F5' }}>
                      {tile.title}
                    </span>
                    <span className="lp-dot-ready" title="Notes Ready" />
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem' }}>
                    <span className="lp-mono" style={{ fontSize: '0.7rem', color: '#A3A3A3' }}>
                      {tile.meta}
                    </span>
                    <ArrowRight size={12} color="#737373" />
                  </div>
                </Link>
              );
            }

            return (
              <div key={tile.title} className="lp-dsa-topic-cell">
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem' }}>
                  <span style={{ fontSize: '0.9rem', fontWeight: 500, color: '#A3A3A3' }}>
                    {tile.title}
                  </span>
                  <span className="lp-dot-planned" title="Planned in Syllabus" />
                </div>
                <span className="lp-mono" style={{ fontSize: '0.7rem', color: '#52525B' }}>
                  {tile.meta} · Planned
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
