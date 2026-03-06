import { useAuthStore } from '../authStore';
import { authApi } from '../../services/api/auth';
import { userApi } from '../../services/api/user';
import * as secureStorage from '../../services/storage/secureStorage';

// Mock the API services
jest.mock('../../services/api/auth');
jest.mock('../../services/api/user');
jest.mock('../../services/storage/secureStorage');

describe('authStore', () => {
  beforeEach(() => {
    // Reset the store state before each test
    useAuthStore.setState({
      user: null,
      tokens: null,
      isAuthenticated: false,
      isLoading: false,
      lastActivityAt: null,
      sessionTimeoutId: null,
    });

    // Clear all mocks
    jest.clearAllMocks();
  });

  describe('login', () => {
    it('should successfully login and update state', async () => {
      const mockUser = {
        id: '1',
        email: 'test@example.com',
        name: 'Test User',
        role: 'user' as const,
        createdAt: new Date(),
        updatedAt: new Date(),
        preferences: {
          theme: 'light' as const,
          language: 'en',
          notifications: {
            push: true,
            email: true,
            teamUpdates: true,
            systemAlerts: true,
            messages: true,
          },
          biometricEnabled: false,
        },
      };

      const mockTokens = {
        accessToken: 'access-token',
        refreshToken: 'refresh-token',
        expiresAt: Date.now() + 3600000,
      };

      (authApi.signIn as jest.Mock).mockResolvedValue({
        user: mockUser,
        tokens: mockTokens,
      });

      (secureStorage.setSecureItem as jest.Mock).mockResolvedValue(undefined);

      const { login } = useAuthStore.getState();
      await login('test@example.com', 'password');

      const state = useAuthStore.getState();
      expect(state.user).toEqual(mockUser);
      expect(state.tokens).toEqual(mockTokens);
      expect(state.isAuthenticated).toBe(true);
      expect(state.isLoading).toBe(false);
      expect(state.lastActivityAt).toBeTruthy();
    });

    it('should handle login failure', async () => {
      (authApi.signIn as jest.Mock).mockRejectedValue(new Error('Invalid credentials'));

      const { login } = useAuthStore.getState();

      await expect(login('test@example.com', 'wrong-password')).rejects.toThrow(
        'Invalid credentials'
      );

      const state = useAuthStore.getState();
      expect(state.isAuthenticated).toBe(false);
      expect(state.isLoading).toBe(false);
    });
  });

  describe('logout', () => {
    it('should clear state and secure storage on logout', async () => {
      // Set up initial authenticated state
      useAuthStore.setState({
        user: {
          id: '1',
          email: 'test@example.com',
          name: 'Test User',
          role: 'user',
          createdAt: new Date(),
          updatedAt: new Date(),
          preferences: {
            theme: 'light',
            language: 'en',
            notifications: {
              push: true,
              email: true,
              teamUpdates: true,
              systemAlerts: true,
              messages: true,
            },
            biometricEnabled: false,
          },
        },
        tokens: {
          accessToken: 'access-token',
          refreshToken: 'refresh-token',
          expiresAt: Date.now() + 3600000,
        },
        isAuthenticated: true,
      });

      (authApi.signOut as jest.Mock).mockResolvedValue(undefined);
      (secureStorage.removeSecureItem as jest.Mock).mockResolvedValue(undefined);

      const { logout } = useAuthStore.getState();
      await logout();

      const state = useAuthStore.getState();
      expect(state.user).toBeNull();
      expect(state.tokens).toBeNull();
      expect(state.isAuthenticated).toBe(false);
      expect(secureStorage.removeSecureItem).toHaveBeenCalledWith('accessToken');
      expect(secureStorage.removeSecureItem).toHaveBeenCalledWith('refreshToken');
      expect(secureStorage.removeSecureItem).toHaveBeenCalledWith('tokenExpiresAt');
    });
  });

  describe('updateLastActivity', () => {
    it('should update last activity timestamp when authenticated', () => {
      useAuthStore.setState({
        isAuthenticated: true,
        lastActivityAt: Date.now() - 10000,
      });

      const beforeTimestamp = useAuthStore.getState().lastActivityAt;
      const { updateLastActivity } = useAuthStore.getState();
      updateLastActivity();

      const afterTimestamp = useAuthStore.getState().lastActivityAt;
      expect(afterTimestamp).toBeGreaterThan(beforeTimestamp!);
    });

    it('should not update last activity when not authenticated', () => {
      useAuthStore.setState({
        isAuthenticated: false,
        lastActivityAt: null,
      });

      const { updateLastActivity } = useAuthStore.getState();
      updateLastActivity();

      const state = useAuthStore.getState();
      expect(state.lastActivityAt).toBeNull();
    });
  });

  describe('checkSession', () => {
    it('should logout when session has expired', async () => {
      const expiredTimestamp = Date.now() - 31 * 60 * 1000; // 31 minutes ago

      useAuthStore.setState({
        isAuthenticated: true,
        lastActivityAt: expiredTimestamp,
      });

      (authApi.signOut as jest.Mock).mockResolvedValue(undefined);
      (secureStorage.removeSecureItem as jest.Mock).mockResolvedValue(undefined);

      const { checkSession } = useAuthStore.getState();
      checkSession();

      // Wait for async logout to complete
      await new Promise((resolve) => setTimeout(resolve, 100));

      const state = useAuthStore.getState();
      expect(state.isAuthenticated).toBe(false);
    });

    it('should not logout when session is still valid', () => {
      const recentTimestamp = Date.now() - 5 * 60 * 1000; // 5 minutes ago

      useAuthStore.setState({
        isAuthenticated: true,
        lastActivityAt: recentTimestamp,
      });

      const { checkSession } = useAuthStore.getState();
      checkSession();

      const state = useAuthStore.getState();
      expect(state.isAuthenticated).toBe(true);
    });
  });

  describe('refreshToken', () => {
    it('should refresh tokens successfully', async () => {
      const oldTokens = {
        accessToken: 'old-access-token',
        refreshToken: 'old-refresh-token',
        expiresAt: Date.now() + 3600000,
      };

      const newTokens = {
        accessToken: 'new-access-token',
        refreshToken: 'new-refresh-token',
        expiresAt: Date.now() + 7200000,
      };

      useAuthStore.setState({
        tokens: oldTokens,
        isAuthenticated: true,
      });

      (authApi.refreshToken as jest.Mock).mockResolvedValue(newTokens);
      (secureStorage.setSecureItem as jest.Mock).mockResolvedValue(undefined);

      const { refreshToken } = useAuthStore.getState();
      await refreshToken();

      const state = useAuthStore.getState();
      expect(state.tokens).toEqual(newTokens);
      expect(secureStorage.setSecureItem).toHaveBeenCalledWith('accessToken', newTokens.accessToken);
      expect(secureStorage.setSecureItem).toHaveBeenCalledWith(
        'refreshToken',
        newTokens.refreshToken
      );
    });

    it('should logout on refresh failure', async () => {
      useAuthStore.setState({
        tokens: {
          accessToken: 'access-token',
          refreshToken: 'refresh-token',
          expiresAt: Date.now() + 3600000,
        },
        isAuthenticated: true,
      });

      (authApi.refreshToken as jest.Mock).mockRejectedValue(new Error('Refresh failed'));
      (authApi.signOut as jest.Mock).mockResolvedValue(undefined);
      (secureStorage.removeSecureItem as jest.Mock).mockResolvedValue(undefined);

      const { refreshToken } = useAuthStore.getState();

      await expect(refreshToken()).rejects.toThrow('Refresh failed');

      const state = useAuthStore.getState();
      expect(state.isAuthenticated).toBe(false);
    });
  });

  describe('restoreSession', () => {
    it('should restore valid session from storage', async () => {
      const mockUser = {
        id: '1',
        email: 'test@example.com',
        name: 'Test User',
        role: 'user' as const,
        createdAt: new Date(),
        updatedAt: new Date(),
        preferences: {
          theme: 'light' as const,
          language: 'en',
          notifications: {
            push: true,
            email: true,
            teamUpdates: true,
            systemAlerts: true,
            messages: true,
          },
          biometricEnabled: false,
        },
      };

      const futureExpiry = Date.now() + 3600000;

      (secureStorage.getSecureItem as jest.Mock).mockImplementation((key: string) => {
        if (key === 'accessToken') return Promise.resolve('access-token');
        if (key === 'refreshToken') return Promise.resolve('refresh-token');
        if (key === 'tokenExpiresAt') return Promise.resolve(futureExpiry.toString());
        return Promise.resolve(null);
      });

      (userApi.getProfile as jest.Mock).mockResolvedValue(mockUser);

      const { restoreSession } = useAuthStore.getState();
      await restoreSession();

      const state = useAuthStore.getState();
      expect(state.user).toEqual(mockUser);
      expect(state.isAuthenticated).toBe(true);
      expect(state.isLoading).toBe(false);
    });

    it('should not restore session when no tokens in storage', async () => {
      (secureStorage.getSecureItem as jest.Mock).mockResolvedValue(null);

      const { restoreSession } = useAuthStore.getState();
      await restoreSession();

      const state = useAuthStore.getState();
      expect(state.isAuthenticated).toBe(false);
      expect(state.isLoading).toBe(false);
    });
  });
});

