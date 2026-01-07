export const queryKeys = {
  health: ['health'] as const,
  siteBuilder: {
    sites: ['siteBuilder', 'sites'] as const,
    templates: ['siteBuilder', 'templates'] as const,
  },
  proposals: {
    list: ['proposals', 'list'] as const,
  },
  contentPlanner: {
    calendar: ['contentPlanner', 'calendar'] as const,
    posts: ['contentPlanner', 'posts'] as const,
  },
  hrLeave: {
    requests: ['hrLeave', 'requests'] as const,
    balances: ['hrLeave', 'balances'] as const,
  },
  emailSignature: {
    templates: ['emailSignature', 'templates'] as const,
  },
  onboarding: {
    checklists: ['onboarding', 'checklists'] as const,
  },
  aiPostGenerator: {
    posts: ['aiPostGenerator', 'posts'] as const,
  },
} as const
