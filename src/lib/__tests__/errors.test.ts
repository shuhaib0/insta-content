import {
  ErrorType,
  CustomError,
  createNetworkError,
  createAuthError,
  createValidationError,
  createPermissionError,
  createNotFoundError,
  createServerError,
  parseError,
  getUserMessage,
  ERROR_MESSAGES,
} from '../errors';

describe('Error handling utilities', () => {
  describe('CustomError', () => {
    it('creates a custom error with all properties', () => {
      const originalError = new Error('Original');
      const customError = new CustomError(
        ErrorType.NETWORK,
        'Network failed',
        'Please check your connection',
        'NETWORK_ERROR',
        originalError
      );

      expect(customError.type).toBe(ErrorType.NETWORK);
      expect(customError.message).toBe('Network failed');
      expect(customError.userMessage).toBe('Please check your connection');
      expect(customError.code).toBe('NETWORK_ERROR');
      expect(customError.originalError).toBe(originalError);
      expect(customError.name).toBe('CustomError');
    });
  });

  describe('Error creation helpers', () => {
    it('creates network error with correct properties', () => {
      const error = createNetworkError('Connection failed', 'timeout');
      
      expect(error.type).toBe(ErrorType.NETWORK);
      expect(error.message).toBe('Connection failed');
      expect(error.code).toBe('timeout');
      expect(error.userMessage).toBe(ERROR_MESSAGES[ErrorType.NETWORK].timeout);
    });

    it('creates auth error with correct properties', () => {
      const error = createAuthError('Auth failed', 'auth/user-not-found');
      
      expect(error.type).toBe(ErrorType.AUTHENTICATION);
      expect(error.message).toBe('Auth failed');
      expect(error.code).toBe('auth/user-not-found');
      expect(error.userMessage).toBe(ERROR_MESSAGES[ErrorType.AUTHENTICATION]['auth/user-not-found']);
    });

    it('creates validation error with correct properties', () => {
      const error = createValidationError('Invalid input', 'username');
      
      expect(error.type).toBe(ErrorType.VALIDATION);
      expect(error.message).toBe('Invalid input');
      expect(error.code).toBe('username');
      expect(error.userMessage).toBe(ERROR_MESSAGES[ErrorType.VALIDATION].username);
    });

    it('creates permission error with correct properties', () => {
      const error = createPermissionError('Access denied', 'firestore');
      
      expect(error.type).toBe(ErrorType.PERMISSION);
      expect(error.message).toBe('Access denied');
      expect(error.code).toBe('firestore');
      expect(error.userMessage).toBe(ERROR_MESSAGES[ErrorType.PERMISSION].firestore);
    });

    it('creates not found error with correct properties', () => {
      const error = createNotFoundError('Not found', 'run');
      
      expect(error.type).toBe(ErrorType.NOT_FOUND);
      expect(error.message).toBe('Not found');
      expect(error.code).toBe('run');
      expect(error.userMessage).toBe(ERROR_MESSAGES[ErrorType.NOT_FOUND].run);
    });

    it('creates server error with correct properties', () => {
      const error = createServerError('Server error', '500');
      
      expect(error.type).toBe(ErrorType.SERVER);
      expect(error.message).toBe('Server error');
      expect(error.code).toBe('500');
      expect(error.userMessage).toBe(ERROR_MESSAGES[ErrorType.SERVER]['500']);
    });

    it('falls back to default message for unknown codes', () => {
      const error = createNetworkError('Network failed', 'unknown-code');
      
      expect(error.userMessage).toBe(ERROR_MESSAGES[ErrorType.NETWORK].default);
    });
  });

  describe('parseError', () => {
    it('returns CustomError as-is', () => {
      const customError = createNetworkError('Test', 'timeout');
      const result = parseError(customError);
      
      expect(result).toBe(customError);
    });

    it('parses Firebase auth errors', () => {
      const authError = new Error('auth/user-not-found: User not found');
      const result = parseError(authError);
      
      expect(result.type).toBe(ErrorType.AUTHENTICATION);
      expect(result.code).toBe('auth/user-not-found');
    });

    it('parses network errors', () => {
      const networkError = new Error('fetch failed');
      const result = parseError(networkError);
      
      expect(result.type).toBe(ErrorType.NETWORK);
    });

    it('parses permission denied errors', () => {
      const permissionError = new Error('permission-denied: Access denied');
      const result = parseError(permissionError);
      
      expect(result.type).toBe(ErrorType.PERMISSION);
      expect(result.code).toBe('firestore');
    });

    it('parses server errors', () => {
      const serverError = new Error('500 Internal Server Error');
      const result = parseError(serverError);
      
      expect(result.type).toBe(ErrorType.SERVER);
      expect(result.code).toBe('500');
    });

    it('handles non-Error objects', () => {
      const result = parseError('String error');
      
      expect(result.type).toBe(ErrorType.UNKNOWN);
      expect(result.message).toBe('String error');
    });

    it('handles null/undefined', () => {
      const result = parseError(null);
      
      expect(result.type).toBe(ErrorType.UNKNOWN);
      expect(result.message).toBe('null');
    });
  });

  describe('getUserMessage', () => {
    it('returns user message from CustomError', () => {
      const error = createNetworkError('Network failed', 'timeout');
      const message = getUserMessage(error);
      
      expect(message).toBe(ERROR_MESSAGES[ErrorType.NETWORK].timeout);
    });

    it('returns user message from parsed error', () => {
      const error = new Error('auth/user-not-found');
      const message = getUserMessage(error);
      
      expect(message).toBe(ERROR_MESSAGES[ErrorType.AUTHENTICATION]['auth/user-not-found']);
    });

    it('returns default message for unknown errors', () => {
      const error = new Error('Unknown error');
      const message = getUserMessage(error);
      
      expect(message).toBe(ERROR_MESSAGES[ErrorType.UNKNOWN].default);
    });
  });
});