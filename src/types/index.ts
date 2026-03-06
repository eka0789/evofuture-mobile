// Core data types
export interface User {
  id: string;
  email: string;
  name: string;
  avatar?: string;
  bio?: string;
  role: 'user' | 'admin' | 'superadmin';
  createdAt: Date;
  updatedAt: Date;
  preferences: UserPreferences;
}

export interface UserPreferences {
  theme: 'light' | 'dark' | 'auto';
  language: string;
  notifications: NotificationPreferences;
  biometricEnabled: boolean;
}

export interface NotificationPreferences {
  push: boolean;
  email: boolean;
  teamUpdates: boolean;
  systemAlerts: boolean;
  messages: boolean;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  expiresAt: number;
}

export interface AuthSession {
  user: User;
  tokens: AuthTokens;
  isAuthenticated: boolean;
}

export interface Team {
  id: string;
  name: string;
  description?: string;
  organizationId: string;
  createdAt: Date;
  updatedAt: Date;
  memberCount: number;
  role: TeamRole;
}

export type TeamRole = 'owner' | 'admin' | 'member';

export interface Organization {
  id: string;
  name: string;
  slug: string;
  description?: string;
  createdAt: Date;
  updatedAt: Date;
  memberCount: number;
  role: OrganizationRole;
  branding?: OrganizationBranding;
}

export type OrganizationRole = 'owner' | 'admin' | 'member';

export interface OrganizationBranding {
  primaryColor?: string;
  secondaryColor?: string;
  logoUrl?: string;
  faviconUrl?: string;
  customDomain?: string;
}

export interface Notification {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  data?: Record<string, unknown>;
  read: boolean;
  createdAt: Date;
}

export type NotificationType =
  | 'team_invite'
  | 'org_invite'
  | 'team_update'
  | 'org_update'
  | 'system_alert'
  | 'message'
  | 'mention';

// API Response types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: ApiError;
  meta?: {
    page?: number;
    limit?: number;
    total?: number;
  };
}

export interface ApiError {
  code: string;
  message: string;
  details?: Record<string, unknown>;
}

export interface PaginatedResponse<T> {
  items: T[];
  page: number;
  limit: number;
  total: number;
  hasMore: boolean;
}

// Storage Types
export interface CacheEntry<T> {
  key: string;
  data: T;
  timestamp: Date;
  ttl: number; // Time to live in seconds
}

export interface StorageConfig {
  ttl: number; // Time to live in seconds
}

// Sync Queue Types
export type SyncPriority = 'high' | 'medium' | 'low';
export type SyncOperationType = 'create' | 'update' | 'delete';
export type ConflictStrategy = 'server-wins' | 'client-wins' | 'merge';

export interface SyncQueueItem {
  id: string;
  type: SyncOperationType;
  resource: string;
  data: unknown;
  timestamp: Date;
  retryCount: number;
  priority: SyncPriority;
  conflictStrategy?: ConflictStrategy;
}

export interface SyncStatus {
  isOnline: boolean;
  isSyncing: boolean;
  lastSyncAt?: Date;
  queueLength: number;
  failedItems: number;
}
