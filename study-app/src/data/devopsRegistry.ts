import dockerRaw from './devopsNotes/docker.md?raw';

export interface DevOpsTopicData {
  id: string;
  title: string;
  slug: string;
  category: 'Containerization & Runtime' | 'Orchestration & CI/CD';
  difficulty: 'Easy–Medium' | 'Medium' | 'Hard';
  estimatedTime: string;
  topicsCovered: string[];
  summary: string;
  markdownContent?: string;
}

export const devopsRegistry: Record<string, DevOpsTopicData> = {
  'devops-docker': {
    id: 'devops-docker',
    title: 'Docker: Complete Containerization & DevOps Master Guide',
    slug: 'docker',
    category: 'Containerization & Runtime',
    difficulty: 'Medium',
    estimatedTime: '45 mins',
    topicsCovered: [
      'Why Docker? Solving Environment Drift & Dependency Conflicts',
      'Docker Images vs. Docker Containers (Class vs. Object Analogy)',
      'Docker Architecture & Workflow (Client, Daemon, Local Store, Docker Hub)',
      'Docker vs. Virtual Machines (OS Kernel Sharing vs. Hypervisor)',
      'Essential Docker CLI Commands (Images, Lifecycle, Troubleshooting)',
      'Image Layering (Read-Only Base vs. Writable Layer) & Port Binding',
      'Docker Networking (Bridge, Custom Bridge DNS, Host, None)',
      'Docker Compose (Multi-Container Orchestration with YAML)',
      'Dockerizing Applications (Dockerfile Anatomy, Build & Push)',
      'Docker Volumes & Data Persistence (Named, Anonymous, Bind Mounts)'
    ],
    summary:
      'End-to-end Docker master guide covering containerization fundamentals, Images vs Containers, VM vs Docker architecture, essential CLI commands, layered filesystems, port binding, networking, Docker Compose, Dockerfiles, and persistent volumes.',
    markdownContent: dockerRaw
  }
};

export function getDevOpsTopicById(topicId: string): DevOpsTopicData | undefined {
  return devopsRegistry[topicId];
}
