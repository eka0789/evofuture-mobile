import { create } from 'zustand';
import { Team, TeamRole } from '../types';
import { teamApi, TeamMember, TeamInvitation, CreateTeamData } from '../services/api/team';

/**
 * Team state interface
 */
interface TeamState {
  // State
  teams: Team[];
  selectedTeam: Team | null;
  teamMembers: Record<string, TeamMember[]>; // teamId -> members
  isLoading: boolean;
  error: string | null;

  // Actions
  fetchTeams: () => Promise<void>;
  fetchTeam: (teamId: string) => Promise<void>;
  createTeam: (data: CreateTeamData) => Promise<Team>;
  updateTeam: (teamId: string, data: Partial<Team>) => Promise<void>;
  deleteTeam: (teamId: string) => Promise<void>;
  selectTeam: (teamId: string | null) => void;
  fetchMembers: (teamId: string) => Promise<void>;
  inviteMember: (teamId: string, email: string, role: TeamRole) => Promise<TeamInvitation>;
  updateMemberRole: (teamId: string, memberId: string, role: TeamRole) => Promise<void>;
  removeMember: (teamId: string, memberId: string) => Promise<void>;
  acceptInvite: (token: string) => Promise<Team>;
  addMember: (teamId: string, member: TeamMember) => void;
  clearError: () => void;
  reset: () => void;
}

/**
 * Team store using Zustand
 * Manages teams list, selected team, members, and team operations
 * Requirements: 5.1, 5.2, 5.3, 5.4
 */
export const useTeamStore = create<TeamState>((set, get) => ({
  // Initial state
  teams: [],
  selectedTeam: null,
  teamMembers: {},
  isLoading: false,
  error: null,

  /**
   * Fetch all teams for the current user
   * Requirement 5.1: Display list of teams
   */
  fetchTeams: async () => {
    set({ isLoading: true, error: null });

    try {
      const teams = await teamApi.getTeams();
      set({ teams, isLoading: false });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to fetch teams';
      set({ error: errorMessage, isLoading: false });
      throw error;
    }
  },

  /**
   * Fetch a specific team by ID
   * Requirement 5.2: Display team details and member list
   */
  fetchTeam: async (teamId: string) => {
    set({ isLoading: true, error: null });

    try {
      const team = await teamApi.getTeam(teamId);
      set({ selectedTeam: team, isLoading: false });
      
      // Also fetch members for this team
      await get().fetchMembers(teamId);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to fetch team';
      set({ error: errorMessage, isLoading: false });
      throw error;
    }
  },

  /**
   * Create a new team
   * Requirement 5.1: Create team CRUD operations
   */
  createTeam: async (data: CreateTeamData) => {
    set({ isLoading: true, error: null });

    try {
      const newTeam = await teamApi.createTeam(data);
      
      // Add new team to the list
      set((state) => ({
        teams: [...state.teams, newTeam],
        isLoading: false,
      }));

      return newTeam;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to create team';
      set({ error: errorMessage, isLoading: false });
      throw error;
    }
  },

  /**
   * Update team details
   * Requirement 5.1: Team CRUD operations
   */
  updateTeam: async (teamId: string, data: Partial<Team>) => {
    set({ isLoading: true, error: null });

    try {
      const updatedTeam = await teamApi.updateTeam(teamId, data);
      
      // Update team in the list
      set((state) => ({
        teams: state.teams.map((team) => (team.id === teamId ? updatedTeam : team)),
        selectedTeam: state.selectedTeam?.id === teamId ? updatedTeam : state.selectedTeam,
        isLoading: false,
      }));
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to update team';
      set({ error: errorMessage, isLoading: false });
      throw error;
    }
  },

  /**
   * Delete a team
   * Requirement 5.1: Team CRUD operations
   */
  deleteTeam: async (teamId: string) => {
    set({ isLoading: true, error: null });

    try {
      await teamApi.deleteTeam(teamId);
      
      // Remove team from the list
      set((state) => ({
        teams: state.teams.filter((team) => team.id !== teamId),
        selectedTeam: state.selectedTeam?.id === teamId ? null : state.selectedTeam,
        teamMembers: Object.fromEntries(
          Object.entries(state.teamMembers).filter(([id]) => id !== teamId)
        ),
        isLoading: false,
      }));
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to delete team';
      set({ error: errorMessage, isLoading: false });
      throw error;
    }
  },

  /**
   * Select a team (set as current team)
   */
  selectTeam: (teamId: string | null) => {
    if (teamId === null) {
      set({ selectedTeam: null });
      return;
    }

    const team = get().teams.find((t) => t.id === teamId);
    if (team) {
      set({ selectedTeam: team });
    }
  },

  /**
   * Fetch team members
   * Requirement 5.2: Display team member list
   */
  fetchMembers: async (teamId: string) => {
    set({ isLoading: true, error: null });

    try {
      const members = await teamApi.getMembers(teamId);
      
      set((state) => ({
        teamMembers: {
          ...state.teamMembers,
          [teamId]: members,
        },
        isLoading: false,
      }));
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to fetch members';
      set({ error: errorMessage, isLoading: false });
      throw error;
    }
  },

  /**
   * Invite a member to the team
   * Requirement 5.3: Allow inviting team members (admin only)
   */
  inviteMember: async (teamId: string, email: string, role: TeamRole) => {
    set({ isLoading: true, error: null });

    try {
      const invitation = await teamApi.inviteMember(teamId, email, role);
      set({ isLoading: false });
      return invitation;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to invite member';
      set({ error: errorMessage, isLoading: false });
      throw error;
    }
  },

  /**
   * Update a team member's role
   * Requirement 5.4: Allow managing team member roles (admin only)
   */
  updateMemberRole: async (teamId: string, memberId: string, role: TeamRole) => {
    set({ isLoading: true, error: null });

    try {
      const updatedMember = await teamApi.updateMemberRole(teamId, memberId, role);
      
      // Update member in the list
      set((state) => ({
        teamMembers: {
          ...state.teamMembers,
          [teamId]: state.teamMembers[teamId]?.map((member) =>
            member.id === memberId ? updatedMember : member
          ) || [],
        },
        isLoading: false,
      }));
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to update member role';
      set({ error: errorMessage, isLoading: false });
      throw error;
    }
  },

  /**
   * Remove a member from the team
   * Requirement 5.4: Allow managing team members (admin only)
   */
  removeMember: async (teamId: string, memberId: string) => {
    set({ isLoading: true, error: null });

    try {
      await teamApi.removeMember(teamId, memberId);
      
      // Remove member from the list
      set((state) => ({
        teamMembers: {
          ...state.teamMembers,
          [teamId]: state.teamMembers[teamId]?.filter((member) => member.id !== memberId) || [],
        },
        isLoading: false,
      }));
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to remove member';
      set({ error: errorMessage, isLoading: false });
      throw error;
    }
  },

  /**
   * Accept a team invitation
   * Requirement 5.7: Support accepting team invitations through deep links
   */
  acceptInvite: async (token: string) => {
    set({ isLoading: true, error: null });

    try {
      const team = await teamApi.acceptInvite(token);
      
      // Add team to the list if not already present
      set((state) => {
        const teamExists = state.teams.some((t) => t.id === team.id);
        return {
          teams: teamExists ? state.teams : [...state.teams, team],
          isLoading: false,
        };
      });

      return team;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to accept invitation';
      set({ error: errorMessage, isLoading: false });
      throw error;
    }
  },

  /**
   * Add a member to the team (used by WebSocket real-time updates)
   * Requirement 5.6: Real-time team updates via WebSocket
   */
  addMember: (teamId: string, member: TeamMember) => {
    set((state) => ({
      teamMembers: {
        ...state.teamMembers,
        [teamId]: [...(state.teamMembers[teamId] || []), member],
      },
    }));
  },

  /**
   * Clear error state
   */
  clearError: () => {
    set({ error: null });
  },

  /**
   * Reset store to initial state (called on logout)
   */
  reset: () => {
    set({
      teams: [],
      selectedTeam: null,
      teamMembers: {},
      isLoading: false,
      error: null,
    });
  },
}));
