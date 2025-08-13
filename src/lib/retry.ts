import { parseError, ErrorType } from './errors';

export interface RetryOptions {
  maxAttempts?: number;
  baseDelay?: number;
  maxDelay?: number;
  backoffFactor?: number;
  retryCondition?: (error: unknown) => boolean;
  onRetry?: (attempt: number, error: unknown) => void;
}

const DEFAULT_OPTIONS: Required<RetryOptions> = {
  maxAttempts: 3,
  baseDelay: 1000, // 1 second
  maxDelay: 30000, // 30 seconds
  backoffFactor: 2,
  retryCondition: (error: unknown) => {
    const appError = parseError(error);
    // Retry on network errors and server errors, but not on auth/validation/permission errors
    return appError.type === ErrorType.NETWORK || appError.type === ErrorType.SERVER;
  },
  onRetry: () => {},
};

export async function withRetry<T>(
  operation: () => Promise<T>,
  options: RetryOptions = {}
): Promise<T> {
  const config = { ...DEFAULT_OPTIONS, ...options };
  let lastError: unknown;

  for (let attempt = 1; attempt <= config.maxAttempts; attempt++) {
    try {
      return await operation();
    } catch (error) {
      lastError = error;

      // Don't retry if this is the last attempt
      if (attempt === config.maxAttempts) {
        break;
      }

      // Check if we should retry this error
      if (!config.retryCondition(error)) {
        break;
      }

      // Calculate delay with exponential backoff
      const delay = Math.min(
        config.baseDelay * Math.pow(config.backoffFactor, attempt - 1),
        config.maxDelay
      );

      // Add jitter to prevent thundering herd
      const jitteredDelay = delay + Math.random() * 1000;

      console.warn(`Attempt ${attempt} failed, retrying in ${Math.round(jitteredDelay)}ms:`, error);
      
      // Call retry callback
      config.onRetry(attempt, error);

      // Wait before retrying
      await new Promise(resolve => setTimeout(resolve, jitteredDelay));
    }
  }

  // All attempts failed, throw the last error
  throw lastError;
}

// Specialized retry for API calls
export async function withApiRetry<T>(
  operation: () => Promise<T>,
  options: Partial<RetryOptions> = {}
): Promise<T> {
  return withRetry(operation, {
    maxAttempts: 3,
    baseDelay: 1000,
    maxDelay: 10000,
    retryCondition: (error: unknown) => {
      const appError = parseError(error);
      // Retry on network errors and 5xx server errors
      if (appError.type === ErrorType.NETWORK) return true;
      if (appError.type === ErrorType.SERVER && appError.code) {
        const statusCode = parseInt(appError.code);
        return statusCode >= 500;
      }
      return false;
    },
    ...options,
  });
}

// Specialized retry for Firestore operations
export async function withFirestoreRetry<T>(
  operation: () => Promise<T>,
  options: Partial<RetryOptions> = {}
): Promise<T> {
  return withRetry(operation, {
    maxAttempts: 2,
    baseDelay: 500,
    maxDelay: 5000,
    retryCondition: (error: unknown) => {
      const appError = parseError(error);
      // Only retry on network errors, not permission errors
      return appError.type === ErrorType.NETWORK;
    },
    ...options,
  });
}

// Hook for retry functionality in React components
export function useRetry() {
  const retry = async <T>(
    operation: () => Promise<T>,
    options?: RetryOptions
  ): Promise<T> => {
    return withRetry(operation, options);
  };

  const retryApi = async <T>(
    operation: () => Promise<T>,
    options?: Partial<RetryOptions>
  ): Promise<T> => {
    return withApiRetry(operation, options);
  };

  const retryFirestore = async <T>(
    operation: () => Promise<T>,
    options?: Partial<RetryOptions>
  ): Promise<T> => {
    return withFirestoreRetry(operation, options);
  };

  return { retry, retryApi, retryFirestore };
}