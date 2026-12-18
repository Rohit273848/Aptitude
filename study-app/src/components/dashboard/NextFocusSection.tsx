import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Bookmark, CheckCircle2, Compass, RotateCcw, ShieldAlert, Sparkles } from 'lucide-react';
import { NextFocusRecommendation } from '../../utils/dashboardCalculations';

interface NextFocusSectionProps {
  recommendations: NextFocusRecommendation[];
}

const PRIORITY_ICON: Record<NextFocusRecommendation['priority'], React.ReactNode> = {
  revision: <RotateCcw size={13} aria-hidden="true" />,
  continue: <Sparkles size={13} aria-hidden="true" />,
  verify: <ShieldAlert size={13} aria-hidden="true" />,
  bookmark: <Bookmark size={13} aria-hidden="true" />,
  next: <Compass size={13} aria-hidden="true" />
};

export const NextFocusSection: React.FC<NextFocusSectionProps> = ({ recommendations }) => {
  return (
    <section className="sd-panel" aria-labelledby="next-focus-heading">
      <div className="sd-panel-head">
        <div className="sd-panel-title-wrap">
          <span className="pf-section-eyebrow">Section 6 · Personalized Next Steps</span>
          <h2 id="next-focus-heading" className="pf-section-heading">
            Your Next Focus
          </h2>
          <p className="sd-panel-sub">
            Recommendations derived directly from your unfinished topics, quiz scores, and
            remaining live syllabus coverage.
          </p>
        </div>
      </div>

      {recommendations.length === 0 ? (
        <div className="sd-focus-empty">
          <CheckCircle2 size={20} className="icon-ready" aria-hidden="true" />
          <div>
            <strong>All currently live modules are completed and verified.</strong>
            <p>
              Revisit any practice quiz to sharpen speed, or contribute notes for planned syllabus
              modules.
            </p>
          </div>
        </div>
      ) : (
        <div className="sd-next-focus-grid">
          {recommendations.map(rec => (
            <Link key={rec.id} to={rec.path} className={`sd-focus-card priority-${rec.priority}`}>
              <div className="sd-focus-top">
                <span className={`sd-focus-badge priority-${rec.priority}`}>
                  {PRIORITY_ICON[rec.priority]}
                  <span>{rec.badgeLabel}</span>
                </span>
                <span className="sd-focus-domain">{rec.domainLabel}</span>
              </div>

              <div className="sd-focus-body">
                <h3>{rec.title}</h3>
                <p>{rec.reason}</p>
              </div>

              <div className="sd-focus-foot">
                <span className="sd-focus-subject">{rec.subjectTitle}</span>
                <span className="sd-focus-cta">
                  {rec.ctaLabel} <ArrowRight size={13} aria-hidden="true" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
};
