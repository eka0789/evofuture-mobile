/**
 * API Services Index
 * Central export point for all API service modules
 */

export { apiClient } from './client';
export { authApi } from './auth';
export { userApi } from './user';
export { teamApi } from './team';
export { organizationApi } from './organization';
export { notificationApi } from './notification';
export { analyticsApi } from './analytics';
export { aiApi } from './ai';

// Re-export types for convenience
export type { Activity } from './user';
export type { TeamMember, TeamInvitation, CreateTeamData } from './team';
export type {
  OrganizationMember,
  OrganizationInvitation,
  CreateOrganizationData,
} from './organization';
export type { PushTokenData } from './notification';
export type { ChartData, AnalyticsData, ExportFormat, ExportResponse } from './analytics';
export type {
  AIMessage,
  AIConversation,
  AIRecommendation,
  AIAnalysisRequest,
  AIAnalysisResponse,
  ChatMessageRequest,
} from './ai';
