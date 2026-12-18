import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  Bookmark,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronRight,
  Clock,
  Lock,
  Plus,
  Search,
  ShieldCheck,
  Sparkles,
  X
} from 'lucide-react';
import {
  DomainAnalyticsMetrics,
  DomainId,
  TopicAnalyticsItem,
  TopicLearningState
} from '../../utils/dashboardCalculations';

interface LearningMapExplorerProps {
  domains: DomainAnalyticsMetrics[];
  activeDomainId: DomainId;
  onSelectDomain: (domainId: DomainId) => void;
  onToggleComplete: (topicId: string) => void;
  onToggleInProgress: (topicId: string) => void;
  onToggleBookmark: (topicId: string) => void;
  onOpenAddNotesGuide: () => void;
}

type MapStatusFilter = 'all' | 'mastered' | 'completed' | 'in_progress' | 'available' | 'unavailable';

const STATE_LABELS: Record<TopicLearningState, string> = {
  mastered: 'Mastered',
  completed: 'Completed',
  in_progress: 'In Progress',
  available: 'Available',
  unavailable: 'Coming Soon'
};

function formatShortDate(iso?: string): string | null {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export const LearningMapExplorer: React.FC<LearningMapExplorerProps> = ({
  domains,
  activeDomainId,
  onSelectDomain,
  onToggleComplete,
  onToggleInProgress,
  onToggleBookmark,
  onOpenAddNotesGuide
}) => {
  const prefersReducedMotion = useReducedMotion();
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<MapStatusFilter>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTopicId, setSelectedTopicId] = useState<string | null>(null);

  const activeDomain = useMemo(
    () => domains.find(d => d.id === activeDomainId) || domains[0],
    [domains, activeDomainId]
  );

  // Reset subject filter when domain switches and pick first live topic for immediate inspection
  useEffect(() => {
    setSelectedSubjectId('all');
    const firstTopic =
      activeDomain.topics.find(t => t.isInProgress) ||
      activeDomain.topics.find(t => t.isAvailable) ||
      activeDomain.topics[0] ||
      null;
    setSelectedTopicId(firstTopic ? firstTopic.topic.id : null);
  }, [activeDomain]);

  // Filter subjects & groups inside active domain
  const visibleSubjects = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return activeDomain.subjects
      .filter(s => selectedSubjectId === 'all' || s.subject.id === selectedSubjectId)
      .map(s => {
        const filteredGroups = s.groups
          .map(g => {
            const topics = g.topics.filter(item => {
              if (statusFilter !== 'all') {
                if (statusFilter === 'completed') {
                  if (!item.isCompleted) return false;
                } else if (item.state !== statusFilter) {
                  return false;
                }
              }
              if (!q) return true;
              return (
                item.topic.title.toLowerCase().includes(q) ||
                g.group.title.toLowerCase().includes(q) ||
                s.subject.title.toLowerCase().includes(q) ||
                (item.topic.summary?.toLowerCase().includes(q) ?? false)
              );
            });
            return { ...g, topics };
          })
          .filter(g => g.topics.length > 0);
        return { ...s, filteredGroups };
      })
      .filter(s => s.filteredGroups.length > 0);
  }, [activeDomain, selectedSubjectId, statusFilter, searchTerm]);

  const selectedTopicItem: TopicAnalyticsItem | null = useMemo(() => {
    if (!selectedTopicId) return null;
    for (const dom of domains) {
      const found = dom.topics.find(t => t.topic.id === selectedTopicId);
      if (found) return found;
    }
    return null;
  }, [domains, selectedTopicId]);

  const totalVisibleTopics = useMemo(
    () =>
      visibleSubjects.reduce(
        (sum, s) => sum + s.filteredGroups.reduce((gSum, g) => gSum + g.topics.length, 0),
        0
      ),
    [visibleSubjects]
  );

  return (
    <section
      id="learning-map-section"
      className="sd-panel"
      aria-labelledby="learning-map-heading"
    >
      {/* Header */}
      <div className="sd-panel-head">
        <div className="sd-panel-title-wrap">
          <span className="pf-section-eyebrow">Section 2 &amp; 3 · Interactive Learning Map &amp; Topic Grid</span>
          <h2 id="learning-map-heading" className="pf-section-heading">
            Curriculum Network &amp; Topic Completion Grid
          </h2>
          <p className="sd-panel-sub">
            Navigate <span className="sd-mono-inline">Domain → Subject → Topic → Material</span>.
            Select any tile to inspect completion state, practice scores, and study links.
          </p>
        </div>

        {/* Status Legend */}
        <div className="sd-map-legend" aria-label="Topic status legend">
          <span className="sd-legend-item">
            <span className="sd-tile-dot mastered" /> Mastered
          </span>
          <span className="sd-legend-item">
            <span className="sd-tile-dot completed" /> Completed
          </span>
          <span className="sd-legend-item">
            <span className="sd-tile-dot in_progress" /> In Progress
          </span>
          <span className="sd-legend-item">
            <span className="sd-tile-dot available" /> Available
          </span>
          <span className="sd-legend-item">
            <span className="sd-tile-dot unavailable" /> Coming Soon
          </span>
        </div>
      </div>

      {/* Layer 1: Learning Domains Selector Rail */}
      <div className="sd-domain-tabs" role="tablist" aria-label="Select learning domain">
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
              <span className="sd-domain-tab-name">{dom.shortLabel}</span>
              <span className="sd-domain-tab-count">
                {dom.availableTopics > 0
                  ? `${dom.completedTopics}/${dom.availableTopics} live`
                  : `${dom.totalTopics} scoped`}
              </span>
            </button>
          );
        })}
      </div>

      {/* Layer 2: Subject & Status Filter Toolbar */}
      <div className="sd-map-toolbar">
        <div className="sd-map-filter-group">
          <div className="pf-scroll-tabs-row" role="group" aria-label="Filter by subject">
            <button
              type="button"
              className={`index-filter-pill ${selectedSubjectId === 'all' ? 'active' : ''}`}
              onClick={() => setSelectedSubjectId('all')}
            >
              All Subjects ({activeDomain.subjects.length})
            </button>
            {activeDomain.subjects.map(subj => (
              <button
                key={subj.subject.id}
                type="button"
                className={`index-filter-pill ${selectedSubjectId === subj.subject.id ? 'active' : ''}`}
                onClick={() => setSelectedSubjectId(subj.subject.id)}
              >
                {subj.subject.title} ({subj.availableTopics}/{subj.totalTopics})
              </button>
            ))}
          </div>

          <div className="pf-scroll-tabs-row" role="group" aria-label="Filter by status">
            {(
              [
                ['all', 'All States'],
                ['mastered', 'Mastered'],
                ['completed', 'Completed'],
                ['in_progress', 'In Progress'],
                ['available', 'Available'],
                ['unavailable', 'Coming Soon']
              ] as const
            ).map(([val, lbl]) => (
              <button
                key={val}
                type="button"
                className={`index-status-pill ${statusFilter === val ? 'active' : ''}`}
                onClick={() => setStatusFilter(val)}
              >
                {lbl}
              </button>
            ))}
          </div>
        </div>

        <div className="student-index-search-wrap" style={{ minWidth: '210px' }}>
          <Search size={13} className="student-index-search-icon" aria-hidden="true" />
          <input
            type="search"
            className="student-index-search-input"
            placeholder={`Filter ${activeDomain.shortLabel} topics...`}
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            aria-label={`Search topics in ${activeDomain.label}`}
          />
          {searchTerm && (
            <button
              type="button"
              className="student-index-search-clear"
              onClick={() => setSearchTerm('')}
              aria-label="Clear topic filter"
            >
              <X size={12} />
            </button>
          )}
        </div>
      </div>

      {/* Layer 3 & 4: Connected Subject -> Topic Grid (Left) + Topic Material Inspector (Right) */}
      <div className="sd-map-body">
        <div className="sd-map-grid-column">
          {visibleSubjects.length === 0 ? (
            <div className="student-index-empty">
              <p>No topics match the selected filters in {activeDomain.label}.</p>
              <button
                type="button"
                className="pf-btn-secondary"
                onClick={() => {
                  setSelectedSubjectId('all');
                  setStatusFilter('all');
                  setSearchTerm('');
                }}
              >
                Reset Map Filters
              </button>
            </div>
          ) : (
            <div className="sd-subject-tree">
              {visibleSubjects.map(subj => (
                <div key={subj.subject.id} className="sd-subject-node">
                  {/* Subject Node Header */}
                  <div className="sd-subject-node-head">
                    <div className="sd-subject-node-title-row">
                      <span className="sd-node-connector" aria-hidden="true" />
                      <h3 className="sd-subject-node-title">{subj.subject.title}</h3>
                      <span className="sd-subject-node-diff">{subj.subject.difficulty}</span>
                    </div>
                    <div className="sd-subject-node-stats">
                      <span>{subj.completedTopics}/{subj.availableTopics} live done</span>
                      <span>&bull;</span>
                      <span>{subj.unavailableTopics} coming soon</span>
                    </div>
                  </div>

                  {/* Topic Groups & Interactive Tile Matrix */}
                  <div className="sd-groups-stack">
                    {subj.filteredGroups.map(grp => (
                      <div key={grp.group.id} className="sd-group-cluster">
                        <div className="sd-group-cluster-head">
                          <span className="sd-group-title">{grp.group.title}</span>
                          <span className="sd-group-count">
                            {grp.completedTopics}/{grp.availableTopics} live
                          </span>
                        </div>

                        <div className="sd-topic-tile-grid">
                          {grp.topics.map(item => {
                            const isSelected = selectedTopicId === item.topic.id;
                            return (
                              <button
                                key={item.topic.id}
                                type="button"
                                className={`sd-topic-tile state-${item.state} ${
                                  isSelected ? 'is-selected' : ''
                                }`}
                                onClick={() => setSelectedTopicId(item.topic.id)}
                                aria-pressed={isSelected}
                                title={`${item.topic.title} (${STATE_LABELS[item.state]})`}
                              >
                                <div className="sd-tile-top">
                                  <span className={`sd-tile-status-icon state-${item.state}`}>
                                    {item.state === 'mastered' && <ShieldCheck size={12} />}
                                    {item.state === 'completed' && <CheckCircle2 size={12} />}
                                    {item.state === 'in_progress' && <Clock size={12} />}
                                    {item.state === 'available' && <BookOpen size={12} />}
                                    {item.state === 'unavailable' && <Lock size={11} />}
                                  </span>
                                  {item.quizRecord && item.quizRecord.answeredCount > 0 && (
                                    <span className="sd-tile-score-chip">
                                      {item.quizRecord.bestAccuracyPct}%
                                    </span>
                                  )}
                                  {item.isBookmarked && (
                                    <Bookmark size={11} className="sd-tile-bm" fill="currentColor" />
                                  )}
                                </div>
                                <span className="sd-tile-title">{item.topic.title}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}

              <div className="sd-map-footer-note">
                Showing {totalVisibleTopics} topic{totalVisibleTopics === 1 ? '' : 's'} in{' '}
                {activeDomain.label}. Unavailable topics are excluded from completion totals.
              </div>
            </div>
          )}
        </div>

        {/* Sticky Topic Material Inspector */}
        <aside className="sd-topic-inspector" aria-label="Selected topic details">
          <AnimatePresence mode="wait">
            {selectedTopicItem ? (
              <motion.div
                key={selectedTopicItem.topic.id}
                className="sd-inspector-card"
                initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
                transition={{ duration: 0.18 }}
              >
                {/* Breadcrumb Path */}
                <div className="sd-inspector-crumbs">
                  <span>{selectedTopicItem.domainLabel}</span>
                  <ChevronRight size={11} aria-hidden="true" />
                  <span>{selectedTopicItem.subject.title}</span>
                  <ChevronRight size={11} aria-hidden="true" />
                  <span>{selectedTopicItem.group.title}</span>
                </div>

                {/* Status & Title */}
                <div className="sd-inspector-head">
                  <span className={`sd-state-pill state-${selectedTopicItem.state}`}>
                    {STATE_LABELS[selectedTopicItem.state]}
                  </span>
                  {selectedTopicItem.isAvailable && (
                    <button
                      type="button"
                      className={`pf-icon-btn ${selectedTopicItem.isBookmarked ? 'is-bookmarked' : ''}`}
                      onClick={() => onToggleBookmark(selectedTopicItem.topic.id)}
                      title={
                        selectedTopicItem.isBookmarked ? 'Remove bookmark' : 'Bookmark topic'
                      }
                      aria-label={
                        selectedTopicItem.isBookmarked ? 'Remove bookmark' : 'Bookmark topic'
                      }
                      style={{ width: '30px', height: '30px' }}
                    >
                      <Bookmark
                        size={13}
                        fill={selectedTopicItem.isBookmarked ? 'currentColor' : 'none'}
                      />
                    </button>
                  )}
                </div>

                <h3 className="sd-inspector-title">{selectedTopicItem.topic.title}</h3>

                {selectedTopicItem.topic.summary ? (
                  <p className="sd-inspector-summary">{selectedTopicItem.topic.summary}</p>
                ) : (
                  <p className="sd-inspector-summary muted">
                    {selectedTopicItem.isAvailable
                      ? 'Structured interactive study module ready for placement preparation.'
                      : 'This syllabus topic is scoped in the curriculum and awaiting study notes.'}
                  </p>
                )}

                {/* Structured Fact Sheet */}
                <div className="sd-inspector-facts">
                  <div className="sd-fact-row">
                    <span className="sd-fact-label">Completion</span>
                    <span className="sd-fact-val">
                      {selectedTopicItem.isCompleted
                        ? formatShortDate(selectedTopicItem.engagement?.completedAt)
                          ? `Completed on ${formatShortDate(selectedTopicItem.engagement?.completedAt)}`
                          : 'Marked completed'
                        : selectedTopicItem.isInProgress
                        ? 'In progress'
                        : selectedTopicItem.isAvailable
                        ? 'Not started yet'
                        : 'Unavailable (Coming soon)'}
                    </span>
                  </div>

                  <div className="sd-fact-row">
                    <span className="sd-fact-label">Practice Score</span>
                    <span className="sd-fact-val">
                      {selectedTopicItem.quizRecord && selectedTopicItem.quizRecord.answeredCount > 0
                        ? `${selectedTopicItem.quizRecord.bestScore}/${selectedTopicItem.quizRecord.totalQuestions} (${selectedTopicItem.quizRecord.bestAccuracyPct}% best)`
                        : selectedTopicItem.hasLiveQuiz
                        ? 'Quiz available — not attempted'
                        : selectedTopicItem.isAvailable
                        ? 'Notes module (no quiz yet)'
                        : 'Not applicable'}
                    </span>
                  </div>

                  <div className="sd-fact-row">
                    <span className="sd-fact-label">Material</span>
                    <span className="sd-fact-val">{selectedTopicItem.meta.extraMeta}</span>
                  </div>

                  {selectedTopicItem.topic.noteFile && (
                    <div className="sd-fact-row">
                      <span className="sd-fact-label">Source</span>
                      <span className="sd-fact-val mono">{selectedTopicItem.topic.noteFile}</span>
                    </div>
                  )}
                </div>

                {/* Highlights if available */}
                {selectedTopicItem.meta.highlights.length > 0 &&
                  selectedTopicItem.meta.highlights[0] !== selectedTopicItem.topic.summary && (
                    <div className="sd-inspector-highlights">
                      <span className="pf-section-eyebrow">Key Concepts Covered</span>
                      <ul>
                        {selectedTopicItem.meta.highlights.slice(0, 4).map((hl, idx) => (
                          <li key={idx}>{hl}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                {/* Actions */}
                {selectedTopicItem.isAvailable && selectedTopicItem.path ? (
                  <div className="sd-inspector-actions">
                    <Link to={selectedTopicItem.path} className="pf-btn-primary" style={{ width: '100%' }}>
                      <span>
                        {selectedTopicItem.isInProgress
                          ? 'Continue Learning'
                          : selectedTopicItem.isCompleted
                          ? 'Review Material'
                          : 'Open Learning Material'}
                      </span>
                      <ArrowRight size={14} />
                    </Link>

                    <div className="sd-inspector-secondary-btns">
                      {!selectedTopicItem.isCompleted && (
                        <button
                          type="button"
                          className="pf-btn-secondary"
                          onClick={() => onToggleInProgress(selectedTopicItem.topic.id)}
                          style={{ flex: 1 }}
                        >
                          <Sparkles size={13} />
                          <span>
                            {selectedTopicItem.isInProgress ? 'Clear In Progress' : 'Mark In Progress'}
                          </span>
                        </button>
                      )}
                      <button
                        type="button"
                        className="pf-btn-secondary"
                        onClick={() => onToggleComplete(selectedTopicItem.topic.id)}
                        style={{ flex: 1 }}
                      >
                        <Check size={13} />
                        <span>
                          {selectedTopicItem.isCompleted ? 'Mark Incomplete' : 'Mark Completed'}
                        </span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="sd-inspector-actions">
                    <div className="sd-unavailable-note">
                      <Lock size={14} aria-hidden="true" />
                      <span>
                        This topic is planned in the syllabus and not counted toward completed
                        learning material yet.
                      </span>
                    </div>
                    <button
                      type="button"
                      className="pf-btn-secondary"
                      onClick={onOpenAddNotesGuide}
                      style={{ width: '100%' }}
                    >
                      <Plus size={14} />
                      <span>Contribute Notes for This Topic</span>
                    </button>
                  </div>
                )}
              </motion.div>
            ) : (
              <div className="sd-inspector-empty">
                Select any topic tile from the map to inspect its status and study material.
              </div>
            )}
          </AnimatePresence>
        </aside>
      </div>
    </section>
  );
};
