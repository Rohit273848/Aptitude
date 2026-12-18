import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Clock, Lock } from 'lucide-react';
import { DomainAnalyticsMetrics, DomainId } from '../../utils/dashboardCalculations';

interface DomainBreakdownSectionProps {
  domains: DomainAnalyticsMetrics[];
  selectedDomainId: DomainId;
  onSelectDomain: (domainId: DomainId) => void;
}

export const DomainBreakdownSection: React.FC<DomainBreakdownSectionProps> = ({
  domains,
  selectedDomainId,
  onSelectDomain
}) => {
  const [expandedGroupIds, setExpandedGroupIds] = useState<Record<string, boolean>>({});

  const activeDomain = useMemo(
    () => domains.find(d => d.id === selectedDomainId) || domains[0],
    [domains, selectedDomainId]
  );

  const toggleGroup = (groupId: string) => {
    setExpandedGroupIds(prev => ({
      ...prev,
      [groupId]: prev[groupId] === false
    }));
  };

  return (
    <section className="sd-panel" aria-labelledby="domain-breakdown-heading">
      <div className="sd-panel-head">
        <div className="sd-panel-title-wrap">
          <span className="pf-section-eyebrow">Section 5 · Learning Breakdown</span>
          <h2 id="domain-breakdown-heading" className="pf-section-heading">
            Interactive Domain &amp; Subject Breakdown
          </h2>
          <p className="sd-panel-sub">
            Inspect every syllabus module by domain and subject. Unavailable (&ldquo;Coming
            Soon&rdquo;) topics are explicitly separated from accessible study material.
          </p>
        </div>
      </div>

      {/* Domain Switcher */}
      <div className="sd-domain-tabs" role="tablist" aria-label="Domain breakdown tabs">
        {domains.map(dom => {
          const isActive = dom.id === activeDomain.id;
          return (
            <button
              key={dom.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              className={`sd-domain-tab ${isActive ? 'is-active' : ''}`}
              onClick={() => onSelectDomain(dom.id)}
            >
              <span className="sd-domain-tab-name">{dom.label}</span>
              <span className="sd-domain-tab-count">
                {dom.totalTopics} total · {dom.availableTopics} live
              </span>
            </button>
          );
        })}
      </div>

      {/* Subject Cards with Explicit 5-Counter Breakdown */}
      <div className="sd-breakdown-subjects">
        {activeDomain.subjects.map(subj => (
          <div key={subj.subject.id} className="sd-breakdown-subject-card">
            <div className="sd-breakdown-subject-head">
              <div>
                <div className="sd-breakdown-title-row">
                  <h3>{subj.subject.title}</h3>
                  <span className="sd-subject-node-diff">{subj.subject.difficulty}</span>
                </div>
                <p>{subj.subject.description}</p>
              </div>
            </div>

            {/* Required 5 Counters per Subject */}
            <div className="sd-breakdown-metrics-grid">
              <div className="sd-bm-cell">
                <span className="sd-bm-val">{subj.totalTopics}</span>
                <span className="sd-bm-lbl">Total Topics</span>
              </div>
              <div className="sd-bm-cell">
                <span className="sd-bm-val green">{subj.completedTopics}</span>
                <span className="sd-bm-lbl">Completed</span>
              </div>
              <div className="sd-bm-cell">
                <span className="sd-bm-val violet">{subj.inProgressTopics}</span>
                <span className="sd-bm-lbl">In Progress</span>
              </div>
              <div className="sd-bm-cell">
                <span className="sd-bm-val">{subj.remainingAvailableTopics}</span>
                <span className="sd-bm-lbl">Remaining Available</span>
              </div>
              <div className="sd-bm-cell">
                <span className="sd-bm-val muted">{subj.unavailableTopics}</span>
                <span className="sd-bm-lbl">Unavailable</span>
              </div>
            </div>

            {/* Grouped Syllabus Structure */}
            <div className="sd-breakdown-groups">
              {subj.groups.map(grp => {
                const isExpanded = expandedGroupIds[grp.group.id] !== false;
                return (
                  <div key={grp.group.id} className="sd-bg-cluster">
                    <button
                      type="button"
                      className="sd-bg-cluster-btn"
                      onClick={() => toggleGroup(grp.group.id)}
                      aria-expanded={isExpanded}
                    >
                      <span className="sd-bg-title">{grp.group.title}</span>
                      <span className="sd-bg-meta">
                        {grp.completedTopics}/{grp.availableTopics} live done
                        {grp.unavailableTopics > 0 ? ` · ${grp.unavailableTopics} coming soon` : ''}
                      </span>
                    </button>

                    {isExpanded && (
                      <div className="sd-bg-topic-list">
                        {grp.topics.map(item => {
                          if (item.isAvailable && item.path) {
                            return (
                              <Link
                                key={item.topic.id}
                                to={item.path}
                                className={`sd-bg-topic-row is-available state-${item.state}`}
                              >
                                <span className="sd-bg-topic-left">
                                  {item.isCompleted ? (
                                    <CheckCircle2 size={14} className="icon-ready" />
                                  ) : item.isInProgress ? (
                                    <Clock size={14} className="icon-progress" />
                                  ) : (
                                    <span className="sd-dot-available" aria-hidden="true" />
                                  )}
                                  <span className="sd-bg-topic-name">{item.topic.title}</span>
                                </span>
                                <span className="sd-bg-topic-right">
                                  {item.quizRecord && item.quizRecord.answeredCount > 0 && (
                                    <span className="sd-tile-score-chip">
                                      Quiz: {item.quizRecord.bestAccuracyPct}%
                                    </span>
                                  )}
                                  <span className="sd-bg-open-cta">
                                    Open <ArrowRight size={12} />
                                  </span>
                                </span>
                              </Link>
                            );
                          }

                          return (
                            <div
                              key={item.topic.id}
                              className="sd-bg-topic-row is-unavailable"
                              aria-disabled="true"
                            >
                              <span className="sd-bg-topic-left">
                                <Lock size={12} className="icon-muted" aria-hidden="true" />
                                <span className="sd-bg-topic-name">{item.topic.title}</span>
                              </span>
                              <span className="sd-coming-soon-badge">Coming Soon</span>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};
