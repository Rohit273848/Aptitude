export const SITE_URL = 'https://readyforplac.vercel.app';
export const SITE_NAME = 'ReadyForPlac';

export interface TopicSEOConfig {
  id: string;
  path: string;
  title: string;
  description: string;
  sectionLabel: string;
  isArticle?: boolean;
}

/**
 * Canonical, lowercase, hyphen-separated URLs and unique SEO metadata
 * for every verified, public, indexable topic in the ReadyForPlac syllabus.
 */
export const READY_TOPIC_SEO: Record<string, TopicSEOConfig> = {
  'number-system-lcm-hcf': {
    id: 'number-system-lcm-hcf',
    path: '/aptitude/number-system-lcm-hcf',
    title: 'Number System, LCM & HCF Questions and Formulas | ReadyForPlac',
    description:
      'Master Number System, prime distributions, LCM & HCF of fractions and decimals, ratio multipliers, and solved TCS NQT aptitude examples on ReadyForPlac.',
    sectionLabel: 'Quantitative Aptitude',
    isArticle: true
  },
  percentages: {
    id: 'percentages',
    path: '/aptitude/percentages',
    title: 'Percentages Formulas, Shortcuts & Solved Examples | ReadyForPlac',
    description:
      'Learn 27 master percentage formulas, successive percentage change shortcuts, reciprocal fraction tables, and TCS NQT practice problems on ReadyForPlac.',
    sectionLabel: 'Quantitative Aptitude',
    isArticle: true
  },
  'allegations-and-mixtures': {
    id: 'allegations-and-mixtures',
    path: '/aptitude/allegations-and-mixtures',
    title: 'Allegations and Mixtures Formulas & Tricks | ReadyForPlac',
    description:
      'Study untouched component invariants, dilution formulas, and ratio replacement tricks for Allegations and Mixtures in TCS NQT and placement exams.',
    sectionLabel: 'Quantitative Aptitude',
    isArticle: true
  },
  'ratios-proportion': {
    id: 'ratios-proportion',
    path: '/aptitude/ratios-and-proportion',
    title: 'Ratios, Proportion & Partnership Shortcuts | ReadyForPlac',
    description:
      'Explore ratio combination grids, unit scalers, mean/third/fourth proportions, coin problems, and partnership profit splits for placement aptitude tests.',
    sectionLabel: 'Quantitative Aptitude',
    isArticle: true
  },
  'work-and-time': {
    id: 'work-and-time',
    path: '/aptitude/work-and-time',
    title: 'Time & Work, Pipes & Cisterns LCM Method | ReadyForPlac',
    description:
      'Solve Time & Work and Pipes & Cisterns problems using the 3-step LCM efficiency workflow, combined worker rates, and fractional work shortcuts.',
    sectionLabel: 'Quantitative Aptitude',
    isArticle: true
  },
  'speed-time-and-distance': {
    id: 'speed-time-and-distance',
    path: '/aptitude/speed-time-and-distance',
    title: 'Speed, Time, Distance & Boats and Streams | ReadyForPlac',
    description:
      'Master relative speed, train crossing problems, average speed harmonic mean, and Boats & Streams formulas with solved placement examples.',
    sectionLabel: 'Quantitative Aptitude',
    isArticle: true
  },
  'profit-and-loss': {
    id: 'profit-and-loss',
    path: '/aptitude/profit-and-loss',
    title: 'Profit, Loss & Discount Golden Ratio Formulas | ReadyForPlac',
    description:
      'Learn the Golden Ratio MP/CP equation, successive discount cross-simplification, Buy X Get Y Free schemes, and Profit & Loss placement questions.',
    sectionLabel: 'Quantitative Aptitude',
    isArticle: true
  },
  'dsa-trees-01-introduction': {
    id: 'dsa-trees-01-introduction',
    path: '/dsa/trees-introduction',
    title: 'Binary Trees Introduction & Memory Model (Java) | ReadyForPlac',
    description:
      'Understand Binary Tree anatomy, root/leaf/height terminology, and Java TreeNode memory representation for coding interviews on ReadyForPlac.',
    sectionLabel: 'Data Structures & Algorithms',
    isArticle: true
  },
  'dsa-trees-02-tree-traversals': {
    id: 'dsa-trees-02-tree-traversals',
    path: '/dsa/tree-traversals',
    title: 'Tree Traversals: Preorder, Inorder & Postorder | ReadyForPlac',
    description:
      'Master DFS Binary Tree traversals (Preorder, Inorder, Postorder) using the Euler Tour mental model, recursion traces, and Java solutions.',
    sectionLabel: 'Data Structures & Algorithms',
    isArticle: true
  },
  'dsa-trees-03-level-order-traversal': {
    id: 'dsa-trees-03-level-order-traversal',
    path: '/dsa/level-order-traversal',
    title: 'Level Order Traversal (BFS) Queue Template | ReadyForPlac',
    description:
      'Learn Breadth-First Search (BFS) level order traversal in Binary Trees with the level-size snapshot queue pattern and LeetCode 102 Java code.',
    sectionLabel: 'Data Structures & Algorithms',
    isArticle: true
  },
  'dsa-trees-04-tree-symmetry-pattern': {
    id: 'dsa-trees-04-tree-symmetry-pattern',
    path: '/dsa/tree-symmetry-pattern',
    title: 'Same Tree & Subtree Matching Template (Java) | ReadyForPlac',
    description:
      'Solve LeetCode 100 (Same Tree) and LeetCode 572 (Subtree of Another Tree) with the 5-point structural tree matching template in Java.',
    sectionLabel: 'Data Structures & Algorithms',
    isArticle: true
  },
  'dsa-trees-05-symmetrical-tree': {
    id: 'dsa-trees-05-symmetrical-tree',
    path: '/dsa/symmetrical-tree',
    title: 'Symmetric Tree & Invert Binary Tree (LC 101, 226) | ReadyForPlac',
    description:
      'Master LeetCode 101 (Symmetric Tree) mirror cross-recursion and LeetCode 226 (Invert Binary Tree) with execution traces and Java implementations.',
    sectionLabel: 'Data Structures & Algorithms',
    isArticle: true
  },
  'dsa-trees-06-tree-height-problems': {
    id: 'dsa-trees-06-tree-height-problems',
    path: '/dsa/tree-height-problems',
    title: 'Binary Tree Height, Min Depth & Balanced Tree | ReadyForPlac',
    description:
      'Solve LeetCode 104 (Max Depth), LeetCode 111 (Min Depth skewed trap), and LeetCode 110 (Balanced Binary Tree) in O(N) time with Java code.',
    sectionLabel: 'Data Structures & Algorithms',
    isArticle: true
  },
  'dsa-trees-07-lca': {
    id: 'dsa-trees-07-lca',
    path: '/dsa/lowest-common-ancestor',
    title: 'Lowest Common Ancestor (LCA) in Binary Tree | ReadyForPlac',
    description:
      'Learn LeetCode 236 Lowest Common Ancestor postorder bubble-up logic, divergence forks, and self-ancestor edge cases in Java.',
    sectionLabel: 'Data Structures & Algorithms',
    isArticle: true
  },
  'dsa-trees-08-diameter-complete-tree': {
    id: 'dsa-trees-08-diameter-complete-tree',
    path: '/dsa/diameter-and-complete-tree',
    title: 'Diameter of Binary Tree & Complete Tree Check | ReadyForPlac',
    description:
      'Master single-pass O(N) Diameter of Binary Tree (LeetCode 543) and Complete Binary Tree validation (LeetCode 958) using BFS null-markers.',
    sectionLabel: 'Data Structures & Algorithms',
    isArticle: true
  },
  'dsa-trees-09-path-sum': {
    id: 'dsa-trees-09-path-sum',
    path: '/dsa/path-sum',
    title: 'Binary Tree Path Sum I, II & III (LC 112, 113, 437) | ReadyForPlac',
    description:
      'Solve root-to-leaf Path Sum I, backtracking Path Sum II, and O(N) prefix-sum HashMap Path Sum III problems with Java implementations.',
    sectionLabel: 'Data Structures & Algorithms',
    isArticle: true
  },
  'dsa-binary-search-trees': {
    id: 'dsa-binary-search-trees',
    path: '/dsa/binary-search-trees',
    title: 'Binary Search Trees (BST) Operations & LC 98, 235 | ReadyForPlac',
    description:
      'Study BST ordering invariants, search/insert/delete with inorder successor, range validation (LC 98), BST LCA (LC 235), and Kth smallest element.',
    sectionLabel: 'Data Structures & Algorithms',
    isArticle: true
  },
  'dsa-greedy-algorithms': {
    id: 'dsa-greedy-algorithms',
    path: '/dsa/greedy-algorithms',
    title: 'Greedy Algorithms Patterns & Dry-Run Visualizer | ReadyForPlac',
    description:
      'Learn Greedy intuition, Lemonade Change (LC 860), Assign Cookies (LC 455), Jump Game (LC 55), Fractional Knapsack, and Gas Station in Java.',
    sectionLabel: 'Data Structures & Algorithms',
    isArticle: true
  },
  'hld-foundations': {
    id: 'hld-foundations',
    path: '/system-design/foundations',
    title: 'System Design (HLD) Foundations & 9 Core Principles | ReadyForPlac',
    description:
      'Master High-Level Design vs Low-Level Design, scalability, latency, availability, consistency, durability, and trade-offs for tech interviews.',
    sectionLabel: 'System Design (HLD)',
    isArticle: true
  },
  'devops-docker': {
    id: 'devops-docker',
    path: '/devops/docker',
    title: 'Docker Containerization, Compose & Volumes Guide | ReadyForPlac',
    description:
      'Complete Docker study notes covering Images vs Containers, CLI commands, networking, Docker Compose YAML, Dockerfiles, and persistent volumes.',
    sectionLabel: 'DevOps & Containers',
    isArticle: true
  }
};

const PATH_TO_TOPIC_ID: Record<string, string> = Object.values(READY_TOPIC_SEO).reduce(
  (acc, item) => {
    acc[item.path] = item.id;
    return acc;
  },
  {} as Record<string, string>
);

export function normalizePathname(pathname: string): string {
  if (!pathname || pathname === '/') return '/';
  return pathname.replace(/\/+$/, '') || '/';
}

export function getTopicPath(topicId: string): string {
  return READY_TOPIC_SEO[topicId]?.path || '/';
}

export function getTopicIdFromPath(pathname: string): string | null {
  const normalized = normalizePathname(pathname);
  return PATH_TO_TOPIC_ID[normalized] || null;
}

export function getTopicSEO(topicId: string): TopicSEOConfig | null {
  return READY_TOPIC_SEO[topicId] || null;
}

export function getCanonicalUrl(pathname: string): string {
  const normalized = normalizePathname(pathname);
  return normalized === '/' ? `${SITE_URL}/` : `${SITE_URL}${normalized}`;
}
