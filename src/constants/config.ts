// Environment configuration
export const API_BASE_URL = process.env.API_BASE_URL || 'http://localhost:3000';
export const WS_BASE_URL = process.env.WS_BASE_URL || 'ws://localhost:3000';
export const APP_ENV = process.env.APP_ENV || 'development';

// API configuration
export const API_TIMEOUT = 30000; // 30 seconds

// App configuration
export const APP_NAME = 'Evolution Future';
export const APP_VERSION = '1.0.0';

// Session configuration
export const SESSION_TIMEOUT = 30 * 60 * 1000; // 30 minutes

// Cache configuration
export const DEFAULT_CACHE_TTL = 5 * 60 * 1000; // 5 minutes
