import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { SubjectArea, Topic, TopicGroup } from '../types/syllabus';
import { getTopicPath } from '../data/seoRoutes';
import {
  ArrowRight,
  Award,
  BookOpen,
  Calculator,
  CheckCircle2,
  Circle,
  Clock,
  Code,
  Container,
  Database,
  FileText,
  Layers,
  Search,
  Server,
  X
} from 'lucide-react';

interface DashboardProps {
  syllabus: SubjectArea[];
  onSelectTopic: (topicId: string) => void;
  onOpenAddNotesGuide: () => void;
  completedTopics: string[];
  onToggleCompleteTopic?: (topicId: string, e?: React.MouseEvent) => void;
}

interface AddedSubjectSummary {
  subject: SubjectArea;
  totalTopics: number;
  readyCount: number;
  addedPct: number;
  completedCount: number;
}

interface ReadyIndexItem {
  index: number;
  topic: Topic;
  group: TopicGroup;
  subject: SubjectArea;
  path: string;
}

const getSubjectIcon = (subjectId: string, size = 17) => {
  switch (subjectId) {
    case 'foundation-numerical-ability':
      return <Calculator size={size} aria-hidden="true" />;
    case 'dsa-data-structures-algorithms':
      return <Code size={size} aria-hidden="true" />;
    case 'system-design-hld':
      return <Server size={size} aria-hidden="true" />;
    case 'devops-cloud-containers':
      return <Container size={size} aria-hidden="true" />;
    case 'sql-databases':
      return <Database size={size} aria-hidden="true" />;
    default:
      return <BookOpen size={size} aria-hidden="true" />;
  }
};

const getSectionTagClass = (section: SubjectArea['section']) => {
  if (section === 'System Design') return 'hld';
  if (section === 'DevOps') return 'devops';
  if (section === 'SQL') return 'sql';
  return '';
};

export const Dashboard: React.FC<DashboardProps> = ({
  syllabus,
  completedTopics,
  onToggleCompleteTopic
}) => {
  const [selectedSubjectFilter, setSelectedSubjectFilter] = useState<string>('all');
  const [indexSearch, setIndexSearch] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'done'>('all');

  const {
    addedSubjects,
    singleUpcomingSubject,
    readyItems,
    completedReadyCount,
    studentProgressPct,
    overallAddedPct,
    totalSyllabusTopics
  } = useMemo(() => {
    const added: AddedSubjectSummary[] = [];
    const unadded: SubjectArea[] = [];
    const items: ReadyIndexItem[] = [];
    let allTopicsCount = 0;

    syllabus.forEach(subject => {
      const allTopicsInSubject = subject.groups.flatMap(g => g.topics);
      const readyTopicsInSubject = allTopicsInSubject.filter(t => t.status === 'ready');
      allTopicsCount += allTopicsInSubject.length;

      if (readyTopicsInSubject.length > 0) {
        const total = allTopicsInSubject.length;
        const ready = readyTopicsInSubject.length;
        const addedPct = total > 0 ? Math.round((ready / total) * 100) : 0;
        const completedInSubject = readyTopicsInSubject.filter(t =>
          completedTopics.includes(t.id)
        ).length;

        added.push({
          subject,
          totalTopics: total,
          readyCount: ready,
          addedPct,
          completedCount: completedInSubject
        });

        subject.groups.forEach(group => {
          group.topics.forEach(topic => {
            if (topic.status === 'ready') {
              items.push({
                index: items.length + 1,
                topic,
                group,
                subject,
                path: getTopicPath(topic.id)
              });
            }
          });
        });
      } else {
        unadded.push(subject);
      }
    });

    const readyIds = new Set(items.map(i => i.topic.id));
    const doneReady = completedTopics.filter(id => readyIds.has(id)).length;
    const progressPct = items.length > 0 ? Math.round((doneReady / items.length) * 100) : 0;
    const overallPct = allTopicsCount > 0 ? Math.round((items.length / allTopicsCount) * 100) : 0;

    // Pick at most one unadded subject to show as "Upcoming"
    const upcoming =
      unadded.find(s => s.id === 'sql-databases') || unadded[0] || null;

    return {
      addedSubjects: added,
      singleUpcomingSubject: upcoming,
      readyItems: items,
      completedReadyCount: doneReady,
      studentProgressPct: progressPct,
      overallAddedPct: overallPct,
      totalSyllabusTopics: allTopicsCount
    };
  }, [syllabus, completedTopics]);

  const filteredIndexItems = useMemo(() => {
    const query = indexSearch.trim().toLowerCase();
    return readyItems.filter(item => {
      if (selectedSubjectFilter !== 'all' && item.subject.id !== selectedSubjectFilter) {
        return false;
      }

      const isDone = completedTopics.includes(item.topic.id);
      if (statusFilter === 'done' && !isDone) return false;
      if (statusFilter === 'pending' && isDone) return false;

      if (!query) return true;
      return (
        item.topic.title.toLowerCase().includes(query) ||
        item.subject.title.toLowerCase().includes(query) ||
        item.group.title.toLowerCase().includes(query) ||
        item.path.toLowerCase().includes(query)
      );
    });
  }, [readyItems, selectedSubjectFilter, statusFilter, indexSearch, completedTopics]);

  const handleToggleSubjectFilter = (subjectId: string) => {
    setSelectedSubjectFilter(prev => (prev === subjectId ? 'all' : subjectId));
  };

  return (
    <div className="dashboard-container dashboard-clean">
      {/* About This Site Header */}
      <section className="dashboard-welcome-header">
        <div className="welcome-header-content">
          <div className="welcome-badge-row">
            <span className="subject-section-tag">About ReadyForPlac</span>
            <span className="subject-difficulty-tag">
              Placement Ready Portal
            </span>
          </div>
          <h1 className="welcome-headline">Learn, Revise &amp; Track Placement Readiness</h1>
          <p className="welcome-subtext">
            Structured notes, formulas, solved examples, and progress tracking for campus placements &amp; tech interviews.
          </p>
        </div>
      </section>

      {/* Clean 3-Card Summary Row */}
      <section className="dashboard-stats-grid dashboard-stats-grid-3" aria-label="Study summary">
        <div className="dashboard-stat-card">
          <div className="stat-card-header">
            <span className="stat-card-label">Added Subjects</span>
            <div className="stat-icon-wrap emerald">
              <Layers size={18} />
            </div>
          </div>
          <div className="stat-card-number">{addedSubjects.length}</div>
          <div className="stat-card-footer">
            <span>Subjects with live notes</span>
          </div>
        </div>

        <div className="dashboard-stat-card">
          <div className="stat-card-header">
            <span className="stat-card-label">Notes &amp; Pages</span>
            <div className="stat-icon-wrap slate">
              <FileText size={18} />
            </div>
          </div>
          <div className="stat-card-number" style={{ color: 'var(--primary-action)' }}>
            {readyItems.length}
          </div>
          <div className="stat-card-footer">
            <span>{overallAddedPct}% of {totalSyllabusTopics} planned topics added</span>
          </div>
        </div>

        <div className="dashboard-stat-card">
          <div className="stat-card-header">
            <span className="stat-card-label">Student Progress</span>
            <div className="stat-icon-wrap emerald">
              <Award size={18} />
            </div>
          </div>
          <div className="stat-card-number" style={{ color: 'var(--primary-action)' }}>
            {studentProgressPct}%
          </div>
          <div className="stat-card-footer">
            <span>{completedReadyCount} of {readyItems.length} pages completed</span>
          </div>
        </div>
      </section>

      {/* Added Subjects & Percentage Coverage */}
      <section aria-label="Added subjects coverage">
        <div className="dashboard-section-header">
          <div>
            <h2 className="dashboard-section-title">Added Subjects</h2>
            <p className="dashboard-section-desc">
              Only subjects with live notes are listed below, showing how much is added in percentage. Click any subject to filter the index.
            </p>
          </div>
          {selectedSubjectFilter !== 'all' && (
            <button
              type="button"
              className="index-clear-filter-btn"
              onClick={() => setSelectedSubjectFilter('all')}
            >
              Show All Subjects
            </button>
          )}
        </div>

        <div className="subjects-grid">
          {addedSubjects.map(({ subject, totalTopics, readyCount, addedPct, completedCount }) => {
            const isSelected = selectedSubjectFilter === subject.id;
            return (
              <button
                key={subject.id}
                type="button"
                className={`subject-card subject-card-interactive ${isSelected ? 'is-selected' : ''}`}
                onClick={() => handleToggleSubjectFilter(subject.id)}
                aria-pressed={isSelected}
              >
                <div style={{ width: '100%' }}>
                  <div className="subject-card-header">
                    <span className={`subject-section-tag ${getSectionTagClass(subject.section)}`}>
                      {getSubjectIcon(subject.id, 13)}
                      <span>{subject.section}</span>
                    </span>
                    <span className="subject-added-pct-badge">{addedPct}% Added</span>
                  </div>

                  <h3 className="subject-card-title">{subject.title}</h3>

                  <div className="subject-coverage-bar-wrap" aria-hidden="true">
                    <div
                      className="subject-coverage-bar-fill"
                      style={{ width: `${addedPct}%` }}
                    />
                  </div>
                </div>

                <div className="subject-progress-footer" style={{ width: '100%' }}>
                  <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', fontWeight: 600 }}>
                    {readyCount} / {totalTopics} notes &bull; {completedCount} done
                  </span>
                  <span className="subject-filter-hint">
                    {isSelected ? 'Filtered ✓' : 'Filter Index'}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* At most ONE unadded subject as a clean upcoming note */}
        {singleUpcomingSubject && (
          <div className="upcoming-subject-strip">
            <div className="upcoming-subject-left">
              <Clock size={15} color="var(--text-muted)" aria-hidden="true" />
              <span>
                <strong>Upcoming (Not Added Yet):</strong> {singleUpcomingSubject.title}
              </span>
            </div>
            <span className="topic-status-pill needed">0% Added</span>
          </div>
        )}
      </section>

      {/* Student Index System — All Available Notes & Pages */}
      <section className="student-index-section" aria-label="Student Index">
        <div className="student-index-header">
          <div>
            <h2 className="dashboard-section-title">
              Student Index ({filteredIndexItems.length} {filteredIndexItems.length === 1 ? 'Page' : 'Pages'})
            </h2>
            <p className="dashboard-section-desc">
              Complete directory of all active study notes, names, and page routes in the system.
            </p>
          </div>

          <div className="student-index-search-wrap">
            <Search size={14} className="student-index-search-icon" aria-hidden="true" />
            <input
              type="search"
              className="student-index-search-input"
              placeholder="Filter by topic, subject, or page..."
              value={indexSearch}
              onChange={e => setIndexSearch(e.target.value)}
              aria-label="Filter student index"
            />
            {indexSearch && (
              <button
                type="button"
                className="student-index-search-clear"
                onClick={() => setIndexSearch('')}
                aria-label="Clear index search"
              >
                <X size={13} />
              </button>
            )}
          </div>
        </div>

        {/* Filter Controls: Subject Tabs + Completion Status */}
        <div className="student-index-toolbar">
          <div className="student-index-tabs" role="tablist" aria-label="Filter index by subject">
            <button
              type="button"
              role="tab"
              aria-selected={selectedSubjectFilter === 'all'}
              className={`index-filter-pill ${selectedSubjectFilter === 'all' ? 'active' : ''}`}
              onClick={() => setSelectedSubjectFilter('all')}
            >
              All ({readyItems.length})
            </button>
            {addedSubjects.map(({ subject, readyCount }) => (
              <button
                key={subject.id}
                type="button"
                role="tab"
                aria-selected={selectedSubjectFilter === subject.id}
                className={`index-filter-pill ${selectedSubjectFilter === subject.id ? 'active' : ''}`}
                onClick={() => setSelectedSubjectFilter(subject.id)}
              >
                {subject.title} ({readyCount})
              </button>
            ))}
          </div>

          <div className="student-index-status-tabs" role="group" aria-label="Filter by completion status">
            {(['all', 'pending', 'done'] as const).map(status => (
              <button
                key={status}
                type="button"
                className={`index-status-pill ${statusFilter === status ? 'active' : ''}`}
                onClick={() => setStatusFilter(status)}
              >
                {status === 'all' ? 'All' : status === 'pending' ? 'To Study' : 'Completed'}
              </button>
            ))}
          </div>
        </div>

        {/* Index Table / List */}
        {filteredIndexItems.length === 0 ? (
          <div className="student-index-empty">
            <p>No live notes match your current filter.</p>
            <button
              type="button"
              className="index-clear-filter-btn"
              onClick={() => {
                setSelectedSubjectFilter('all');
                setStatusFilter('all');
                setIndexSearch('');
              }}
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="student-index-list">
            <div className="student-index-list-head" aria-hidden="true">
              <span>#</span>
              <span>Topic Name</span>
              <span>Subject</span>
              <span>Page</span>
            </div>

            {filteredIndexItems.map((item, idx) => {
              const isDone = completedTopics.includes(item.topic.id);

              return (
                <div
                  key={item.topic.id}
                  className={`student-index-row ${isDone ? 'is-done' : ''}`}
                >
                  <div className="index-col-num">
                    {onToggleCompleteTopic ? (
                      <button
                        type="button"
                        className={`index-check-btn ${isDone ? 'checked' : ''}`}
                        onClick={e => onToggleCompleteTopic(item.topic.id, e)}
                        title={isDone ? 'Mark as incomplete' : 'Mark as completed'}
                        aria-label={isDone ? `Mark ${item.topic.title} as incomplete` : `Mark ${item.topic.title} as completed`}
                      >
                        {isDone ? (
                          <CheckCircle2 size={16} color="var(--primary-action)" />
                        ) : (
                          <Circle size={16} color="var(--border-control)" />
                        )}
                      </button>
                    ) : null}
                    <span className="index-serial">{String(idx + 1).padStart(2, '0')}</span>
                  </div>

                  <div className="index-col-title">
                    <Link
                      to={item.path}
                      className="student-index-link"
                      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                    >
                      {item.topic.title}
                    </Link>
                  </div>

                  <div className="index-col-subject">
                    <span className={`subject-section-tag ${getSectionTagClass(item.subject.section)}`}>
                      {item.subject.title}
                    </span>
                  </div>

                  <div className="index-col-action">
                    <Link
                      to={item.path}
                      className="index-open-btn"
                      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                    >
                      <span>Open</span>
                      <ArrowRight size={13} />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
