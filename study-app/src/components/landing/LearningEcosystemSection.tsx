import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, BookOpen, Calculator, Code, Container, Database, Server, Brain, TrendingUp, Sparkles } from 'lucide-react';
import { getGroupedDomains, getSubjectMetrics } from '../../data/landingData';
import { getTopicPath } from '../../data/seoRoutes';
import { EDITORIAL_EASE, SECTION_VIEWPORT, fadeUpVariants } from './motion';

interface LearningEcosystemSectionProps {
  completedTopics: string[];
}

const getDomainIcon = (subjectId: string) => {
  switch (subjectId) {
    case 'foundation-numerical-ability':
      return <Calculator size={15} aria-hidden="true" />;
    case 'foundation-reasoning-ability':
      return <Brain size={15} aria-hidden="true" />;
    case 'foundation-verbal-ability':
      return <BookOpen size={15} aria-hidden="true" />;
    case 'advance-quantitative-ability':
      return <TrendingUp size={15} aria-hidden="true" />;
    case 'advance-reasoning-ability':
      return <Sparkles size={15} aria-hidden="true" />;
    case 'dsa-data-structures-algorithms':
      return <Code size={15} aria-hidden="true" />;
    case 'system-design-hld':
      return <Server size={15} aria-hidden="true" />;
    case 'devops-cloud-containers':
      return <Container size={15} aria-hidden="true" />;
    case 'sql-databases':
      return <Database size={15} aria-hidden="true" />;
    default:
      return <BookOpen size={15} aria-hidden="true" />;
  }
};

export const LearningEcosystemSection: React.FC<LearningEcosystemSectionProps> = ({
  completedTopics
}) => {
  const domains = useMemo(() => getGroupedDomains(), []);
  const [activeSubjectId, setActiveSubjectId] = useState<string>('dsa-data-structures-algorithms');
  const prefersReducedMotion = useReducedMotion();

  const activeSubject = useMemo(() => {
    for (const d of domains) {
      const found = d.subjects.find(s => s.id === activeSubjectId);
      if (found) return { domain: d, subject: found };
    }
    return { domain: domains[0], subject: domains[0].subjects[0] };
  }, [domains, activeSubjectId]);

  const metrics = useMemo(
    () => getSubjectMetrics(activeSubject.subject, completedTopics),
    [activeSubject.subject, completedTopics]
  );

  const visibleTopics = useMemo(() => {
    return activeSubject.subject.groups.flatMap(g =>
      g.topics.map(t => ({ ...t, groupTitle: g.title }))
    );
  }, [activeSubject.subject]);

  return (
    <section
      id="learning-ecosystem"
      className="lp-section"
      aria-labelledby="ecosystem-heading"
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
            <span>Section 03 · Learning Ecosystem</span>
          </div>
          <h2 id="ecosystem-heading" className="lp-section-title">
            Three structured tiers, <em>one connected syllabus.</em>
          </h2>
          <p className="lp-section-desc">
            Every subject comes directly from the platform syllabus—distinguishing live, interactive
            study modules from upcoming topic tracks. Hover or select any domain to inspect its topics.
          </p>
        </motion.div>

        <div className="lp-ecosystem-grid">
          {/* Left Ledger: Domain Categories & Real Subjects */}
          <div className="lp-ecosystem-ledger">
            {domains.map(domain => (
              <div key={domain.key}>
                <div className="lp-domain-group-header">
                  <div className="lp-domain-group-label">
                    <span className="lp-domain-index">{domain.indexLabel}</span>
                    <h3 className="lp-domain-name">{domain.title}</h3>
                  </div>
                  <span className="lp-domain-sub">{domain.subjects.length} subjects</span>
                </div>

                <div>
                  {domain.subjects.map(subject => {
                    const m = getSubjectMetrics(subject, completedTopics);
                    const isActive = subject.id === activeSubject.subject.id;
                    const showRealProgress = m.completedReadyCount > 0 && m.readyCount > 0;

                    return (
                      <button
                        key={subject.id}
                        type="button"
                        className={`lp-subject-row ${isActive ? 'is-active' : ''}`}
                        onMouseEnter={() => setActiveSubjectId(subject.id)}
                        onClick={() => setActiveSubjectId(subject.id)}
                        aria-pressed={isActive}
                      >
                        <div className="lp-subject-row-left">
                          <span className="lp-subject-row-title">
                            <span style={{ color: isActive ? '#8B5CF6' : '#737373', display: 'inline-flex' }}>
                              {getDomainIcon(subject.id)}
                            </span>
                            <span>{subject.title}</span>
                          </span>
                          <span className="lp-subject-row-meta">
                            {subject.difficulty} · {m.totalCount} topics
                            {showRealProgress
                              ? ` · ${m.completedReadyCount}/${m.readyCount} done`
                              : ''}
                          </span>
                        </div>

                        <div className="lp-subject-row-right">
                          {m.readyCount > 0 ? (
                            <span className="lp-status-badge is-available">
                              <span className="lp-dot-ready" aria-hidden="true" />
                              {m.readyCount} Live
                            </span>
                          ) : (
                            <span className="lp-status-badge">
                              <span className="lp-dot-planned" aria-hidden="true" />
                              Planned
                            </span>
                          )}
                          <ArrowRight
                            size={14}
                            color={isActive ? '#F5F5F5' : '#52525B'}
                            aria-hidden="true"
                          />
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          {/* Right Inspector Panel */}
          <div className="lp-ecosystem-inspector" aria-live="polite">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeSubject.subject.id}
                initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
                transition={{ duration: 0.25, ease: EDITORIAL_EASE }}
                style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.75rem', flexWrap: 'wrap' }}>
                  <span className="lp-mono" style={{ fontSize: '0.72rem', color: '#C4B5FD', letterSpacing: '0.06em' }}>
                    {activeSubject.domain.title.toUpperCase()} · {activeSubject.subject.section.toUpperCase()}
                  </span>
                  <span className="lp-mono" style={{ fontSize: '0.72rem', color: '#737373' }}>
                    {metrics.readyCount} ready / {metrics.totalCount} total
                  </span>
                </div>

                <div>
                  <h3 className="lp-serif" style={{ fontSize: '2.1rem', lineHeight: 1.08, color: '#F5F5F5', marginBottom: '0.55rem' }}>
                    {activeSubject.subject.title}
                  </h3>
                  <p style={{ fontSize: '0.92rem', lineHeight: 1.6, color: '#A3A3A3' }}>
                    {activeSubject.subject.description}
                  </p>
                </div>

                {/* Progress bar rendered ONLY if real localStorage completion exists in this subject */}
                {metrics.completedReadyCount > 0 && metrics.readyCount > 0 && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                    <div className="lp-mono" style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', color: '#A3A3A3' }}>
                      <span>Your Completion</span>
                      <span>
                        {metrics.completedReadyCount} / {metrics.readyCount} live topics
                      </span>
                    </div>
                    <div style={{ height: '3px', background: 'rgba(255,255,255,0.08)', borderRadius: '2px', overflow: 'hidden' }}>
                      <div
                        style={{
                          height: '100%',
                          width: `${Math.round((metrics.completedReadyCount / metrics.readyCount) * 100)}%`,
                          background: '#8B5CF6'
                        }}
                      />
                    </div>
                  </div>
                )}

                {/* Animated Topic Chips */}
                <div>
                  <div className="lp-mono" style={{ fontSize: '0.68rem', color: '#737373', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.65rem' }}>
                    Topics in {activeSubject.subject.title} ({visibleTopics.length})
                  </div>
                  <div className="lp-topic-chip-grid">
                    {visibleTopics.slice(0, 14).map((topic, idx) => {
                      const isReady = topic.status === 'ready';
                      if (isReady) {
                        return (
                          <motion.div
                            key={topic.id}
                            initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: idx * 0.02, duration: 0.24 }}
                          >
                            <Link to={getTopicPath(topic.id)} className="lp-topic-chip is-ready">
                              <span className="lp-dot-ready" aria-hidden="true" />
                              <span>{topic.title}</span>
                            </Link>
                          </motion.div>
                        );
                      }
                      return (
                        <motion.span
                          key={topic.id}
                          className="lp-topic-chip"
                          initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: idx * 0.02, duration: 0.24 }}
                          title="Notes planned in syllabus"
                        >
                          <span className="lp-dot-planned" aria-hidden="true" />
                          <span>{topic.title}</span>
                        </motion.span>
                      );
                    })}
                    {visibleTopics.length > 14 && (
                      <span className="lp-topic-chip">
                        +{visibleTopics.length - 14} more in explorer
                      </span>
                    )}
                  </div>
                </div>

                {/* Inspector Actions */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem', paddingTop: '0.75rem', borderTop: '1px solid rgba(255,255,255,0.08)' }}>
                  {metrics.firstReadyPath ? (
                    <Link to={metrics.firstReadyPath} className="lp-btn-primary">
                      <span>Open {metrics.firstReadyTopic?.title.split(':')[0]}</span>
                      <ArrowRight size={14} />
                    </Link>
                  ) : (
                    <Link to="/platform" className="lp-btn-secondary">
                      <span>Browse Curriculum Index</span>
                      <ArrowRight size={14} />
                    </Link>
                  )}

                  <Link to="/platform" className="lp-btn-quiet">
                    <span>Open Full Study Hub</span>
                    <ArrowRight size={13} />
                  </Link>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
};
