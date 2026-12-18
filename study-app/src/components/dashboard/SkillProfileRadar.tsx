import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  ChevronDown,
  ChevronUp,
  GitCompare,
  Info,
  Layers,
  ShieldCheck
} from 'lucide-react';
import {
  DomainAnalyticsMetrics,
  DomainId,
  MASTERY_ACCURACY_THRESHOLD
} from '../../utils/dashboardCalculations';

export type RadarLensMode = 'coverage' | 'mastery' | 'compare';

interface SkillProfileRadarProps {
  domains: DomainAnalyticsMetrics[];
  selectedDomainId: DomainId;
  onSelectDomain: (domainId: DomainId) => void;
  onExploreDomainInMap: (domainId: DomainId) => void;
  hasAnyQuizResults: boolean;
}

const CX = 230;
const CY = 192;
const MAX_R = 114;
const RING_LEVELS = [20, 40, 60, 80, 100];

function polarToCartesian(angleDeg: number, radius: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: Number((CX + Math.cos(rad) * radius).toFixed(2)),
    y: Number((CY + Math.sin(rad) * radius).toFixed(2))
  };
}

function buildPolygonPoints(values: number[]): string {
  const count = values.length;
  return values
    .map((val, idx) => {
      const clamped = Math.max(0, Math.min(100, val));
      // Keep minimum visual pin at 3% so 0% vertices meet neatly without collapsing center lines
      const r = clamped === 0 ? 3 : (clamped / 100) * MAX_R;
      const pt = polarToCartesian((360 / count) * idx, r);
      return `${pt.x},${pt.y}`;
    })
    .join(' ');
}

export const SkillProfileRadar: React.FC<SkillProfileRadarProps> = ({
  domains,
  selectedDomainId,
  onSelectDomain,
  onExploreDomainInMap,
  hasAnyQuizResults
}) => {
  const prefersReducedMotion = useReducedMotion();
  const [lensMode, setLensMode] = useState<RadarLensMode>(
    hasAnyQuizResults ? 'mastery' : 'coverage'
  );
  const [hoveredDomainId, setHoveredDomainId] = useState<DomainId | null>(null);
  const [showMethodology, setShowMethodology] = useState(false);

  const [compareLeftId, setCompareLeftId] = useState<DomainId>('domain-foundation');
  const [compareRightId, setCompareRightId] = useState<DomainId>('domain-dsa');

  const activeDomain = useMemo(() => {
    const targetId = hoveredDomainId || selectedDomainId;
    return domains.find(d => d.id === targetId) || domains[0];
  }, [domains, hoveredDomainId, selectedDomainId]);

  const compareLeft = useMemo(
    () => domains.find(d => d.id === compareLeftId) || domains[0],
    [domains, compareLeftId]
  );
  const compareRight = useMemo(
    () => domains.find(d => d.id === compareRightId) || domains[2] || domains[1],
    [domains, compareRightId]
  );

  const coverageValues = useMemo(
    () => domains.map(d => d.liveCoveragePct),
    [domains]
  );

  const performanceValues = useMemo(
    () => domains.map(d => d.practicePerformancePct ?? 0),
    [domains]
  );

  const masteryValues = useMemo(
    () => domains.map(d => d.masteryPct ?? 0),
    [domains]
  );

  const primaryPolygonPoints = useMemo(() => {
    if (lensMode === 'coverage') return buildPolygonPoints(coverageValues);
    if (lensMode === 'mastery') {
      return buildPolygonPoints(hasAnyQuizResults ? masteryValues : coverageValues);
    }
    return buildPolygonPoints(coverageValues);
  }, [lensMode, coverageValues, masteryValues, hasAnyQuizResults]);

  const secondaryPolygonPoints = useMemo(() => {
    if (lensMode === 'mastery' && hasAnyQuizResults) {
      return buildPolygonPoints(performanceValues);
    }
    if (lensMode === 'compare' && hasAnyQuizResults) {
      return buildPolygonPoints(performanceValues);
    }
    return null;
  }, [lensMode, hasAnyQuizResults, performanceValues]);

  const coverageReferencePoints = useMemo(() => {
    if (lensMode === 'mastery' && hasAnyQuizResults) {
      return buildPolygonPoints(coverageValues);
    }
    return null;
  }, [lensMode, hasAnyQuizResults, coverageValues]);

  const activeAxisIndex = domains.findIndex(d => d.id === activeDomain.id);

  // Determine label anchor position for each of the 6 vertices
  const getLabelCoords = (idx: number, total: number) => {
    const angle = (360 / total) * idx;
    const pt = polarToCartesian(angle, MAX_R + 28);
    let textAnchor: 'middle' | 'start' | 'end' = 'middle';
    if (angle > 15 && angle < 165) textAnchor = 'start';
    else if (angle > 195 && angle < 345) textAnchor = 'end';
    return { ...pt, textAnchor, angle };
  };

  return (
    <section className="sd-panel" aria-labelledby="skill-profile-heading">
      {/* Header Row */}
      <div className="sd-panel-head">
        <div className="sd-panel-title-wrap">
          <div className="sd-eyebrow-row">
            <span className="pf-section-eyebrow">Section B · Skill Profile</span>
            <span className={`sd-mode-pill ${hasAnyQuizResults ? 'has-evidence' : 'coverage-only'}`}>
              {hasAnyQuizResults
                ? 'Assessment Evidence Active'
                : 'Transparent Coverage Profile (No Quiz Scores Yet)'}
            </span>
          </div>
          <h2 id="skill-profile-heading" className="pf-section-heading">
            Domain Readiness &amp; Proficiency Map
          </h2>
          <p className="sd-panel-sub">
            {hasAnyQuizResults
              ? 'Distinguishes syllabus notes coverage from verified practice quiz performance and mastery.'
              : 'No quiz performance data has been recorded yet. Displaying real syllabus coverage across domains instead of simulated scores.'}
          </p>
        </div>

        {/* Lens Switcher */}
        <div className="sd-segmented-control" role="tablist" aria-label="Skill profile metric view">
          <button
            type="button"
            role="tab"
            aria-selected={lensMode === 'coverage'}
            className={`sd-seg-btn ${lensMode === 'coverage' ? 'is-active' : ''}`}
            onClick={() => setLensMode('coverage')}
          >
            <Layers size={13} aria-hidden="true" />
            <span>Coverage</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={lensMode === 'mastery'}
            className={`sd-seg-btn ${lensMode === 'mastery' ? 'is-active' : ''}`}
            onClick={() => setLensMode('mastery')}
          >
            <ShieldCheck size={13} aria-hidden="true" />
            <span>Mastery &amp; Practice</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={lensMode === 'compare'}
            className={`sd-seg-btn ${lensMode === 'compare' ? 'is-active' : ''}`}
            onClick={() => setLensMode('compare')}
          >
            <GitCompare size={13} aria-hidden="true" />
            <span>Compare</span>
          </button>
        </div>
      </div>

      {/* Main Split Grid: Radar Left + Inspector Right */}
      <div className="sd-radar-grid">
        {/* LEFT: Interactive SVG Radar */}
        <div className="sd-radar-stage">
          {/* Transparent warning banner when Mastery lens selected without quiz data */}
          {lensMode === 'mastery' && !hasAnyQuizResults && (
            <div className="sd-honesty-banner">
              <Info size={14} aria-hidden="true" />
              <span>
                No assessment scores saved yet. Showing dashed coverage outline — take any{' '}
                <Link to="/aptitude/number-system-lcm-hcf" className="sd-inline-link">
                  Numerical Ability quiz
                </Link>{' '}
                to unlock Demonstrated Mastery scoring.
              </span>
            </div>
          )}

          <div className="sd-svg-container">
            <svg
              viewBox="0 0 460 388"
              className="sd-radar-svg"
              role="img"
              aria-label="Interactive 6-domain placement skill radar chart"
            >
              {/* Concentric Polygon Rings */}
              {RING_LEVELS.map(level => {
                const pts = domains
                  .map((_, idx) => {
                    const p = polarToCartesian((360 / domains.length) * idx, (level / 100) * MAX_R);
                    return `${p.x},${p.y}`;
                  })
                  .join(' ');
                const labelPos = polarToCartesian(0, (level / 100) * MAX_R);
                return (
                  <g key={level}>
                    <polygon
                      points={pts}
                      fill="none"
                      stroke="var(--border-subtle)"
                      strokeWidth={level === 100 ? 1.2 : 0.85}
                      strokeDasharray={level === 100 ? undefined : '2 3'}
                    />
                    <text
                      x={labelPos.x + 4}
                      y={labelPos.y - 3}
                      className="sd-radar-tick"
                    >
                      {level}%
                    </text>
                  </g>
                );
              })}

              {/* Radial Axis Spokes */}
              {domains.map((dom, idx) => {
                const outer = polarToCartesian((360 / domains.length) * idx, MAX_R);
                const isActive = idx === activeAxisIndex;
                return (
                  <line
                    key={dom.id}
                    x1={CX}
                    y1={CY}
                    x2={outer.x}
                    y2={outer.y}
                    stroke={isActive ? 'var(--primary-action)' : 'var(--border-subtle)'}
                    strokeOpacity={isActive ? 0.65 : 1}
                    strokeWidth={isActive ? 1.4 : 0.9}
                  />
                );
              })}

              {/* Optional Reference Coverage Dashed Outline in Mastery mode */}
              {coverageReferencePoints && (
                <motion.polygon
                  points={coverageReferencePoints}
                  fill="rgba(56, 189, 248, 0.04)"
                  stroke="#38BDF8"
                  strokeOpacity={0.55}
                  strokeWidth={1.3}
                  strokeDasharray="4 3"
                  initial={false}
                  animate={{ points: coverageReferencePoints }}
                  transition={
                    prefersReducedMotion
                      ? { duration: 0 }
                      : { duration: 0.35, ease: [0.22, 1, 0.36, 1] }
                  }
                />
              )}

              {/* Secondary Polygon (Practice Performance in Mastery/Compare mode) */}
              {secondaryPolygonPoints && (
                <motion.polygon
                  points={secondaryPolygonPoints}
                  fill="rgba(56, 189, 248, 0.12)"
                  stroke="#38BDF8"
                  strokeWidth={1.75}
                  initial={false}
                  animate={{ points: secondaryPolygonPoints }}
                  transition={
                    prefersReducedMotion
                      ? { duration: 0 }
                      : { duration: 0.38, ease: [0.22, 1, 0.36, 1] }
                  }
                />
              )}

              {/* Primary Data Polygon */}
              <motion.polygon
                points={primaryPolygonPoints}
                fill={
                  lensMode === 'mastery' && !hasAnyQuizResults
                    ? 'rgba(139, 92, 246, 0.08)'
                    : 'rgba(139, 92, 246, 0.20)'
                }
                stroke="#8B5CF6"
                strokeWidth={2}
                strokeDasharray={
                  lensMode === 'mastery' && !hasAnyQuizResults ? '5 4' : undefined
                }
                initial={false}
                animate={{ points: primaryPolygonPoints }}
                transition={
                  prefersReducedMotion
                    ? { duration: 0 }
                    : { duration: 0.4, ease: [0.22, 1, 0.36, 1] }
                }
              />

              {/* Interactive Vertices & Axis Labels */}
              {domains.map((dom, idx) => {
                const primaryVal =
                  lensMode === 'mastery' && hasAnyQuizResults
                    ? dom.masteryPct ?? 0
                    : dom.liveCoveragePct;
                const r = primaryVal === 0 ? 3 : (Math.min(100, primaryVal) / 100) * MAX_R;
                const pt = polarToCartesian((360 / domains.length) * idx, r);
                const labelPt = getLabelCoords(idx, domains.length);
                const isSelected = selectedDomainId === dom.id;
                const isHovered = hoveredDomainId === dom.id;
                const isHighlighted = isSelected || isHovered;

                const subStatText =
                  lensMode === 'mastery'
                    ? dom.practicePerformancePct !== null
                      ? `${dom.practicePerformancePct}% quiz`
                      : 'no quiz'
                    : `${dom.completedTopics}/${dom.availableTopics} live`;

                return (
                  <g
                    key={dom.id}
                    className="sd-radar-axis-node"
                    role="button"
                    tabIndex={0}
                    aria-label={`Inspect ${dom.label}: ${dom.liveCoveragePct}% coverage`}
                    onMouseEnter={() => setHoveredDomainId(dom.id)}
                    onMouseLeave={() => setHoveredDomainId(null)}
                    onFocus={() => setHoveredDomainId(dom.id)}
                    onBlur={() => setHoveredDomainId(null)}
                    onClick={() => onSelectDomain(dom.id)}
                    onKeyDown={e => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onSelectDomain(dom.id);
                      }
                    }}
                  >
                    {/* Invisible generous hit target at vertex */}
                    <circle cx={pt.x} cy={pt.y} r={16} fill="transparent" />

                    {/* Outer Halo when highlighted */}
                    {isHighlighted && (
                      <circle
                        cx={pt.x}
                        cy={pt.y}
                        r={8}
                        fill="rgba(139, 92, 246, 0.25)"
                        stroke="rgba(139, 92, 246, 0.6)"
                        strokeWidth={1}
                      />
                    )}

                    {/* Visible Vertex Dot */}
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r={isHighlighted ? 4.8 : 3.6}
                      fill={isHighlighted ? '#C4B5FD' : '#8B5CF6'}
                      stroke="#090909"
                      strokeWidth={1.4}
                    />

                    {/* Axis Title + Metric Readout */}
                    <text
                      x={labelPt.x}
                      y={labelPt.y - 3}
                      textAnchor={labelPt.textAnchor}
                      className={`sd-radar-axis-label ${isHighlighted ? 'is-active' : ''}`}
                    >
                      {dom.shortLabel}
                    </text>
                    <text
                      x={labelPt.x}
                      y={labelPt.y + 11}
                      textAnchor={labelPt.textAnchor}
                      className="sd-radar-axis-sub"
                    >
                      {subStatText}
                    </text>
                  </g>
                );
              })}
            </svg>

            {/* Anchored Hover / Active Quick Tooltip Bar */}
            <div className="sd-radar-legend-bar">
              <div className="sd-radar-legend-items">
                <span className="sd-legend-chip">
                  <span className="sd-legend-swatch violet" />
                  <span>
                    {lensMode === 'mastery' && hasAnyQuizResults
                      ? 'Demonstrated Mastery'
                      : 'Live Notes Coverage'}
                  </span>
                </span>
                {(lensMode === 'mastery' || lensMode === 'compare') && hasAnyQuizResults && (
                  <span className="sd-legend-chip">
                    <span className="sd-legend-swatch blue" />
                    <span>Practice Quiz Accuracy</span>
                  </span>
                )}
                {lensMode === 'mastery' && hasAnyQuizResults && (
                  <span className="sd-legend-chip">
                    <span className="sd-legend-swatch dashed" />
                    <span>Coverage Reference</span>
                  </span>
                )}
              </div>
              <span className="sd-legend-hint">Hover or click any vertex to inspect</span>
            </div>
          </div>
        </div>

        {/* RIGHT: Domain Inspector / Comparison + Transparency */}
        <div className="sd-radar-inspector">
          {lensMode === 'compare' ? (
            /* Side-by-Side Domain Comparison */
            <div className="sd-compare-panel">
              <div className="sd-compare-header">
                <span className="pf-section-eyebrow">Compare Two Domains</span>
                <span className="sd-compare-caption">Live coverage &amp; assessment evidence</span>
              </div>

              <div className="sd-compare-selectors">
                <select
                  aria-label="Select first domain to compare"
                  className="sd-select"
                  value={compareLeft.id}
                  onChange={e => setCompareLeftId(e.target.value as DomainId)}
                >
                  {domains.map(d => (
                    <option key={d.id} value={d.id}>
                      {d.label}
                    </option>
                  ))}
                </select>
                <span className="sd-compare-vs">vs</span>
                <select
                  aria-label="Select second domain to compare"
                  className="sd-select"
                  value={compareRight.id}
                  onChange={e => setCompareRightId(e.target.value as DomainId)}
                >
                  {domains.map(d => (
                    <option key={d.id} value={d.id}>
                      {d.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sd-compare-table">
                <div className="sd-compare-row head">
                  <span>Metric</span>
                  <span>{compareLeft.shortLabel}</span>
                  <span>{compareRight.shortLabel}</span>
                </div>
                <div className="sd-compare-row">
                  <span>Live Coverage</span>
                  <span className="mono">{compareLeft.liveCoveragePct}% ({compareLeft.completedTopics}/{compareLeft.availableTopics})</span>
                  <span className="mono">{compareRight.liveCoveragePct}% ({compareRight.completedTopics}/{compareRight.availableTopics})</span>
                </div>
                <div className="sd-compare-row">
                  <span>Total Scoped</span>
                  <span className="mono">{compareLeft.totalSyllabusCoveragePct}% ({compareLeft.completedTopics}/{compareLeft.totalTopics})</span>
                  <span className="mono">{compareRight.totalSyllabusCoveragePct}% ({compareRight.completedTopics}/{compareRight.totalTopics})</span>
                </div>
                <div className="sd-compare-row">
                  <span>Practice Score</span>
                  <span className="mono">
                    {compareLeft.practicePerformancePct !== null
                      ? `${compareLeft.practicePerformancePct}%`
                      : 'No quiz data'}
                  </span>
                  <span className="mono">
                    {compareRight.practicePerformancePct !== null
                      ? `${compareRight.practicePerformancePct}%`
                      : 'No quiz data'}
                  </span>
                </div>
                <div className="sd-compare-row">
                  <span>Mastered</span>
                  <span className="mono">{compareLeft.masteredTopics}</span>
                  <span className="mono">{compareRight.masteredTopics}</span>
                </div>
                <div className="sd-compare-row">
                  <span>In Progress</span>
                  <span className="mono">{compareLeft.inProgressTopics}</span>
                  <span className="mono">{compareRight.inProgressTopics}</span>
                </div>
                <div className="sd-compare-row">
                  <span>Remaining Live</span>
                  <span className="mono">{compareLeft.remainingAvailableTopics}</span>
                  <span className="mono">{compareRight.remainingAvailableTopics}</span>
                </div>
              </div>

              <div className="sd-compare-actions">
                <button
                  type="button"
                  className="pf-btn-secondary"
                  onClick={() => onExploreDomainInMap(compareLeft.id)}
                >
                  <span>Explore {compareLeft.shortLabel}</span>
                  <ArrowRight size={13} />
                </button>
                <button
                  type="button"
                  className="pf-btn-secondary"
                  onClick={() => onExploreDomainInMap(compareRight.id)}
                >
                  <span>Explore {compareRight.shortLabel}</span>
                  <ArrowRight size={13} />
                </button>
              </div>
            </div>
          ) : (
            /* Selected / Hovered Domain Inspector */
            <div className="sd-domain-detail">
              <div className="sd-domain-detail-top">
                <div>
                  <span className="pf-section-eyebrow">
                    {hoveredDomainId ? 'Hover Preview' : 'Selected Domain'}
                  </span>
                  <h3 className="sd-domain-detail-title">{activeDomain.label}</h3>
                  <p className="sd-domain-detail-desc">{activeDomain.description}</p>
                </div>
                <button
                  type="button"
                  className="pf-btn-secondary"
                  onClick={() => onExploreDomainInMap(activeDomain.id)}
                >
                  <span>Explore Topics</span>
                  <ArrowRight size={13} />
                </button>
              </div>

              {/* 3 Distinct Metrics (Never merged into a single misleading %) */}
              <div className="sd-three-pillars">
                <div className="sd-pillar-box">
                  <div className="sd-pillar-head">
                    <span>1. Learning Coverage</span>
                    <strong>{activeDomain.liveCoveragePct}%</strong>
                  </div>
                  <div className="pf-progress-track">
                    <div
                      className="pf-progress-fill"
                      style={{ width: `${activeDomain.liveCoveragePct}%` }}
                    />
                  </div>
                  <div className="sd-pillar-meta">
                    {activeDomain.completedTopics} of {activeDomain.availableTopics} live modules
                    completed ({activeDomain.totalSyllabusCoveragePct}% of {activeDomain.totalTopics}{' '}
                    scoped)
                  </div>
                </div>

                <div className="sd-pillar-box">
                  <div className="sd-pillar-head">
                    <span>2. Practice Performance</span>
                    <strong className={activeDomain.practicePerformancePct !== null ? 'blue' : 'muted'}>
                      {activeDomain.practicePerformancePct !== null
                        ? `${activeDomain.practicePerformancePct}%`
                        : '—'}
                    </strong>
                  </div>
                  <div className="pf-progress-track">
                    <div
                      className="pf-progress-fill blue"
                      style={{ width: `${activeDomain.practicePerformancePct ?? 0}%` }}
                    />
                  </div>
                  <div className="sd-pillar-meta">
                    {activeDomain.practicePerformancePct !== null
                      ? `Mean best accuracy across ${activeDomain.quizzesAttemptedCount} of ${activeDomain.quizCapableCount} practice quizzes`
                      : activeDomain.quizCapableCount > 0
                      ? `${activeDomain.quizCapableCount} live quizzes available — none attempted yet`
                      : 'Notes-only track (interactive assessments not yet added)'}
                  </div>
                </div>

                <div className="sd-pillar-box">
                  <div className="sd-pillar-head">
                    <span>3. Demonstrated Mastery</span>
                    <strong className={activeDomain.masteryPct !== null ? 'green' : 'muted'}>
                      {activeDomain.masteryPct !== null ? `${activeDomain.masteryPct}%` : '—'}
                    </strong>
                  </div>
                  <div className="pf-progress-track">
                    <div
                      className="pf-progress-fill green"
                      style={{ width: `${activeDomain.masteryPct ?? 0}%` }}
                    />
                  </div>
                  <div className="sd-pillar-meta">
                    {activeDomain.masteryPct !== null
                      ? `${activeDomain.masteredTopics} of ${activeDomain.availableTopics} live modules verified (completed + ≥${MASTERY_ACCURACY_THRESHOLD}% quiz score)`
                      : 'Requires both completed study notes and recorded assessment accuracy'}
                  </div>
                </div>
              </div>

              {/* Counts Strip */}
              <div className="sd-counts-strip">
                <div className="sd-count-cell">
                  <span className="sd-count-val">{activeDomain.masteredTopics}</span>
                  <span className="sd-count-lbl">Mastered</span>
                </div>
                <div className="sd-count-cell">
                  <span className="sd-count-val">{activeDomain.inProgressTopics}</span>
                  <span className="sd-count-lbl">In Progress</span>
                </div>
                <div className="sd-count-cell">
                  <span className="sd-count-val">{activeDomain.remainingAvailableTopics}</span>
                  <span className="sd-count-lbl">Remaining Live</span>
                </div>
                <div className="sd-count-cell">
                  <span className="sd-count-val muted">{activeDomain.unavailableTopics}</span>
                  <span className="sd-count-lbl">Coming Soon</span>
                </div>
              </div>
            </div>
          )}

          {/* Transparent Calculation Methodology Expander */}
          <div className="sd-methodology-wrap">
            <button
              type="button"
              className="sd-methodology-toggle"
              onClick={() => setShowMethodology(prev => !prev)}
              aria-expanded={showMethodology}
            >
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}>
                <Info size={13} aria-hidden="true" />
                <span>How these metrics are calculated</span>
              </span>
              {showMethodology ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
            </button>

            {showMethodology && (
              <div className="sd-methodology-body">
                <p>
                  <strong>Learning Coverage</strong> measures completed live modules divided by
                  available live modules in that domain. Planned (&ldquo;Coming Soon&rdquo;) modules
                  are excluded from completion totals.
                </p>
                <p>
                  <strong>Practice Performance</strong> averages your best recorded scores across
                  Placement Practice Quizzes inside that domain. If no quiz has been attempted, no
                  score is fabricated.
                </p>
                <p>
                  <strong>Demonstrated Mastery</strong> counts only modules that are both marked
                  completed <em>and</em> verified with at least {MASTERY_ACCURACY_THRESHOLD}%
                  assessment accuracy.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
