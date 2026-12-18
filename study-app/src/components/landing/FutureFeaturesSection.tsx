import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { PLATFORM_CAPABILITY_ROADMAP } from '../../data/landingData';
import { SECTION_VIEWPORT, fadeUpVariants } from './motion';

type RoadmapFilter = 'all' | 'available' | 'upcoming';

export const FutureFeaturesSection: React.FC = () => {
  const [filter, setFilter] = useState<RoadmapFilter>('all');
  const prefersReducedMotion = useReducedMotion();

  const visibleItems = PLATFORM_CAPABILITY_ROADMAP.filter(item =>
    filter === 'all' ? true : item.status === filter
  );

  return (
    <section
      id="future-features"
      className="lp-section"
      aria-labelledby="roadmap-heading"
    >
      <div className="lp-container">
        <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1.5rem', marginBottom: '2.5rem' }}>
          <motion.div
            className="lp-section-head"
            style={{ marginBottom: 0 }}
            variants={fadeUpVariants}
            initial={prefersReducedMotion ? 'visible' : 'hidden'}
            whileInView="visible"
            viewport={SECTION_VIEWPORT}
          >
            <div className="lp-eyebrow">
              <span className="lp-eyebrow-rule" aria-hidden="true" />
              <span>Section 08 · Platform Capabilities &amp; Roadmap</span>
            </div>
            <h2 id="roadmap-heading" className="lp-section-title">
              Built to expand with <em>every stage of hiring.</em>
            </h2>
            <p className="lp-section-desc">
              A transparent look at what is live in the study workspace today alongside the upcoming
              placement tools engineered into our modular roadmap.
            </p>
          </motion.div>

          <div className="lp-mode-group" role="tablist" aria-label="Filter platform capabilities">
            {(
              [
                { id: 'all', label: 'All Tracks' },
                { id: 'available', label: 'Live Today' },
                { id: 'upcoming', label: 'Upcoming' }
              ] as const
            ).map(tab => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={filter === tab.id}
                className={`lp-mode-btn ${filter === tab.id ? 'is-active' : ''}`}
                onClick={() => setFilter(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="lp-roadmap-grid">
          {visibleItems.map(item => {
            const isAvailable = item.status === 'available';
            return (
              <div key={item.id} className="lp-roadmap-item">
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem' }}>
                    <span className="lp-mono" style={{ fontSize: '0.72rem', color: '#52525B' }}>
                      {item.number}
                    </span>
                    <span className={`lp-status-badge ${isAvailable ? 'is-available' : ''}`}>
                      <span className={isAvailable ? 'lp-dot-ready' : 'lp-dot-planned'} aria-hidden="true" />
                      {item.category}
                    </span>
                  </div>

                  <h3 style={{ fontSize: '1.05rem', fontWeight: 600, color: isAvailable ? '#F5F5F5' : '#D4D4D8', lineHeight: 1.35 }}>
                    {item.title}
                  </h3>

                  <p style={{ fontSize: '0.85rem', lineHeight: 1.58, color: '#A3A3A3' }}>
                    {item.description}
                  </p>
                </div>

                {isAvailable && item.route ? (
                  <Link to={item.route} className="lp-btn-quiet" style={{ color: '#F5F5F5', padding: 0 }}>
                    <span>Open feature</span>
                    <ArrowRight size={13} />
                  </Link>
                ) : (
                  <span className="lp-mono" style={{ fontSize: '0.7rem', color: '#52525B' }}>
                    Scheduled in roadmap
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
