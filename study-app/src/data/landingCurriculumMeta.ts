import { dsaRegistry } from './dsaRegistry';
import { systemDesignRegistry } from './systemDesignRegistry';
import { devopsRegistry } from './devopsRegistry';
import { sqlRegistry } from './sqlRegistry';
import { Topic } from '../types/syllabus';

export function getTopicDetailedMeta(topic: Topic) {
  if (topic.id.startsWith('dsa-') && dsaRegistry[topic.id]) {
    const d = dsaRegistry[topic.id];
    return {
      estimatedTime: d.estimatedTime,
      highlights: d.topicsCovered.slice(0, 5),
      extraMeta: `${d.problemCount} interview problems · ${d.difficulty}`
    };
  }
  if (topic.id.startsWith('hld-') && systemDesignRegistry[topic.id]) {
    const h = systemDesignRegistry[topic.id];
    return {
      estimatedTime: h.estimatedTime,
      highlights: h.topicsCovered.slice(0, 5),
      extraMeta: h.scaleMetrics?.dau
        ? `Scale target: ${h.scaleMetrics.dau} DAU`
        : `${h.category} · ${h.difficulty}`
    };
  }
  if (topic.id.startsWith('devops-') && devopsRegistry[topic.id]) {
    const dv = devopsRegistry[topic.id];
    return {
      estimatedTime: dv.estimatedTime,
      highlights: dv.topicsCovered.slice(0, 5),
      extraMeta: `${dv.category} · ${dv.difficulty}`
    };
  }
  if (topic.id.startsWith('sql-') && sqlRegistry[topic.id]) {
    const sq = sqlRegistry[topic.id];
    return {
      estimatedTime: sq.questionNumbers ? `Q. ${sq.questionNumbers}` : 'Core Theory',
      highlights: sq.topicsToCover.slice(0, 5),
      extraMeta: `${sq.practiceQuestions.length} scoped SQL drills · ${sq.difficulty}`
    };
  }

  return {
    estimatedTime: topic.formulaCount ? `${topic.formulaCount} formulas` : 'Syllabus Module',
    highlights: topic.summary ? [topic.summary] : [],
    extraMeta:
      topic.status === 'ready' && topic.exampleCount
        ? `${topic.exampleCount} worked examples`
        : topic.tag || 'Structured module'
  };
}
