// API endpoint constants
export const API_ENDPOINTS = {
  // Auth endpoints
  AUTH: {
    SIGN_IN: '/api/auth/signin',
    SIGN_UP: '/api/auth/signup',
    SIGN_OUT: '/api/auth/signout',
    REFRESH: '/api/auth/refresh',
    OAUTH_GOOGLE: '/api/auth/google',
  },
  
  // User endpoints
  USER: {
    PROFILE: '/api/user/profile',
    SETTINGS: '/api/user/settings',
    ACTIVITIES: '/api/activities',
    PASSWORD: '/api/user/password',
    REFERRAL: '/api/user/referral',
  },
  
  // Team endpoints
  TEAM: {
    LIST: '/api/team',
    DETAIL: (teamId: string) => `/api/team/${teamId}`,
    MEMBERS: (teamId: string) => `/api/team/${teamId}/members`,
    INVITE: (teamId: string) => `/api/team/${teamId}/invite`,
    ACCEPT_INVITE: (token: string) => `/api/team/invite/${token}`,
  },
  
  // Organization endpoints
  ORGANIZATION: {
    LIST: '/api/organization',
    DETAIL: (orgId: string) => `/api/organization/${orgId}`,
    MEMBERS: (orgId: string) => `/api/organization/${orgId}/members`,
    INVITE: (orgId: string) => `/api/organization/${orgId}/invite`,
    BRANDING: (orgId: string) => `/api/organization/${orgId}/branding`,
  },
  
  // Notification endpoints
  NOTIFICATIONS: {
    LIST: '/api/notifications',
    REGISTER: '/api/notifications/register',
  },
  
  // Analytics endpoints
  ANALYTICS: {
    DASHBOARD: '/api/analytics',
    ADVANCED: '/api/analytics/advanced',
    EXPORT: '/api/export',
  },
  
  // AI endpoints
  AI: {
    CHAT: '/api/ai/chat',
    RECOMMENDATIONS: '/api/ai/recommendations',
    ANALYZE: '/api/ai/analyze',
  },
  
  // Billing endpoints
  STRIPE: {
    SUBSCRIPTION: '/api/stripe/subscription',
    INVOICES: '/api/stripe/invoices',
    CHECKOUT: '/api/stripe/checkout',
  },
  
  // Search endpoint
  SEARCH: '/api/search',
};
