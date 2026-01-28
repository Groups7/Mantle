export const API_ENDPOINTS = {
  HEALTH: '/health',
  SITES: '/sites',
  SITE_BY_ID: (id: string) => `/sites/${id}`,
  SITE_BUILDER: {
    SITES: '/sites',
    TEMPLATES: '/templates',
  },
  PROPOSALS: {
    LIST: '/proposals',
    CREATE: '/proposals',
    GENERATE: '/proposals/generate',
    BY_ID: (id: string) => `/proposals/${id}`,
    PDF: (id: string) => `/proposals/${id}/pdf`,
  },
  CONTENT_PLANNER: {
    CALENDAR: '/calendar',
    POSTS: '/content-posts',
    POST_BY_ID: (id: string) => `/content-posts/${id}`,
    GENERATE_IDEAS: '/content-posts/generate-ideas',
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
  CLIENT_ACTIVATION: {
    LIST: '/clients',
    BY_ID: (id: string) => `/clients/${id}`,
    ACTIVATE: (id: string) => `/clients/${id}/activate`,
  },
} as const
