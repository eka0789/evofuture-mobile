import { create } from 'zustand';
import { Organization, OrganizationRole, OrganizationBranding } from '../types';
import {
  organizationApi,
  OrganizationMember,
  OrganizationInvitation,
  CreateOrganizationData,
} from '../services/api/organization';

/**
 * Organization state interface
 */
interface OrganizationState {
  // State
  organizations: Organization[];
  currentOrganization: Organization | null;
  organizationMembers: Record<string, OrganizationMember[]>; // orgId -> members
  branding: Record<string, OrganizationBranding>; // orgId -> branding
  isLoading: boolean;
  error: string | null;

  // Actions
  fetchOrganizations: () => Promise<void>;
  fetchOrganization: (orgId: string) => Promise<void>;
  createOrganization: (data: CreateOrganizationData) => Promise<Organization>;
  updateOrganization: (orgId: string, data: Partial<Organization>) => Promise<void>;
  deleteOrganization: (orgId: string) => Promise<void>;
  switchOrganization: (orgId: string) => Promise<void>;
  fetchMembers: (orgId: string) => Promise<void>;
  inviteMember: (
    orgId: string,
    email: string,
    role: OrganizationRole
  ) => Promise<OrganizationInvitation>;
  updateMemberRole: (orgId: string, memberId: string, role: OrganizationRole) => Promise<void>;
  removeMember: (orgId: string, memberId: string) => Promise<void>;
  fetchBranding: (orgId: string) => Promise<void>;
  updateBranding: (orgId: string, branding: Partial<OrganizationBranding>) => Promise<void>;
  acceptInvite: (token: string) => Promise<Organization>;
  addMember: (orgId: string, member: OrganizationMember) => void;
  clearError: () => void;
  reset: () => void;
}

/**
 * Organization store using Zustand
 * Manages organizations list, current org, members, and branding
 * Requirements: 6.1, 6.2, 6.6, 6.7
 */
export const useOrganizationStore = create<OrganizationState>((set, get) => ({
  // Initial state
  organizations: [],
  currentOrganization: null,
  organizationMembers: {},
  branding: {},
  isLoading: false,
  error: null,

  /**
   * Fetch all organizations for the current user
   * Requirement 6.1: Display list of organizations
   */
  fetchOrganizations: async () => {
    set({ isLoading: true, error: null });

    try {
      const organizations = await organizationApi.getOrganizations();
      set({ organizations, isLoading: false });

      // Set first organization as current if none selected
      if (!get().currentOrganization && organizations.length > 0) {
        set({ currentOrganization: organizations[0] });
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to fetch organizations';
      set({ error: errorMessage, isLoading: false });
      throw error;
    }
  },

  /**
   * Fetch a specific organization by ID
   * Requirement 6.2: Display organization details
   */
  fetchOrganization: async (orgId: string) => {
    set({ isLoading: true, error: null });

    try {
      const organization = await organizationApi.getOrganization(orgId);
      set({ currentOrganization: organization, isLoading: false });

      // Also fetch members and branding for this organization
      await Promise.all([get().fetchMembers(orgId), get().fetchBranding(orgId)]);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to fetch organization';
      set({ error: errorMessage, isLoading: false });
      throw error;
    }
  },

  /**
   * Create a new organization
   * Requirement 6.1: Organization CRUD operations
   */
  createOrganization: async (data: CreateOrganizationData) => {
    set({ isLoading: true, error: null });

    try {
      const newOrganization = await organizationApi.createOrganization(data);

      // Add new organization to the list
      set((state) => ({
        organizations: [...state.organizations, newOrganization],
        isLoading: false,
      }));

      return newOrganization;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to create organization';
      set({ error: errorMessage, isLoading: false });
      throw error;
    }
  },

  /**
   * Update organization details
   * Requirement 6.1: Organization CRUD operations
   */
  updateOrganization: async (orgId: string, data: Partial<Organization>) => {
    set({ isLoading: true, error: null });

    try {
      const updatedOrganization = await organizationApi.updateOrganization(orgId, data);

      // Update organization in the list
      set((state) => ({
        organizations: state.organizations.map((org) =>
          org.id === orgId ? updatedOrganization : org
        ),
        currentOrganization:
          state.currentOrganization?.id === orgId
            ? updatedOrganization
            : state.currentOrganization,
        isLoading: false,
      }));
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to update organization';
      set({ error: errorMessage, isLoading: false });
      throw error;
    }
  },

  /**
   * Delete an organization
   * Requirement 6.1: Organization CRUD operations
   */
  deleteOrganization: async (orgId: string) => {
    set({ isLoading: true, error: null });

    try {
      await organizationApi.deleteOrganization(orgId);

      // Remove organization from the list
      set((state) => {
        const remainingOrgs = state.organizations.filter((org) => org.id !== orgId);
        return {
          organizations: remainingOrgs,
          currentOrganization:
            state.currentOrganization?.id === orgId
              ? remainingOrgs[0] || null
              : state.currentOrganization,
          organizationMembers: Object.fromEntries(
            Object.entries(state.organizationMembers).filter(([id]) => id !== orgId)
          ),
          branding: Object.fromEntries(
            Object.entries(state.branding).filter(([id]) => id !== orgId)
          ),
          isLoading: false,
        };
      });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to delete organization';
      set({ error: errorMessage, isLoading: false });
      throw error;
    }
  },

  /**
   * Switch to a different organization
   * Requirement 6.7: Support switching between multiple organizations
   */
  switchOrganization: async (orgId: string) => {
    set({ isLoading: true, error: null });

    try {
      const organization = get().organizations.find((org) => org.id === orgId);

      if (!organization) {
        // Fetch organization if not in list
        await get().fetchOrganization(orgId);
      } else {
        set({ currentOrganization: organization, isLoading: false });

        // Fetch members and branding if not already loaded
        if (!get().organizationMembers[orgId]) {
          await get().fetchMembers(orgId);
        }
        if (!get().branding[orgId]) {
          await get().fetchBranding(orgId);
        }
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to switch organization';
      set({ error: errorMessage, isLoading: false });
      throw error;
    }
  },

  /**
   * Fetch organization members
   * Requirement 6.2: Display organization member list
   */
  fetchMembers: async (orgId: string) => {
    set({ isLoading: true, error: null });

    try {
      const members = await organizationApi.getMembers(orgId);

      set((state) => ({
        organizationMembers: {
          ...state.organizationMembers,
          [orgId]: members,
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
   * Invite a member to the organization
   * Requirement 6.4: Allow inviting organization members (admin only)
   */
  inviteMember: async (orgId: string, email: string, role: OrganizationRole) => {
    set({ isLoading: true, error: null });

    try {
      const invitation = await organizationApi.inviteMember(orgId, email, role);
      set({ isLoading: false });
      return invitation;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to invite member';
      set({ error: errorMessage, isLoading: false });
      throw error;
    }
  },

  /**
   * Update an organization member's role
   * Requirement 6.5: Allow managing organization member roles (admin only)
   */
  updateMemberRole: async (orgId: string, memberId: string, role: OrganizationRole) => {
    set({ isLoading: true, error: null });

    try {
      const updatedMember = await organizationApi.updateMemberRole(orgId, memberId, role);

      // Update member in the list
      set((state) => ({
        organizationMembers: {
          ...state.organizationMembers,
          [orgId]:
            state.organizationMembers[orgId]?.map((member) =>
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
   * Remove a member from the organization
   * Requirement 6.5: Allow managing organization members (admin only)
   */
  removeMember: async (orgId: string, memberId: string) => {
    set({ isLoading: true, error: null });

    try {
      await organizationApi.removeMember(orgId, memberId);

      // Remove member from the list
      set((state) => ({
        organizationMembers: {
          ...state.organizationMembers,
          [orgId]:
            state.organizationMembers[orgId]?.filter((member) => member.id !== memberId) || [],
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
   * Fetch organization branding configuration
   * Requirement 6.6: Apply custom branding (colors, logo)
   */
  fetchBranding: async (orgId: string) => {
    set({ isLoading: true, error: null });

    try {
      const brandingData = await organizationApi.getBranding(orgId);

      set((state) => ({
        branding: {
          ...state.branding,
          [orgId]: brandingData,
        },
        isLoading: false,
      }));
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to fetch branding';
      set({ error: errorMessage, isLoading: false });
      throw error;
    }
  },

  /**
   * Update organization branding configuration
   * Requirement 6.6: Apply custom branding (admin only)
   */
  updateBranding: async (orgId: string, brandingData: Partial<OrganizationBranding>) => {
    set({ isLoading: true, error: null });

    try {
      const updatedBranding = await organizationApi.updateBranding(orgId, brandingData);

      set((state) => ({
        branding: {
          ...state.branding,
          [orgId]: updatedBranding,
        },
        isLoading: false,
      }));
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to update branding';
      set({ error: errorMessage, isLoading: false });
      throw error;
    }
  },

  /**
   * Accept an organization invitation
   * Requirement 6.4: Handle organization invitation acceptance
   */
  acceptInvite: async (token: string) => {
    set({ isLoading: true, error: null });

    try {
      const organization = await organizationApi.acceptInvite(token);

      // Add organization to the list if not already present
      set((state) => {
        const orgExists = state.organizations.some((org) => org.id === organization.id);
        return {
          organizations: orgExists ? state.organizations : [...state.organizations, organization],
          isLoading: false,
        };
      });

      return organization;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to accept invitation';
      set({ error: errorMessage, isLoading: false });
      throw error;
    }
  },

  /**
   * Add a member to the organization (used by WebSocket real-time updates)
   */
  addMember: (orgId: string, member: OrganizationMember) => {
    set((state) => ({
      organizationMembers: {
        ...state.organizationMembers,
        [orgId]: [...(state.organizationMembers[orgId] || []), member],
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
      organizations: [],
      currentOrganization: null,
      organizationMembers: {},
      branding: {},
      isLoading: false,
      error: null,
    });
  },
}));
