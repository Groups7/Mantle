export const queryKeys = {
  health: ['health'] as const,
  siteBuilder: {
    sites: (orgId?: string) => ['siteBuilder', 'sites', orgId ?? 'default'] as const,
    site: (siteId: string) => ['siteBuilder', 'site', siteId] as const,
    templates: ['siteBuilder', 'templates'] as const,
  },
  proposals: {
    list: ['proposals', 'list'] as const,
    detail: (id: string) => ['proposals', 'detail', id] as const,
  },
  contentPlanner: {
    calendar: ['contentPlanner', 'calendar'] as const,
    posts: ['contentPlanner', 'posts'] as const,
    post: (id: string) => ['contentPlanner', 'post', id] as const,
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
  clientActivation: {
    list: ['clientActivation', 'list'] as const,
    detail: (id: string) => ['clientActivation', 'detail', id] as const,
  },
} as const
