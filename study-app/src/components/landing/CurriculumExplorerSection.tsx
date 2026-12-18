import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, ChevronRight, FileText, FolderOpen } from 'lucide-react';
import { syllabusData } from '../../data/syllabusData';
import { getTopicPath } from '../../data/seoRoutes';
import { getTopicDetailedMeta } from '../../data/landingCurriculumMeta';
import { EDITORIAL_EASE, SECTION_VIEWPORT, fadeUpVariants } from './motion';

interface QuickJumpTarget {
  label: string;
  subjectId: string;
  groupId: string;
  topicId: string;
}

const QUICK_JUMP_TOPICS: QuickJumpTarget[] = [
  { label: 'Binary Trees', subjectId: 'dsa-data-structures-algorithms', groupId: 'group-dsa-trees', topicId: 'dsa-trees-02-tree-traversals' },
  { label: 'Arrays', subjectId: 'dsa-data-structures-algorithms', groupId: 'group-dsa-linear', topicId: 'dsa-arrays' },
  { label: 'Strings', subjectId: 'dsa-data-structures-algorithms', groupId: 'group-dsa-linear', topicId: 'dsa-strings' },
  { label: 'Searching & Sorting', subjectId: 'dsa-data-structures-algorithms', groupId: 'group-dsa-linear', topicId: 'dsa-searching-and-sorting' },
  { label: 'Graphs', subjectId: 'dsa-data-structures-algorithms', groupId: 'group-dsa-bst-advanced', topicId: 'dsa-graphs' },
  { label: 'Dynamic Programming', subjectId: 'dsa-data-structures-algorithms', groupId: 'group-dsa-bst-advanced', topicId: 'dsa-dynamic-programming' },
  { label: 'SQL Joins', subjectId: 'sql-databases', groupId: 'group-sql-intermediate', topicId: 'sql-06-joins-relationships' },
  { label: 'Window Functions', subjectId: 'sql-databases', groupId: 'group-sql-advanced', topicId: 'sql-10-ranking-window-functions' },
  { label: 'Database Design', subjectId: 'sql-databases', groupId: 'group-sql-theory', topicId: 'sql-theory-database-design' },
  { label: 'Distributed Systems', subjectId: 'system-design-hld', groupId: 'group-hld-fundamentals', topicId: 'hld-distributed-systems' },
  { label: 'Docker', subjectId: 'devops-cloud-containers', groupId: 'group-devops-containerization', topicId: 'devops-docker' }
];

function getDomainTierLabel(section: string) {
  if (section === 'Foundation') return 'Foundation';
  if (section === 'Advance') return 'Advanced';
  return 'Technical';
}

export const CurriculumExplorerSection: React.FC = () => {
  const [selectedSubjectId, setSelectedSubjectId] = useState('dsa-data-structures-algorithms');
  const [selectedGroupId, setSelectedGroupId] = useState('group-dsa-trees');
  const [selectedTopicId, setSelectedTopicId] = useState('dsa-trees-02-tree-traversals');
  const prefersReducedMotion = useReducedMotion();

  const selectedSubject = useMemo(
    () => syllabusData.find(s => s.id === selectedSubjectId) || syllabusData[0],
    [selectedSubjectId]
  );

  const selectedGroup = useMemo(
    () =>
      selectedSubject.groups.find(g => g.id === selectedGroupId) || selectedSubject.groups[0],
    [selectedSubject, selectedGroupId]
  );

  const selectedTopic = useMemo(
    () => selectedGroup.topics.find(t => t.id === selectedTopicId) || selectedGroup.topics[0],
    [selectedGroup, selectedTopicId]
  );

  const detailMeta = useMemo(() => getTopicDetailedMeta(selectedTopic), [selectedTopic]);
  const isReady = selectedTopic.status === 'ready';
  const topicRoute = isReady ? getTopicPath(selectedTopic.id) : null;

  const handleSelectSubject = (subjectId: string) => {
    const subj = syllabusData.find(s => s.id === subjectId);
    if (!subj) return;
    const firstGroup = subj.groups[0];
    const firstReady = firstGroup?.topics.find(t => t.status === 'ready') || firstGroup?.topics[0];
    setSelectedSubjectId(subj.id);
    if (firstGroup) setSelectedGroupId(firstGroup.id);
    if (firstReady) setSelectedTopicId(firstReady.id);
  };

  const handleSelectGroup = (groupId: string) => {
    const grp = selectedSubject.groups.find(g => g.id === groupId);
    if (!grp) return;
    const firstTopic = grp.topics.find(t => t.status === 'ready') || grp.topics[0];
    setSelectedGroupId(grp.id);
    if (firstTopic) setSelectedTopicId(firstTopic.id);
  };

  const handleQuickJump = (target: QuickJumpTarget) => {
    setSelectedSubjectId(target.subjectId);
    setSelectedGroupId(target.groupId);
    setSelectedTopicId(target.topicId);
  };

  return (
    <section
      id="curriculum-explorer"
      className="lp-section"
      aria-labelledby="curriculum-heading"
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
            <span>Section 04 · Explore the Curriculum</span>
          </div>
          <h2 id="curriculum-heading" className="lp-section-title">
            Navigate from domain to <em>exact study material.</em>
          </h2>
          <p className="lp-section-desc">
            Inspect the complete syllabus tree across domains, subjects, topic groups, and live notes.
            Modules still in development are clearly marked as planned rather than completed.
          </p>
        </motion.div>

        {/* Quick Topic Jump Bar */}
        <div className="lp-quickjump-row" role="group" aria-label="Quick inspect curriculum topics">
          <span className="lp-mono" style={{ fontSize: '0.7rem', color: '#737373', marginRight: '0.25rem' }}>
            Inspect:
          </span>
          {QUICK_JUMP_TOPICS.map(item => {
            const active = selectedTopic.id === item.topicId;
            return (
              <button
                key={item.topicId}
                type="button"
                className={`lp-quickjump-btn ${active ? 'is-active' : ''}`}
                onClick={() => handleQuickJump(item)}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        {/* Live 5-Level Hierarchy Trail */}
        <div className="lp-hierarchy-trail" aria-label="Selected syllabus hierarchy path">
          <span>{getDomainTierLabel(selectedSubject.section)}</span>
          <ChevronRight size={13} aria-hidden="true" />
          <span>{selectedSubject.title}</span>
          <ChevronRight size={13} aria-hidden="true" />
          <span>{selectedGroup.title}</span>
          <ChevronRight size={13} aria-hidden="true" />
          <strong>{selectedTopic.title}</strong>
          <ChevronRight size={13} aria-hidden="true" />
          <span style={{ color: isReady ? '#4ADE80' : '#737373' }}>
            {isReady ? 'Material Ready' : 'Notes Needed'}
          </span>
        </div>

        {/* 4-Column Interactive Browser */}
        <div className="lp-explorer-shell">
          {/* Column 1: Subjects */}
          <div className="lp-explorer-col" role="listbox" aria-label="Subjects">
            <div className="lp-explorer-col-head">01 · Subject ({syllabusData.length})</div>
            {syllabusData.map(subject => {
              const readyCount = subject.groups.reduce(
                (sum, g) => sum + g.topics.filter(t => t.status === 'ready').length,
                0
              );
              const isSelected = subject.id === selectedSubject.id;
              return (
                <button
                  key={subject.id}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  className={`lp-explorer-item ${isSelected ? 'is-selected' : ''}`}
                  onClick={() => handleSelectSubject(subject.id)}
                >
                  <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {subject.title}
                  </span>
                  <span className="lp-mono" style={{ fontSize: '0.68rem', color: readyCount > 0 ? '#4ADE80' : '#52525B', flexShrink: 0 }}>
                    {readyCount > 0 ? `${readyCount}` : '0'}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Column 2: Topic Groups */}
          <div className="lp-explorer-col" role="listbox" aria-label="Topic Groups">
            <div className="lp-explorer-col-head">02 · Group ({selectedSubject.groups.length})</div>
            {selectedSubject.groups.map(group => {
              const readyInGroup = group.topics.filter(t => t.status === 'ready').length;
              const isSelected = group.id === selectedGroup.id;
              return (
                <button
                  key={group.id}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  className={`lp-explorer-item ${isSelected ? 'is-selected' : ''}`}
                  onClick={() => handleSelectGroup(group.id)}
                >
                  <span style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', minWidth: 0 }}>
                    <FolderOpen size={13} color={isSelected ? '#8B5CF6' : '#737373'} style={{ flexShrink: 0 }} />
                    <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {group.title}
                    </span>
                  </span>
                  <span className="lp-mono" style={{ fontSize: '0.68rem', color: readyInGroup > 0 ? '#A3A3A3' : '#52525B', flexShrink: 0 }}>
                    {group.topics.length}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Column 3: Topics */}
          <div className="lp-explorer-col" role="listbox" aria-label="Topics">
            <div className="lp-explorer-col-head">03 · Topic ({selectedGroup.topics.length})</div>
            {selectedGroup.topics.map(topic => {
              const topicReady = topic.status === 'ready';
              const isSelected = topic.id === selectedTopic.id;
              return (
                <button
                  key={topic.id}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  className={`lp-explorer-item ${isSelected ? 'is-selected' : ''}`}
                  onClick={() => setSelectedTopicId(topic.id)}
                >
                  <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', minWidth: 0 }}>
                    <span className={topicReady ? 'lp-dot-ready' : 'lp-dot-planned'} aria-hidden="true" />
                    <span
                      style={{
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                        color: isSelected ? '#F5F5F5' : topicReady ? '#D4D4D8' : '#737373'
                      }}
                    >
                      {topic.title}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>

          {/* Column 4: Material Inspector */}
          <div className="lp-explorer-detail">
            <AnimatePresence mode="wait">
              <motion.div
                key={selectedTopic.id}
                initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
                transition={{ duration: 0.22, ease: EDITORIAL_EASE }}
                style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem', height: '100%', justifyContent: 'space-between' }}
              >
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem' }}>
                    <span className={`lp-status-badge ${isReady ? 'is-available' : ''}`}>
                      <span className={isReady ? 'lp-dot-ready' : 'lp-dot-planned'} aria-hidden="true" />
                      {isReady ? 'Notes Available · Ready' : 'Syllabus Planned · Notes Needed'}
                    </span>
                    <span className="lp-mono" style={{ fontSize: '0.72rem', color: '#737373' }}>
                      {detailMeta.estimatedTime}
                    </span>
                  </div>

                  <div>
                    <h3 className="lp-serif" style={{ fontSize: '1.85rem', lineHeight: 1.1, color: '#F5F5F5', marginBottom: '0.55rem' }}>
                      {selectedTopic.title}
                    </h3>
                    <p style={{ fontSize: '0.9rem', lineHeight: 1.6, color: '#A3A3A3' }}>
                      {selectedTopic.summary ||
                        `Scoped inside ${selectedSubject.title} → ${selectedGroup.title}. Structured markdown notes and examples are slated for this module.`}
                    </p>
                  </div>

                  {detailMeta.highlights.length > 0 && (
                    <div style={{ borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: '0.9rem' }}>
                      <div className="lp-mono" style={{ fontSize: '0.68rem', color: '#737373', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.55rem' }}>
                        {isReady ? 'Included Learning Material' : 'Planned Scope Outline'}
                      </div>
                      <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                        {detailMeta.highlights.map((point, idx) => (
                          <li
                            key={idx}
                            style={{
                              fontSize: '0.83rem',
                              color: isReady ? '#D4D4D8' : '#737373',
                              display: 'flex',
                              alignItems: 'flex-start',
                              gap: '0.5rem'
                            }}
                          >
                            <FileText size={13} color={isReady ? '#8B5CF6' : '#52525B'} style={{ marginTop: '0.2rem', flexShrink: 0 }} />
                            <span>{point}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem', paddingTop: '1rem', borderTop: '1px solid rgba(255,255,255,0.08)' }}>
                  <div className="lp-mono" style={{ fontSize: '0.72rem', color: '#737373' }}>
                    {topicRoute ? `Route: ${topicRoute}` : detailMeta.extraMeta}
                  </div>

                  {topicRoute ? (
                    <Link to={topicRoute} className="lp-btn-primary">
                      <span>Open Learning Material</span>
                      <ArrowRight size={14} />
                    </Link>
                  ) : (
                    <Link to="/platform" className="lp-btn-secondary">
                      <span>Explore Live Modules</span>
                      <ArrowRight size={14} />
                    </Link>
                  )}
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
};
