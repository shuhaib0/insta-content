// Error types and user-friendly messages
export enum ErrorType {
  NETWORK = 'NETWORK',
  AUTHENTICATION = 'AUTHENTICATION',
  VALIDATION = 'VALIDATION',
  PERMISSION = 'PERMISSION',
  NOT_FOUND = 'NOT_FOUND',
  SERVER = 'SERVER',
  UNKNOWN = 'UNKNOWN',
}

export interface AppError extends Error {
  type: ErrorType;
  code?: string;
  userMessage: string;
  originalError?: Error;
}

export class CustomError extends Error implements AppError {
  type: ErrorType;
  code?: string;
  userMessage: string;
  originalError?: Error;

  constructor(
    type: ErrorType,
    message: string,
    userMessage: string,
    code?: string,
    originalError?: Error
  ) {
    super(message);
    this.name = 'CustomError';
    this.type = type;
    this.code = code;
    this.userMessage = userMessage;
    this.originalError = originalError;
  }
}

// Error message mappings
export const ERROR_MESSAGES = {
  [ErrorType.NETWORK]: {
    default: 'Network connection failed. Please check your internet connection and try again.',
    timeout: 'Request timed out. Please try again.',
    offline: 'You appear to be offline. Please check your connection.',
  },
  [ErrorType.AUTHENTICATION]: {
    default: 'Authentication failed. Please sign in again.',
    expired: 'Your session has expired. Please sign in again.',
    invalid: 'Invalid credentials. Please check your email and password.',
    'auth/user-not-found': 'No account found with this email address.',
    'auth/wrong-password': 'Incorrect password. Please try again.',
    'auth/too-many-requests': 'Too many failed attempts. Please try again later.',
    'auth/user-disabled': 'This account has been disabled. Please contact support.',
    'auth/email-already-in-use': 'An account with this email already exists.',
    'auth/weak-password': 'Password is too weak. Please choose a stronger password.',
  },
  [ErrorType.VALIDATION]: {
    default: 'Invalid input. Please check your data and try again.',
    username: 'Invalid Instagram username. Use only letters, numbers, dots, and underscores.',
    required: 'This field is required.',
    email: 'Please enter a valid email address.',
  },
  [ErrorType.PERMISSION]: {
    default: 'You don\'t have permission to perform this action.',
    firestore: 'Access denied. You can only view your own data.',
  },
  [ErrorType.NOT_FOUND]: {
    default: 'The requested resource was not found.',
    run: 'Run not found. It may have been deleted or you don\'t have access.',
    user: 'User not found.',
  },
  [ErrorType.SERVER]: {
    default: 'Server error occurred. Please try again later.',
    n8n: 'Analysis service is temporarily unavailable. Please try again later.',
    firestore: 'Database error occurred. Please try again.',
    500: 'Internal server error. Please try again later.',
    502: 'Service temporarily unavailable. Please try again later.',
    503: 'Service temporarily unavailable. Please try again later.',
  },
  [ErrorType.UNKNOWN]: {
    default: 'An unexpected error occurred. Please try again.',
  },
};

// Helper functions to create specific errors
export function createNetworkError(message: string, code?: string, originalError?: Error): CustomError {
  const userMessage = ERROR_MESSAGES[ErrorType.NETWORK][code as keyof typeof ERROR_MESSAGES[ErrorType.NETWORK]] || 
                     ERROR_MESSAGES[ErrorType.NETWORK].default;
  return new CustomError(ErrorType.NETWORK, message, userMessage, code, originalError);
}

export function createAuthError(message: string, code?: string, originalError?: Error): CustomError {
  const userMessage = ERROR_MESSAGES[ErrorType.AUTHENTICATION][code as keyof typeof ERROR_MESSAGES[ErrorType.AUTHENTICATION]] || 
                     ERROR_MESSAGES[ErrorType.AUTHENTICATION].default;
  return new CustomError(ErrorType.AUTHENTICATION, message, userMessage, code, originalError);
}

export function createValidationError(message: string, code?: string, originalError?: Error): CustomError {
  const userMessage = ERROR_MESSAGES[ErrorType.VALIDATION][code as keyof typeof ERROR_MESSAGES[ErrorType.VALIDATION]] || 
                     ERROR_MESSAGES[ErrorType.VALIDATION].default;
  return new CustomError(ErrorType.VALIDATION, message, userMessage, code, originalError);
}

export function createPermissionError(message: string, code?: string, originalError?: Error): CustomError {
  const userMessage = ERROR_MESSAGES[ErrorType.PERMISSION][code as keyof typeof ERROR_MESSAGES[ErrorType.PERMISSION]] || 
                     ERROR_MESSAGES[ErrorType.PERMISSION].default;
  return new CustomError(ErrorType.PERMISSION, message, userMessage, code, originalError);
}

export function createNotFoundError(message: string, code?: string, originalError?: Error): CustomError {
  const userMessage = ERROR_MESSAGES[ErrorType.NOT_FOUND][code as keyof typeof ERROR_MESSAGES[ErrorType.NOT_FOUND]] || 
                     ERROR_MESSAGES[ErrorType.NOT_FOUND].default;
  return new CustomError(ErrorType.NOT_FOUND, message, userMessage, code, originalError);
}

export function createServerError(message: string, code?: string, originalError?: Error): CustomError {
  const userMessage = ERROR_MESSAGES[ErrorType.SERVER][code as keyof typeof ERROR_MESSAGES[ErrorType.SERVER]] || 
                     ERROR_MESSAGES[ErrorType.SERVER].default;
  return new CustomError(ErrorType.SERVER, message, userMessage, code, originalError);
}

// Helper to determine error type from various error sources
export function parseError(error: unknown): AppError {
  if (error instanceof CustomError) {
    return error;
  }

  if (error instanceof Error) {
    // Firebase Auth errors
    if (error.message.includes('auth/')) {
      const code = error.message.match(/auth\/[\w-]+/)?.[0];
      return createAuthError(error.message, code, error);
    }

    // Network errors
    if (error.message.includes('fetch') || error.message.includes('network')) {
      return createNetworkError(error.message, undefined, error);
    }

    // Firestore errors
    if (error.message.includes('permission-denied')) {
      return createPermissionError(error.message, 'firestore', error);
    }

    // Server errors
    if (error.message.includes('500') || error.message.includes('502') || error.message.includes('503')) {
      const code = error.message.match(/\d{3}/)?.[0];
      return createServerError(error.message, code, error);
    }
  }

  // Default to unknown error
  return new CustomError(
    ErrorType.UNKNOWN,
    error instanceof Error ? error.message : String(error),
    ERROR_MESSAGES[ErrorType.UNKNOWN].default,
    undefined,
    error instanceof Error ? error : undefined
  );
}

// Helper to get user-friendly message from any error
export function getUserMessage(error: unknown): string {
  const appError = parseError(error);
  return appError.userMessage;
}