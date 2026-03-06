import { socketClient } from './client';

/**
 * WebSocket event types for type safety
 */
export interface TeamUpdateEvent {
  type: 'team:update';
  teamId: string;
  changes: Record<string, any>;
}

export interface TeamMemberAddedEvent {
  type: 'team:member:added';
  teamId: string;
  member: any; // Will be properly typed when team store is implemented
}

export interface TeamMemberRemovedEvent {
  type: 'team:member:removed';
  teamId: string;
  memberId: string;
}

export interface OrganizationUpdateEvent {
  type: 'organization:update';
  orgId: string;
  changes: Record<string, any>;
}

export interface NotificationEvent {
  type: 'notification:new';
  notification: any; // Will be properly typed when notification types are defined
}

export interface UserUpdateEvent {
  type: 'user:update';
  changes: Record<string, any>;
}

/**
 * Sets up all WebSocket event handlers
 * This function should be called when the WebSocket connection is established
 *
 * Note: Store integrations will be added when stores are implemented in later tasks
 */
export const setupSocketEventHandlers = (): void => {
  // Team events
  socketClient.on('team:update', (data: TeamUpdateEvent) => {
    console.log('Team update received:', data);
    // TODO: Update team store when implemented (Task 3.3)
    // useTeamStore.getState().updateTeam(data.teamId, data.changes);
  });

  socketClient.on('team:member:added', (data: TeamMemberAddedEvent) => {
    console.log('Team member added:', data);
    // TODO: Update team store when implemented (Task 3.3)
    // useTeamStore.getState().addMember(data.teamId, data.member);
  });

  socketClient.on('team:member:removed', (data: TeamMemberRemovedEvent) => {
    console.log('Team member removed:', data);
    // TODO: Update team store when implemented (Task 3.3)
    // useTeamStore.getState().removeMember(data.teamId, data.memberId);
  });

  // Organization events
  socketClient.on('organization:update', (data: OrganizationUpdateEvent) => {
    console.log('Organization update received:', data);
    // TODO: Update organization store when implemented (Task 3.4)
    // useOrganizationStore.getState().updateOrganization(data.orgId, data.changes);
  });

  // Notification events
  socketClient.on('notification:new', (data: NotificationEvent) => {
    console.log('New notification received:', data);
    // TODO: Update notification store when implemented (Task 3.5)
    // useNotificationStore.getState().addNotification(data.notification);
  });

  // User events
  socketClient.on('user:update', (data: UserUpdateEvent) => {
    console.log('User update received:', data);
    // TODO: Update user store when implemented (Task 3.2)
    // useUserStore.getState().updateUser(data.changes);
  });

  console.log('WebSocket event handlers set up successfully');
};

/**
 * Cleans up all WebSocket event handlers
 * This function should be called when disconnecting or when the component unmounts
 */
export const cleanupSocketEventHandlers = (): void => {
  socketClient.off('team:update');
  socketClient.off('team:member:added');
  socketClient.off('team:member:removed');
  socketClient.off('organization:update');
  socketClient.off('notification:new');
  socketClient.off('user:update');

  console.log('WebSocket event handlers cleaned up');
};
