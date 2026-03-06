/**
 * WebSocket Service Public API
 *
 * This module provides real-time communication capabilities using Socket.IO
 * with authentication, connection lifecycle management, and exponential backoff.
 */

export { socketClient } from './client';
export {
  setupSocketEventHandlers,
  cleanupSocketEventHandlers,
  type TeamUpdateEvent,
  type TeamMemberAddedEvent,
  type TeamMemberRemovedEvent,
  type OrganizationUpdateEvent,
  type NotificationEvent,
  type UserUpdateEvent,
} from './events';
