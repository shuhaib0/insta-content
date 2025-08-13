import {
  StartRunResponse,
  StatusResponse,
  ResultResponse,
  startRunRequestSchema,
  startRunResponseSchema,
  statusResponseSchema,
  resultResponseSchema,
} from '@/lib/schemas';
import { UserDocument } from '@/types';
import { mockStartRun, mockGetStatus, mockGetResult, MOCK_API_ENABLED } from '@/lib/mockApi';
import { withApiRetry } from './retry';
import { createNetworkError, createServerError, createValidationError, parseError } from './errors';

// API Configuration
const DEFAULT_BASE_URL = process.env.NEXT_PUBLIC_N8N_BASE_URL || '';
const START_PATH = process.env.NEXT_PUBLIC_START_PATH || '/n8n/ig-rewriter/start';
const STATUS_PATH = process.env.NEXT_PUBLIC_STATUS_PATH || '/n8n/ig-rewriter/status';
const RESULT_PATH = process.env.NEXT_PUBLIC_RESULT_PATH || '/n8n/ig-rewriter/result';

// Legacy error classes - keeping for backward compatibility
export class ApiError extends Error {
  constructor(
    message: string,
    public status?: number,
    public statusText?: string,
    public endpoint?: string
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export class ValidationError extends Error {
  constructor(message: string, public validationErrors?: Array<{ message: string }> | Record<string, string[]>) {
    super(message);
    this.name = 'ValidationError';
  }
}

export class NetworkError extends Error {
  constructor(message: string, public originalError?: Error) {
    super(message);
    this.name = 'NetworkError';
  }
}

// Helper function to get the API base URL (supports user override)
function getApiBaseUrl(userSettings?: Pick<UserDocument, 'apiBaseUrl'>): string {
  return userSettings?.apiBaseUrl || DEFAULT_BASE_URL;
}

// Helper function to build full API URL
function buildApiUrl(path: string, baseUrl: string): string {
  const cleanBase = baseUrl.replace(/\/$/, '');
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  return `${cleanBase}${cleanPath}`;
}

// Generic fetch wrapper with error handling and retry logic
async function apiRequest<T>(
  url: string,
  options: RequestInit,
  responseSchema: { safeParse: (data: unknown) => { success: boolean; data?: T; error?: { issues: Array<{ message: string }> } } },
  endpoint: string
): Promise<T> {
  return withApiRetry(async () => {
    try {
      const response = await fetch(url, {
        headers: {
          'Content-Type': 'application/json',
          ...options.headers,
        },
        signal: AbortSignal.timeout(30000), // 30 second timeout
        ...options,
      });

      if (!response.ok) {
        if (response.status >= 500) {
          throw createServerError(
            `Server error: ${response.status} ${response.statusText}`,
            response.status.toString()
          );
        } else {
          throw createNetworkError(
            `Request failed: ${response.status} ${response.statusText}`,
            response.status.toString()
          );
        }
      }

      const data = await response.json();
      
      // Validate response data
      const validationResult = responseSchema.safeParse(data);
      if (!validationResult.success) {
        throw createValidationError(
          `Invalid response format from ${endpoint}`,
          'schema'
        );
      }

      return validationResult.data!;
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') {
        throw createNetworkError('Request timed out', 'timeout', error);
      }
      
      if (error instanceof TypeError && error.message.includes('fetch')) {
        throw createNetworkError('Network connection failed', 'fetch', error);
      }
      
      throw parseError(error);
    }
  }, {
    onRetry: (attempt, error) => {
      console.warn(`API request to ${endpoint} attempt ${attempt} failed:`, error);
    }
  });
}

/**
 * Start a new Instagram analysis run
 * @param username - Instagram username to analyze
 * @param userSettings - Optional user settings for API base URL override
 * @returns Promise with run ID
 */
export async function startRun(
  username: string,
  userSettings?: Pick<UserDocument, 'apiBaseUrl'>
): Promise<StartRunResponse> {
  // Validate input
  const validationResult = startRunRequestSchema.safeParse({ username });
  if (!validationResult.success) {
    throw createValidationError(
      'Invalid username format',
      'username'
    );
  }

  // Use mock API in development or when real API is not available
  if (MOCK_API_ENABLED) {
    console.log('Using mock API for startRun');
    return mockStartRun(validationResult.data.username);
  }

  const baseUrl = getApiBaseUrl(userSettings);
  const url = buildApiUrl(START_PATH, baseUrl);
  
  try {
    return await apiRequest<StartRunResponse>(
      url,
      {
        method: 'POST',
        body: JSON.stringify({ username: validationResult.data.username }),
      },
      startRunResponseSchema,
      'startRun'
    );
  } catch (error) {
    // Fallback to mock API if real API fails
    console.warn('Real API failed, falling back to mock API:', error);
    return mockStartRun(validationResult.data.username);
  }
}

/**
 * Get the status of a running analysis
 * @param runId - The run ID to check status for
 * @param userSettings - Optional user settings for API base URL override
 * @returns Promise with status information
 */
export async function getStatus(
  runId: string,
  userSettings?: Pick<UserDocument, 'apiBaseUrl'>
): Promise<StatusResponse> {
  if (!runId || typeof runId !== 'string') {
    throw createValidationError('Run ID is required and must be a string', 'required');
  }

  // Use mock API for mock run IDs or when enabled
  if (MOCK_API_ENABLED || runId.startsWith('mock-run-')) {
    return mockGetStatus(runId);
  }

  const baseUrl = getApiBaseUrl(userSettings);
  const url = buildApiUrl(`${STATUS_PATH}/${runId}`, baseUrl);
  
  try {
    return await apiRequest<StatusResponse>(
      url,
      {
        method: 'GET',
      },
      statusResponseSchema,
      'getStatus'
    );
  } catch (error) {
    // Fallback to mock API if real API fails
    console.warn('Real API failed, falling back to mock API:', error);
    return mockGetStatus(runId);
  }
}

/**
 * Get the results of a completed analysis
 * @param runId - The run ID to get results for
 * @param userSettings - Optional user settings for API base URL override
 * @returns Promise with analysis results
 */
export async function getResult(
  runId: string,
  userSettings?: Pick<UserDocument, 'apiBaseUrl'>
): Promise<ResultResponse> {
  if (!runId || typeof runId !== 'string') {
    throw createValidationError('Run ID is required and must be a string', 'required');
  }

  // Use mock API for mock run IDs or when enabled
  if (MOCK_API_ENABLED || runId.startsWith('mock-run-')) {
    return mockGetResult(runId);
  }

  const baseUrl = getApiBaseUrl(userSettings);
  const url = buildApiUrl(`${RESULT_PATH}/${runId}`, baseUrl);
  
  try {
    return await apiRequest<ResultResponse>(
      url,
      {
        method: 'GET',
      },
      resultResponseSchema,
      'getResult'
    );
  } catch (error) {
    // Fallback to mock API if real API fails
    console.warn('Real API failed, falling back to mock API:', error);
    return mockGetResult(runId);
  }
}

// Export utility functions for testing
export const apiUtils = {
  getApiBaseUrl,
  buildApiUrl,
};