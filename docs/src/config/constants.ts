/**
 * Application Constants
 * Centralized configuration values for the Scorecards application
 */

import type { RankName } from '../types/index';

// API Configuration
export const API_CONFIG = {
  PER_PAGE: 25,
  GITHUB_BASE_URL: 'https://api.github.com',
  ACCEPT_HEADER: 'application/vnd.github.v3+json',
} as const;

// Timing Constants (milliseconds)
export const TIMING = {
  // User feedback durations
  BUTTON_FEEDBACK: 2000,
  TOAST_DURATION: 3000,
  BUTTON_STATE_DURATION: 3000,

  // Animation delays
  ANIMATION_SHORT: 100,
  ANIMATION_MEDIUM: 300,
  ANIMATION_LONG: 500,
  TAB_INIT_DELAY: 100,

  // Polling intervals
  POLLING_ACTIVE: 30000,
  POLLING_IDLE: 60000,
  WORKFLOW_POLL_DEFAULT: 30000,

  // Cache TTL
  CACHE_SHORT: 10000,
  CACHE_MEDIUM: 15000,

  // Workflow specific
  WORKFLOW_RECHECK_DELAY: 5000,
  LIVE_DURATION_UPDATE: 1000,
} as const;

export const REMEDIATION_DISCOVERY = {
  interval: 5000,
  timeout: 60000,
  maxPages: 5,
  perPage: 100,
} as const;

// LocalStorage Keys
export const STORAGE_KEYS = {
  WIDGET_POLL_INTERVAL: 'widget_poll_interval',
  SERVICE_WORKFLOW_POLL_INTERVAL: 'service_workflow_poll_interval',
  THEME: 'theme',
  VISUAL_STYLE: 'scorecards_visual_style',
} as const;

export const VISUAL_STYLES = ['refined', 'console', 'matrix'] as const;
export type VisualStyle = (typeof VISUAL_STYLES)[number];
export const DEFAULT_VISUAL_STYLE: VisualStyle = 'refined';

export const VISUAL_STYLE_OPTIONS: ReadonlyArray<{
  id: VisualStyle;
  name: string;
  description: string;
}> = [
  {
    id: 'refined',
    name: 'Refined catalog',
    description: 'Familiar cards with quieter surfaces and a compact summary.',
  },
  {
    id: 'console',
    name: 'Quality console',
    description: 'Dense comparison rows optimized for monitoring and exploration.',
  },
  {
    id: 'matrix',
    name: 'Signal matrix',
    description: 'A column-based quality map that adapts to labeled rows on mobile.',
  },
] as const;

// Rank Definitions
export const RANKS: readonly RankName[] = ['platinum', 'gold', 'silver', 'bronze'];

// Workflow Status Constants
export const WORKFLOW_STATUS = {
  IN_PROGRESS: 'in_progress',
  QUEUED: 'queued',
  COMPLETED: 'completed',
} as const;

export const WORKFLOW_CONCLUSION = {
  SUCCESS: 'success',
  FAILURE: 'failure',
  CANCELLED: 'cancelled',
} as const;

// Type exports for the constants
export type WorkflowStatus = (typeof WORKFLOW_STATUS)[keyof typeof WORKFLOW_STATUS];
export type WorkflowConclusion = (typeof WORKFLOW_CONCLUSION)[keyof typeof WORKFLOW_CONCLUSION];
