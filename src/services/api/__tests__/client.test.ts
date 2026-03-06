/**
 * API Client Tests
 *
 * Basic tests to verify the API client functionality
 */

import { apiClient } from '../client';
import { setSecureItem, removeSecureItem } from '../../storage/secureStorage';

// Mock the secure storage
jest.mock('../../storage/secureStorage', () => ({
  setSecureItem: jest.fn(),
  getSecureItem: jest.fn(),
  removeSecureItem: jest.fn(),
}));

// Mock axios
jest.mock('axios', () => ({
  create: jest.fn(() => ({
    interceptors: {
      request: { use: jest.fn() },
      response: { use: jest.fn() },
    },
    get: jest.fn(),
    post: jest.fn(),
    put: jest.fn(),
    patch: jest.fn(),
    delete: jest.fn(),
  })),
  post: jest.fn(),
}));

describe('ApiClient', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should create an instance', () => {
    expect(apiClient).toBeDefined();
  });

  it('should have HTTP methods', () => {
    expect(typeof apiClient.get).toBe('function');
    expect(typeof apiClient.post).toBe('function');
    expect(typeof apiClient.put).toBe('function');
    expect(typeof apiClient.patch).toBe('function');
    expect(typeof apiClient.delete).toBe('function');
  });

  it('should have getClient method', () => {
    expect(typeof apiClient.getClient).toBe('function');
  });
});
