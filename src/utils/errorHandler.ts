import { AxiosError } from 'axios';
import { ApiError } from '../types';

/**
 * Custom application error class
 */
export class AppError extends Error {
  constructor(
    public code: string,
    public message: string,
    public statusCode?: number,
    public details?: unknown
  ) {
    super(message);
    this.name = 'AppError';

    // Maintains proper stack trace for where our error was thrown (only available on V8)
    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, AppError);
    }
  }
}

/**
 * Handles API errors and converts them to AppError instances
 */
export const handleApiError = (error: unknown): AppError => {
  // Handle Axios errors
  if (isAxiosError(error)) {
    if (error.response) {
      // Server responded with error
      const { status, data } = error.response;
      const apiError = (data as { error?: ApiError })?.error;

      return new AppError(
        apiError?.code || getErrorCodeFromStatus(status),
        apiError?.message || getDefaultErrorMessage(status),
        status,
        apiError?.details
      );
    } else if (error.request) {
      // Request made but no response
      return new AppError(
        'NETWORK_ERROR',
        'Unable to connect to server. Please check your internet connection.',
        0
      );
    }
  }

  // Handle AppError instances
  if (error instanceof AppError) {
    return error;
  }

  // Handle generic errors
  if (error instanceof Error) {
    return new AppError('UNKNOWN_ERROR', error.message || 'An unexpected error occurred', 0);
  }

  // Handle unknown error types
  return new AppError('UNKNOWN_ERROR', 'An unexpected error occurred', 0);
};

/**
 * Type guard for Axios errors
 */
function isAxiosError(error: unknown): error is AxiosError {
  return (error as AxiosError).isAxiosError === true;
}

/**
 * Gets error code from HTTP status
 */
function getErrorCodeFromStatus(status: number): string {
  const statusCodeMap: Record<number, string> = {
    400: 'BAD_REQUEST',
    401: 'UNAUTHORIZED',
    403: 'FORBIDDEN',
    404: 'NOT_FOUND',
    409: 'CONFLICT',
    422: 'VALIDATION_ERROR',
    429: 'RATE_LIMIT_EXCEEDED',
    500: 'SERVER_ERROR',
    502: 'BAD_GATEWAY',
    503: 'SERVICE_UNAVAILABLE',
    504: 'GATEWAY_TIMEOUT',
  };

  return statusCodeMap[status] || 'SERVER_ERROR';
}

/**
 * Gets default error message from HTTP status
 */
function getDefaultErrorMessage(status: number): string {
  const statusMessageMap: Record<number, string> = {
    400: 'Invalid request. Please check your input.',
    401: 'Your session has expired. Please log in again.',
    403: 'You do not have permission to perform this action.',
    404: 'The requested resource was not found.',
    409: 'This action conflicts with existing data.',
    422: 'Please check your input and try again.',
    429: 'Too many requests. Please try again later.',
    500: 'Something went wrong. Please try again later.',
    502: 'Server is temporarily unavailable.',
    503: 'Service is temporarily unavailable.',
    504: 'Request timed out. Please try again.',
  };

  return statusMessageMap[status] || 'An error occurred. Please try again.';
}

/**
 * Gets user-friendly error message from AppError
 */
export const getErrorMessage = (error: AppError): string => {
  const errorMessages: Record<string, string> = {
    NETWORK_ERROR: 'No internet connection. Please try again.',
    UNAUTHORIZED: 'Your session has expired. Please log in again.',
    FORBIDDEN: 'You do not have permission to perform this action.',
    NOT_FOUND: 'The requested resource was not found.',
    VALIDATION_ERROR: 'Please check your input and try again.',
    SERVER_ERROR: 'Something went wrong. Please try again later.',
    BAD_REQUEST: 'Invalid request. Please check your input.',
    CONFLICT: 'This action conflicts with existing data.',
    RATE_LIMIT_EXCEEDED: 'Too many requests. Please slow down.',
    SERVICE_UNAVAILABLE: 'Service is temporarily unavailable.',
    TIMEOUT: 'Request timed out. Please try again.',
  };

  return errorMessages[error.code] || error.message;
};

/**
 * Checks if error is a network error
 */
export const isNetworkError = (error: AppError): boolean => {
  return error.code === 'NETWORK_ERROR' || error.statusCode === 0;
};

/**
 * Checks if error is an authentication error
 */
export const isAuthError = (error: AppError): boolean => {
  return error.code === 'UNAUTHORIZED' || error.statusCode === 401;
};

/**
 * Checks if error is a validation error
 */
export const isValidationError = (error: AppError): boolean => {
  return error.code === 'VALIDATION_ERROR' || error.statusCode === 422;
};

/**
 * Checks if error is a server error
 */
export const isServerError = (error: AppError): boolean => {
  return (error.statusCode || 0) >= 500;
};

/**
 * Logs error for debugging purposes
 */
export const logError = (error: AppError, context?: string): void => {
  const errorInfo = {
    context,
    code: error.code,
    message: error.message,
    statusCode: error.statusCode,
    details: error.details,
    stack: error.stack,
  };

  if (__DEV__) {
    console.error('Application Error:', errorInfo);
  }

  // In production, you would send this to a logging service like Sentry
  // Example: Sentry.captureException(error, { extra: errorInfo });
};
