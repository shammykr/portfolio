// How GitHub repos are grouped on the /projects page.
//
// Every public repo that GitHub returns is listed automatically. This file only adds
// what the GitHub API cannot know: which categories a repo belongs to, whether it is
// work in progress or coursework, and which repos to hide. A repo that is not listed
// here still shows up, under "Other", so a new repo never silently disappears.
// `npm run check` warns about repos that are missing from this file.

export const categories = {
  systems: 'Systems & C++',
  distributed: 'Distributed & Infra',
  ml: 'ML & LLMs',
  web: 'Web & Mobile',
  tooling: 'Developer Tooling',
  finance: 'Finance & Risk',
  security: 'Security',
  coursework: 'Coursework',
  other: 'Other',
} as const;

export type Category = keyof typeof categories;
export type Status = 'in-progress' | 'coursework';

export type CatalogEntry = {
  categories: Category[];
  status?: Status;
  hidden?: boolean;
  /** Replaces the GitHub description when that one is empty or too terse. */
  description?: string;
  /** Shown instead of the repo name. */
  title?: string;
};

export const catalog: Record<string, CatalogEntry> = {
  // Systems & C++
  'canbus-device-controller': { categories: ['systems'] },
  'circuit-graph-partitioner': { categories: ['systems'] },
  'linux-proc-monitor': { categories: ['systems'] },
  'logic-sim-engine': { categories: ['systems'] },
  'sd-map-provider': { categories: ['systems'] },
  'snapshot-dedup-store': { categories: ['systems'] },

  // Distributed & Infra
  'erp-integration-gateway': { categories: ['distributed'] },
  'gnmi-telemetry-agent': { categories: ['distributed'] },
  'k8s-app-operator': { categories: ['distributed'] },
  'linux-fleet-manager': { categories: ['distributed', 'web'] },
  loadbalancer: {
    categories: ['distributed'],
    title: 'Fault-Tolerant HTTP Load Balancer',
    description:
      'High-availability load balancer in Go with active health monitoring, automated failover and round-robin scheduling, tested with 10k+ requests.',
  },
  'paxos-banking': { categories: ['distributed'], status: 'in-progress' },
  'realtime-ad-delivery': { categories: ['distributed'] },
  'realtime-match-engine': { categories: ['distributed'] },
  'streaming-analytics-ingestor': { categories: ['distributed'] },
  'streaming-relay': { categories: ['distributed'] },
  'tlaplus-protocol-verifier': { categories: ['distributed'] },

  // ML & LLMs
  'agent-orchestrator': { categories: ['ml'] },
  'citation-parser': {
    categories: ['ml'],
    title: 'AI Citation Parser',
    description:
      'SciBERT NER model trained on the GIANT dataset (1B+ citations) to parse 1,500+ citation styles, reaching 95% F1. Pipeline over 512 GB of XML with BIO tagging.',
  },
  'codemod-agent': { categories: ['ml', 'tooling'] },
  'dlrm-ranking-server': { categories: ['ml'] },
  'llm-content-service': { categories: ['ml'] },
  'llm-inference-optimizer': { categories: ['ml'] },
  'media-asset-indexer': { categories: ['ml', 'distributed'] },
  papertrail: { categories: ['ml'] },
  'torch-export-sharder': { categories: ['ml'] },
  'video-scene-graph': { categories: ['ml'] },

  // Web & Mobile
  'ads-campaign-dashboard': { categories: ['web'] },
  'claims-billing-console': { categories: ['web'] },
  'device-config-portal': { categories: ['web'] },
  'dsa-tracker': { categories: ['web'] },
  'enterprise-search-dash': { categories: ['web'] },
  'image-rating': { categories: ['web'] },
  'pointcloud-annotator': { categories: ['web'] },
  'portfolio-insights-dash': { categories: ['web'] },
  'ride-tracker-app': { categories: ['web'] },
  'social-connect-android': { categories: ['web'] },
  'url-to-epub': {
    categories: ['web'],
    description: 'Turns any web article into a clean EPUB for Kindle, Apple Books or Kobo. Next.js on Vercel.',
  },

  // Developer Tooling
  'api-sdk-generator': { categories: ['tooling'] },
  'backstage-dev-insights': { categories: ['tooling', 'web'] },
  'container-build-cli': { categories: ['tooling'] },
  'cross-arch-pkg-builder': { categories: ['tooling'] },
  'multi-distro-packager': { categories: ['tooling'] },
  'test-insight-cli': { categories: ['tooling'] },
  'web-perf-guardrail': { categories: ['tooling'] },

  // Finance & Risk
  'credit-risk-model': { categories: ['finance', 'ml'] },
  'eq-derivatives-pricer': {
    categories: ['finance'],
    description: 'Pricing platform for equity options: European and American options with pluggable pricing models.',
  },
  'loan-portfolio-analytics': { categories: ['finance'] },
  'otc-exposure-engine': {
    categories: ['finance', 'systems'],
    description: 'Command-line counterparty credit risk calculator in C++17 for OTC derivative portfolios.',
  },
  'trade-workflow-engine': {
    categories: ['finance'],
    description: 'Spring Boot backend that orchestrates the RFQ, quote and booking workflow for structured products.',
  },

  // Security
  'redteam-auto-agent': { categories: ['security', 'ml'] },
  'vuln-exposure-tracker': { categories: ['security'] },

  // Coursework
  'Deep-Learning': { categories: ['coursework', 'ml'], status: 'coursework' },
  'Image-Formation---Animation---AR': { categories: ['coursework'], status: 'coursework', title: 'Image Formation, Animation and AR' },
  'ImageMatching-HarrisDescriptor-EdgeDetection': {
    categories: ['coursework'],
    status: 'coursework',
    title: 'Image Matching: Harris Descriptor and Edge Detection',
  },
  Color_Conversion: { categories: ['coursework'], status: 'coursework', title: 'Color Conversion' },
  'Project1-CV': { categories: ['coursework'], status: 'coursework', title: 'Computer Vision Project 1' },
  'coding-solutions': { categories: ['coursework'] },
  Visa_Analysis: { categories: ['other'], title: 'Visa Analysis' },

  // Not shown
  portfolio: { categories: [], hidden: true },
  'google-apply-watcher': { categories: [], hidden: true },
  'cf-ai-ShammySBU': { categories: [], hidden: true },
};

// Work that has no public repo but belongs in the archive.
export const extras = [
  {
    name: 'financial-workflow-engine',
    title: 'Financial Workflow Engine',
    description:
      'Java and Spring Boot engine that automated legacy TIFF cheque processing and cleared a $7M+ backlog, with clearinghouse API integration that cut manual intervention by 70%. Built at work, so there is no public code.',
    language: 'Java',
    categories: ['finance'] as Category[],
  },
];
