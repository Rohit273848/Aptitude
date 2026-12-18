import { syllabusData } from './syllabusData';
import { getTopicPath } from './seoRoutes';
import { SubjectArea, Topic } from '../types/syllabus';

export type LearningDomainKey = 'FOUNDATION' | 'ADVANCED' | 'TECHNICAL';

export interface DomainCategoryConfig {
  key: LearningDomainKey;
  indexLabel: string;
  title: string;
  subtitle: string;
  sections: SubjectArea['section'][];
  subjects: SubjectArea[];
}

export interface PlatformStatsSummary {
  totalSubjects: number;
  totalGroups: number;
  totalTopics: number;
  readyTopicsCount: number;
  plannedTopicsCount: number;
  liveSubjectsCount: number;
}

export function getPlatformSummary(): PlatformStatsSummary {
  let totalGroups = 0;
  let totalTopics = 0;
  let readyTopicsCount = 0;
  let liveSubjectsCount = 0;

  for (const subject of syllabusData) {
    totalGroups += subject.groups.length;
    let subjectReady = 0;
    for (const group of subject.groups) {
      totalTopics += group.topics.length;
      for (const topic of group.topics) {
        if (topic.status === 'ready') {
          readyTopicsCount += 1;
          subjectReady += 1;
        }
      }
    }
    if (subjectReady > 0) liveSubjectsCount += 1;
  }

  return {
    totalSubjects: syllabusData.length,
    totalGroups,
    totalTopics,
    readyTopicsCount,
    plannedTopicsCount: totalTopics - readyTopicsCount,
    liveSubjectsCount
  };
}

export function getGroupedDomains(): DomainCategoryConfig[] {
  return [
    {
      key: 'FOUNDATION',
      indexLabel: '01',
      title: 'Foundation',
      subtitle: 'Core numerical fluency, logical deduction, and verbal precision for screening tests.',
      sections: ['Foundation'],
      subjects: syllabusData.filter(s => s.section === 'Foundation')
    },
    {
      key: 'ADVANCED',
      indexLabel: '02',
      title: 'Advanced',
      subtitle: 'Multi-step quantitative problem solving and complex deductive reasoning.',
      sections: ['Advance'],
      subjects: syllabusData.filter(s => s.section === 'Advance')
    },
    {
      key: 'TECHNICAL',
      indexLabel: '03',
      title: 'Technical',
      subtitle: 'Algorithms, high-level system design, container infrastructure, and relational SQL.',
      sections: ['DSA', 'System Design', 'DevOps', 'SQL'],
      subjects: syllabusData.filter(
        s => s.section === 'DSA' || s.section === 'System Design' || s.section === 'DevOps' || s.section === 'SQL'
      )
    }
  ];
}

export function getSubjectMetrics(subject: SubjectArea, completedTopics: string[]) {
  const allTopics: Topic[] = subject.groups.flatMap(g => g.topics);
  const readyTopics = allTopics.filter(t => t.status === 'ready');
  const completedReadyCount = readyTopics.filter(t => completedTopics.includes(t.id)).length;
  const firstReadyTopic = readyTopics[0] || null;

  return {
    totalCount: allTopics.length,
    readyCount: readyTopics.length,
    neededCount: allTopics.length - readyTopics.length,
    completedReadyCount,
    firstReadyPath: firstReadyTopic ? getTopicPath(firstReadyTopic.id) : null,
    firstReadyTopic
  };
}

export interface RoadmapFeatureItem {
  id: string;
  number: string;
  title: string;
  category: string;
  status: 'available' | 'upcoming';
  description: string;
  route?: string;
}

/**
 * Modular, data-driven registry for Section 08 (More Placement Features).
 * Append new capabilities here without changing component layout code.
 */
export const PLATFORM_CAPABILITY_ROADMAP: RoadmapFeatureItem[] = [
  {
    id: 'cap-structured-notes',
    number: '01',
    title: 'Interactive Topic Guides & Formulas',
    category: 'Live Now',
    status: 'available',
    description:
      '20 complete study guides across Quantitative Aptitude, Binary Trees, BST, Greedy Algorithms, HLD Foundations, and Docker with KaTeX math and copyable templates.',
    route: '/platform'
  },
  {
    id: 'cap-dry-run-visuals',
    number: '02',
    title: 'Algorithm Dry-Run & HLD Estimators',
    category: 'Live Now',
    status: 'available',
    description:
      'Step-by-step algorithm execution visualizers, QPS capacity calculators, and an interactive docker run command builder inside existing lessons.',
    route: '/dsa/greedy-algorithms'
  },
  {
    id: 'cap-company-prep',
    number: '03',
    title: 'Company-Specific Preparation Tracks',
    category: 'Upcoming',
    status: 'upcoming',
    description:
      'Dedicated exam blueprints and difficulty weightings tailored to TCS NQT, Infosys DSE/SP, Cognizant, Wipro, and product-engineering hiring loops.'
  },
  {
    id: 'cap-coding-practice',
    number: '04',
    title: 'Interactive Coding Practice',
    category: 'Upcoming',
    status: 'upcoming',
    description:
      'Curated problem sets aligned directly with each DSA module—progressing from foundational array invariants to graphs and dynamic programming.'
  },
  {
    id: 'cap-mock-assessments',
    number: '05',
    title: 'Timed Mock Assessments',
    category: 'Upcoming',
    status: 'upcoming',
    description:
      'Full-length timed aptitude and coding simulations mirroring real campus placement test sections and strict cutoff pacing.'
  },
  {
    id: 'cap-interview-qa',
    number: '06',
    title: 'Technical & Behavioral Interview Prep',
    category: 'Upcoming',
    status: 'upcoming',
    description:
      'Structured technical interview questions across DBMS, OS, Computer Networks, OOP, and project architecture walkthroughs.'
  },
  {
    id: 'cap-resume-roadmaps',
    number: '07',
    title: 'Resume Preparation & Role Roadmaps',
    category: 'Upcoming',
    status: 'upcoming',
    description:
      'Engineering resume checklists, ATS phrasing audits, and semester-by-semester placement roadmaps.'
  },
  {
    id: 'cap-analytics',
    number: '08',
    title: 'Granular Mastery & Revision Tracking',
    category: 'Upcoming',
    status: 'upcoming',
    description:
      'Extending local topic completion into spaced revision queues, weak-area diagnostics, and domain readiness breakdowns.'
  }
];

export function getNextRecommendedTopicPath(completedTopics: string[]): string {
  for (const subject of syllabusData) {
    for (const group of subject.groups) {
      for (const topic of group.topics) {
        if (topic.status === 'ready' && !completedTopics.includes(topic.id)) {
          return getTopicPath(topic.id);
        }
      }
    }
  }
  return '/aptitude/percentages';
}
