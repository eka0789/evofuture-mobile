import { apiClient } from './client';
import { Team, TeamRole, User } from '../../types';

/**
 * Team member interface
 */
export interface TeamMember {
  id: string;
  userId: string;
  teamId: string;
  role: TeamRole;
  user: User;
  joinedAt: Date;
}

/**
 * Team invitation interface
 */
export interface TeamInvitation {
  id: string;
  teamId: string;
  email: string;
  role: TeamRole;
  token: string;
  expiresAt: Date;
  status: 'pending' | 'accepted' | 'expired';
}

/**
 * Team creation data
 */
export interface CreateTeamData {
  name: string;
  description?: string;
  organizationId: string;
}

/**
 * Team API service
 * Handles team CRUD operations, member management, and invitations
 */
export const teamApi = {
  /**
   * Get all teams for the current user
   * @returns List of teams
   */
  getTeams: (): Promise<Team[]> => apiClient.get<Team[]>('/api/team'),

  /**
   * Get a specific team by ID
   * @param teamId - Team ID
   * @returns Team details
   */
  getTeam: (teamId: string): Promise<Team> => apiClient.get<Team>(`/api/team/${teamId}`),

  /**
   * Create a new team
   * @param data - Team creation data
   * @returns Created team
   */
  createTeam: (data: CreateTeamData): Promise<Team> => apiClient.post<Team>('/api/team', data),

  /**
   * Update team details
   * @param teamId - Team ID
   * @param data - Partial team data to update
   * @returns Updated team
   */
  updateTeam: (teamId: string, data: Partial<Team>): Promise<Team> =>
    apiClient.put<Team>(`/api/team/${teamId}`, data),

  /**
   * Delete a team
   * @param teamId - Team ID
   */
  deleteTeam: (teamId: string): Promise<void> => apiClient.delete<void>(`/api/team/${teamId}`),

  /**
   * Get all members of a team
   * @param teamId - Team ID
   * @returns List of team members
   */
  getMembers: (teamId: string): Promise<TeamMember[]> =>
    apiClient.get<TeamMember[]>(`/api/team/${teamId}/members`),

  /**
   * Invite a member to the team
   * @param teamId - Team ID
   * @param email - Email address of the person to invite
   * @param role - Role to assign to the invited member
   * @returns Invitation details
   */
  inviteMember: (teamId: string, email: string, role: TeamRole): Promise<TeamInvitation> =>
    apiClient.post<TeamInvitation>(`/api/team/${teamId}/invite`, { email, role }),

  /**
   * Update a team member's role
   * @param teamId - Team ID
   * @param memberId - Member ID
   * @param role - New role to assign
   * @returns Updated team member
   */
  updateMemberRole: (teamId: string, memberId: string, role: TeamRole): Promise<TeamMember> =>
    apiClient.put<TeamMember>(`/api/team/${teamId}/members/${memberId}`, { role }),

  /**
   * Remove a member from the team
   * @param teamId - Team ID
   * @param memberId - Member ID
   */
  removeMember: (teamId: string, memberId: string): Promise<void> =>
    apiClient.delete<void>(`/api/team/${teamId}/members/${memberId}`),

  /**
   * Accept a team invitation
   * @param token - Invitation token from the invitation link
   * @returns Team that was joined
   */
  acceptInvite: (token: string): Promise<Team> => apiClient.post<Team>(`/api/team/invite/${token}`),
};
