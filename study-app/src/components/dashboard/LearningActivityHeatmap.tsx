import React, { useMemo, useState } from 'react';
import { Calendar, Flame, Info } from 'lucide-react';
import { ActivityLogMap, TopicEngagementMap } from '../../services/learningAnalytics';
import {
  HeatmapDayCell,
  TopicAnalyticsItem,
  computeActivityHeatmap
} from '../../utils/dashboardCalculations';

interface LearningActivityHeatmapProps {
  activityLog: ActivityLogMap;
  completedTopics: string[];
  engagements: TopicEngagementMap;
  topicItemById: Record<string, TopicAnalyticsItem>;
}

const PERIOD_OPTIONS: { value: 30 | 90 | 180 | 365; label: string }[] = [
  { value: 30, label: '30D' },
  { value: 90, label: '90D' },
  { value: 180, label: '6M' },
  { value: 365, label: '1Y' }
];

const WEEKDAY_LABELS = ['', 'Mon', '', 'Wed', '', 'Fri', ''];

export const LearningActivityHeatmap: React.FC<LearningActivityHeatmapProps> = ({
  activityLog,
  completedTopics,
  engagements,
  topicItemById
}) => {
  const [periodDays, setPeriodDays] = useState<30 | 90 | 180 | 365>(180);
  const [hoveredCell, setHoveredCell] = useState<HeatmapDayCell | null>(null);

  const summary = useMemo(
    () =>
      computeActivityHeatmap(
        activityLog,
        completedTopics,
        engagements,
        topicItemById,
        periodDays
      ),
    [activityLog, completedTopics, engagements, topicItemById, periodDays]
  );

  // Month labels aligned to week columns
  const monthLabels = useMemo(() => {
    const labels: { colIndex: number; text: string }[] = [];
    let lastMonth = '';
    summary.weeks.forEach((week, idx) => {
      const firstReal = week.find(d => !d.isFuturePadding);
      if (!firstReal) return;
      const [year, month] = firstReal.date.split('-').map(Number);
      const monthName = new Date(year, month - 1, 1).toLocaleDateString('en-US', {
        month: 'short'
      });
      if (monthName !== lastMonth) {
        labels.push({ colIndex: idx, text: monthName });
        lastMonth = monthName;
      }
    });
    return labels;
  }, [summary.weeks]);

  const resolveTitles = (ids: string[]) =>
    ids.map(id => topicItemById[id]?.topic.title || id).slice(0, 3);

  return (
    <section className="sd-panel" aria-labelledby="learning-activity-heading">
      <div className="sd-panel-head">
        <div className="sd-panel-title-wrap">
          <span className="pf-section-eyebrow">Section 4 · Learning Activity</span>
          <h2 id="learning-activity-heading" className="pf-section-heading">
            Meaningful Study &amp; Practice Activity
          </h2>
          <p className="sd-panel-sub">
            Tracks genuine study milestones: completed topics, practice quiz answers, and deep
            reading sessions. Opening a page alone is never counted.
          </p>
        </div>

        {/* Period Switcher */}
        <div className="sd-segmented-control" role="tablist" aria-label="Activity period">
          {PERIOD_OPTIONS.map(opt => (
            <button
              key={opt.value}
              type="button"
              role="tab"
              aria-selected={periodDays === opt.value}
              className={`sd-seg-btn ${periodDays === opt.value ? 'is-active' : ''}`}
              onClick={() => {
                setPeriodDays(opt.value);
                setHoveredCell(null);
              }}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Real Activity Summary Strip */}
      <div className="sd-activity-stats-row">
        <div className="sd-activity-stat">
          <span className="sd-activity-stat-label">Active Days ({periodDays}d)</span>
          <span className="sd-activity-stat-val">{summary.activeDaysCount}</span>
        </div>
        <div className="sd-activity-stat">
          <span className="sd-activity-stat-label">Current Streak</span>
          <span className="sd-activity-stat-val">
            <Flame size={13} className="inline-icon" aria-hidden="true" />
            {summary.currentStreakDays} {summary.currentStreakDays === 1 ? 'day' : 'days'}
          </span>
        </div>
        <div className="sd-activity-stat">
          <span className="sd-activity-stat-label">Topics Completed</span>
          <span className="sd-activity-stat-val">{summary.totalCompletedInRange}</span>
        </div>
        <div className="sd-activity-stat">
          <span className="sd-activity-stat-label">Quiz Answers</span>
          <span className="sd-activity-stat-val">{summary.totalQuestionsInRange}</span>
        </div>
        <div className="sd-activity-stat">
          <span className="sd-activity-stat-label">Deep Study Sessions</span>
          <span className="sd-activity-stat-val">{summary.totalSessionsInRange}</span>
        </div>
      </div>

      {/* Empty Honest State Notice when no timestamped events exist yet */}
      {!summary.hasAnyLoggedActivity && (
        <div className="sd-honesty-banner">
          <Info size={14} aria-hidden="true" />
          <span>
            No timestamped study or practice sessions logged yet. Your contribution grid stays blank
            until you complete a topic, answer practice questions, or read through a guide.
            {summary.legacyCompletedWithoutDatesCount > 0 &&
              ` (${summary.legacyCompletedWithoutDatesCount} earlier topic${
                summary.legacyCompletedWithoutDatesCount === 1 ? '' : 's'
              } marked complete prior to date tracking.)`}
          </span>
        </div>
      )}

      {/* Contribution Heatmap Grid */}
      <div className="sd-heatmap-shell">
        <div className="sd-heatmap-scroll">
          {/* Month Header */}
          <div className="sd-heatmap-months" style={{ gridTemplateColumns: `28px repeat(${summary.weeks.length}, minmax(12px, 1fr))` }}>
            <span />
            {summary.weeks.map((_, idx) => {
              const found = monthLabels.find(m => m.colIndex === idx);
              return (
                <span key={idx} className="sd-heatmap-month-lbl">
                  {found ? found.text : ''}
                </span>
              );
            })}
          </div>

          <div className="sd-heatmap-grid-row">
            {/* Weekday Axis */}
            <div className="sd-heatmap-weekdays" aria-hidden="true">
              {WEEKDAY_LABELS.map((lbl, idx) => (
                <span key={idx} className="sd-heatmap-weekday-lbl">
                  {lbl}
                </span>
              ))}
            </div>

            {/* Week Columns */}
            <div
              className="sd-heatmap-weeks"
              style={{
                gridTemplateColumns: `repeat(${summary.weeks.length}, minmax(12px, 1fr))`
              }}
              role="grid"
              aria-label={`Daily learning activity over the last ${periodDays} days`}
            >
              {summary.weeks.map((week, wIdx) => (
                <div key={wIdx} className="sd-heatmap-week-col">
                  {week.map(cell => {
                    if (cell.isFuturePadding) {
                      return <span key={cell.date} className="sd-heatmap-cell is-pad" aria-hidden="true" />;
                    }
                    const isFocused = hoveredCell?.date === cell.date;
                    return (
                      <button
                        key={cell.date}
                        type="button"
                        className={`sd-heatmap-cell lvl-${cell.level} ${
                          cell.isToday ? 'is-today' : ''
                        } ${isFocused ? 'is-focused' : ''}`}
                        onMouseEnter={() => setHoveredCell(cell)}
                        onFocus={() => setHoveredCell(cell)}
                        onClick={() => setHoveredCell(cell)}
                        aria-label={`${cell.label}: ${cell.topicsCompleted.length} completed, ${cell.questionsAnswered} quiz answers, ${cell.studySessions.length} study sessions`}
                      />
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Interactive Tooltip / Day Inspector + Scale Legend */}
        <div className="sd-heatmap-footer">
          <div className="sd-heatmap-tooltip-bar">
            <Calendar size={13} aria-hidden="true" />
            {hoveredCell ? (
              <div className="sd-heatmap-day-detail">
                <strong>{hoveredCell.label}</strong>
                {hoveredCell.count === 0 ? (
                  <span className="muted"> — No recorded learning activity</span>
                ) : (
                  <span>
                    {' — '}
                    {hoveredCell.topicsCompleted.length > 0 &&
                      `${hoveredCell.topicsCompleted.length} completed (${resolveTitles(
                        hoveredCell.topicsCompleted
                      ).join(', ')})`}
                    {hoveredCell.topicsCompleted.length > 0 &&
                      (hoveredCell.questionsAnswered > 0 || hoveredCell.studySessions.length > 0) &&
                      ' · '}
                    {hoveredCell.questionsAnswered > 0 &&
                      `${hoveredCell.questionsAnswered} quiz question${
                        hoveredCell.questionsAnswered === 1 ? '' : 's'
                      } answered`}
                    {hoveredCell.questionsAnswered > 0 &&
                      hoveredCell.studySessions.length > 0 &&
                      ' · '}
                    {hoveredCell.studySessions.length > 0 &&
                      `${hoveredCell.studySessions.length} deep study session${
                        hoveredCell.studySessions.length === 1 ? '' : 's'
                      }`}
                  </span>
                )}
              </div>
            ) : (
              <span className="muted">
                Hover or tap any day square to inspect completed modules and practice sessions.
              </span>
            )}
          </div>

          <div className="sd-heatmap-scale" aria-hidden="true">
            <span>Less</span>
            <span className="sd-heatmap-cell lvl-0" />
            <span className="sd-heatmap-cell lvl-1" />
            <span className="sd-heatmap-cell lvl-2" />
            <span className="sd-heatmap-cell lvl-3" />
            <span className="sd-heatmap-cell lvl-4" />
            <span>More</span>
          </div>
        </div>
      </div>
    </section>
  );
};
