import { apiClient } from './client';
import { Organization, OrganizationRole, OrganizationBranding, User } from '../../types';

/**
 * Organization member interface
 */
export interface OrganizationMember {
  id: string;
  userId: string;
  organizationId: string;
  role: OrganizationRole;
  user: User;
  joinedAt: Date;
}

/**
 * Organization invitation interface
 */
export interface OrganizationInvitation {
  id: string;
  organizationId: string;
  email: string;
  role: OrganizationRole;
  token: string;
  expiresAt: Date;
  status: 'pending' | 'accepted' | 'expired';
}

/**
 * Organization creation data
 */
export interface CreateOrganizationData {
  name: string;
  slug: string;
  description?: string;
}

/**
 * Organization API service
 * Handles organization CRUD operations, member management, and branding
 */
export const organizationApi = {
  /**
   * Get all organizations for the current user
   * @returns List of organizations
   */
  getOrganizations: (): Promise<Organization[]> =>
    apiClient.get<Organization[]>('/api/organization'),

  /**
   * Get a specific organization by ID
   * @param orgId - Organization ID
   * @returns Organization details
   */
  getOrganization: (orgId: string): Promise<Organization> =>
    apiClient.get<Organization>(`/api/organization/${orgId}`),

  /**
   * Create a new organization
   * @param data - Organization creation data
   * @returns Created organization
   */
  createOrganization: (data: CreateOrganizationData): Promise<Organization> =>
    apiClient.post<Organization>('/api/organization', data),

  /**
   * Update organization details
   * @param orgId - Organization ID
   * @param data - Partial organization data to update
   * @returns Updated organization
   */
  updateOrganization: (orgId: string, data: Partial<Organization>): Promise<Organization> =>
    apiClient.put<Organization>(`/api/organization/${orgId}`, data),

  /**
   * Delete an organization
   * @param orgId - Organization ID
   */
  deleteOrganization: (orgId: string): Promise<void> =>
    apiClient.delete<void>(`/api/organization/${orgId}`),

  /**
   * Get all members of an organization
   * @param orgId - Organization ID
   * @returns List of organization members
   */
  getMembers: (orgId: string): Promise<OrganizationMember[]> =>
    apiClient.get<OrganizationMember[]>(`/api/organization/${orgId}/members`),

  /**
   * Invite a member to the organization
   * @param orgId - Organization ID
   * @param email - Email address of the person to invite
   * @param role - Role to assign to the invited member
   * @returns Invitation details
   */
  inviteMember: (
    orgId: string,
    email: string,
    role: OrganizationRole
  ): Promise<OrganizationInvitation> =>
    apiClient.post<OrganizationInvitation>(`/api/organization/${orgId}/invite`, { email, role }),

  /**
   * Update an organization member's role
   * @param orgId - Organization ID
   * @param memberId - Member ID
   * @param role - New role to assign
   * @returns Updated organization member
   */
  updateMemberRole: (
    orgId: string,
    memberId: string,
    role: OrganizationRole
  ): Promise<OrganizationMember> =>
    apiClient.put<OrganizationMember>(`/api/organization/${orgId}/members/${memberId}`, { role }),

  /**
   * Remove a member from the organization
   * @param orgId - Organization ID
   * @param memberId - Member ID
   */
  removeMember: (orgId: string, memberId: string): Promise<void> =>
    apiClient.delete<void>(`/api/organization/${orgId}/members/${memberId}`),

  /**
   * Get organization branding configuration
   * @param orgId - Organization ID
   * @returns Organization branding settings
   */
  getBranding: (orgId: string): Promise<OrganizationBranding> =>
    apiClient.get<OrganizationBranding>(`/api/organization/${orgId}/branding`),

  /**
   * Update organization branding configuration
   * @param orgId - Organization ID
   * @param branding - Partial branding data to update
   * @returns Updated branding settings
   */
  updateBranding: (
    orgId: string,
    branding: Partial<OrganizationBranding>
  ): Promise<OrganizationBranding> =>
    apiClient.put<OrganizationBranding>(`/api/organization/${orgId}/branding`, branding),

  /**
   * Accept an organization invitation
   * @param token - Invitation token from the invitation link
   * @returns Organization that was joined
   */
  acceptInvite: (token: string): Promise<Organization> =>
    apiClient.post<Organization>(`/api/organization/invite/${token}`),
};
