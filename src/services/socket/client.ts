import { io, Socket } from 'socket.io-client';
import { getSecureItem } from '../storage/secureStorage';
import { WS_BASE_URL } from '../../constants/config';

/**
 * WebSocket client for real-time communication
 * Implements Socket.IO with authentication, connection lifecycle management,
 * and exponential backoff for reconnection
 */
class SocketClient {
  private socket: Socket | null = null;
  private reconnectAttempts = 0;
  private readonly MAX_RECONNECT_ATTEMPTS = 5;
  private readonly RECONNECT_DELAYS = [1000, 2000, 4000, 8000, 16000]; // Exponential backoff delays in ms

  /**
   * Connects to the WebSocket server with authentication
   * @throws Error if no authentication token is available
   */
  async connect(): Promise<void> {
    if (this.socket?.connected) {
      console.log('WebSocket already connected');
      return;
    }

    const token = await getSecureItem('accessToken');
    if (!token) {
      throw new Error('No authentication token available for WebSocket connection');
    }

    this.socket = io(WS_BASE_URL, {
      auth: { token },
      transports: ['websocket'],
      reconnection: false, // We'll handle reconnection manually for better control
      autoConnect: true,
    });

    this.setupEventHandlers();
  }

  /**
   * Sets up internal WebSocket event handlers for connection lifecycle
   */
  private setupEventHandlers(): void {
    if (!this.socket) return;

    this.socket.on('connect', () => {
      console.log('WebSocket connected');
      this.reconnectAttempts = 0; // Reset reconnect attempts on successful connection
    });

    this.socket.on('disconnect', (reason) => {
      console.log('WebSocket disconnected:', reason);

      // Attempt reconnection if disconnect was not intentional
      if (reason === 'io server disconnect') {
        // Server disconnected the client, try to reconnect
        this.attemptReconnect();
      } else if (reason === 'transport close' || reason === 'transport error') {
        // Network issue, try to reconnect
        this.attemptReconnect();
      }
    });

    this.socket.on('connect_error', (error) => {
      console.error('WebSocket connection error:', error.message);
      this.attemptReconnect();
    });

    this.socket.on('error', (error) => {
      console.error('WebSocket error:', error);
    });
  }

  /**
   * Attempts to reconnect with exponential backoff
   * Maximum 5 attempts with delays: 1s, 2s, 4s, 8s, 16s
   */
  private attemptReconnect(): void {
    if (this.reconnectAttempts >= this.MAX_RECONNECT_ATTEMPTS) {
      console.error('Max reconnection attempts reached. Giving up.');
      this.disconnect();
      return;
    }

    const delay = this.RECONNECT_DELAYS[this.reconnectAttempts];
    this.reconnectAttempts++;

    console.log(
      `Attempting to reconnect (${this.reconnectAttempts}/${this.MAX_RECONNECT_ATTEMPTS}) in ${delay}ms...`
    );

    setTimeout(() => {
      if (this.socket && !this.socket.connected) {
        this.socket.connect();
      }
    }, delay);
  }

  /**
   * Disconnects from the WebSocket server
   * Cleans up the socket instance
   */
  disconnect(): void {
    if (this.socket) {
      this.socket.disconnect();
      this.socket.removeAllListeners();
      this.socket = null;
      this.reconnectAttempts = 0;
    }
    console.log('WebSocket disconnected and cleaned up');
  }

  /**
   * Registers an event handler for a specific event
   * @param event - Event name to listen for
   * @param handler - Callback function to handle the event
   */
  on(event: string, handler: (data: any) => void): void {
    if (!this.socket) {
      console.warn('Cannot register event handler: Socket not initialized');
      return;
    }
    this.socket.on(event, handler);
  }

  /**
   * Removes an event handler for a specific event
   * @param event - Event name to stop listening for
   * @param handler - Optional specific handler to remove. If not provided, removes all handlers for the event
   */
  off(event: string, handler?: (data: any) => void): void {
    if (!this.socket) {
      return;
    }
    if (handler) {
      this.socket.off(event, handler);
    } else {
      this.socket.off(event);
    }
  }

  /**
   * Emits an event to the server
   * @param event - Event name to emit
   * @param data - Data to send with the event
   */
  emit(event: string, data?: any): void {
    if (!this.socket || !this.socket.connected) {
      console.warn('Cannot emit event: Socket not connected');
      return;
    }
    this.socket.emit(event, data);
  }

  /**
   * Checks if the socket is currently connected
   * @returns true if connected, false otherwise
   */
  isConnected(): boolean {
    return this.socket?.connected || false;
  }

  /**
   * Gets the current reconnection attempt count
   * @returns Current reconnection attempt number
   */
  getReconnectAttempts(): number {
    return this.reconnectAttempts;
  }
}

/**
 * Singleton instance of SocketClient
 * Use this instance throughout the app for WebSocket communication
 */
export const socketClient = new SocketClient();
