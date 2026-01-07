export const API_ENDPOINTS = {
  HEALTH: '/health',
  SITE_BUILDER: {
    SITES: '/sites',
    TEMPLATES: '/templates',
  },
  PROPOSALS: {
    LIST: '/proposals',
    CREATE: '/proposals',
  },
  CONTENT_PLANNER: {
    CALENDAR: '/calendar',
    POSTS: '/posts',
  },
  HR_LEAVE: {
    REQUESTS: '/leave-requests',
    BALANCES: '/leave-balances',
  },
  EMAIL_SIGNATURE: {
    TEMPLATES: '/email-signatures',
  },
  ONBOARDING: {
    CHECKLISTS: '/onboarding-checklists',
  },
  AI_POST_GENERATOR: {
    POSTS: '/ai-posts',
    GENERATE: '/ai-posts/generate',
  },
} as const
