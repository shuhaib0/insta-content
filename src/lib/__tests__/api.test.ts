import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import {
  startRun,
  getStatus,
  getResult,
  ApiError,
  ValidationError,
  NetworkError,
  apiUtils,
} from '../api';

// Mock fetch globally
const mockFetch = vi.fn();
global.fetch = mockFetch;

// Mock environment variables
const mockEnv = {
  NEXT_PUBLIC_N8N_BASE_URL: 'https://test-n8n.com',
  NEXT_PUBLIC_START_PATH: '/test/start',
  NEXT_PUBLIC_STATUS_PATH: '/test/status',
  NEXT_PUBLIC_RESULT_PATH: '/test/result',
};

// Mock process.env
Object.defineProperty(process, 'env', {
  value: mockEnv,
});

describe('API Client', () => {
  beforeEach(() => {
    mockFetch.mockClear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('apiUtils', () => {
    describe('getApiBaseUrl', () => {
      it('should return default base URL when no user settings provided', () => {
        const result = apiUtils.getApiBaseUrl();
        expect(result).toBe('https://test-n8n.com');
      });

      it('should return user override URL when provided', () => {
        const userSettings = { apiBaseUrl: 'https://custom-n8n.com' };
        const result = apiUtils.getApiBaseUrl(userSettings);
        expect(result).toBe('https://custom-n8n.com');
      });

      it('should return default URL when user settings has no apiBaseUrl', () => {
        const userSettings = {};
        const result = apiUtils.getApiBaseUrl(userSettings);
        expect(result).toBe('https://test-n8n.com');
      });
    });

    describe('buildApiUrl', () => {
      it('should build URL correctly with trailing slash in base', () => {
        const result = apiUtils.buildApiUrl('/test/path', 'https://example.com/');
        expect(result).toBe('https://example.com/test/path');
      });

      it('should build URL correctly without trailing slash in base', () => {
        const result = apiUtils.buildApiUrl('/test/path', 'https://example.com');
        expect(result).toBe('https://example.com/test/path');
      });

      it('should build URL correctly with path without leading slash', () => {
        const result = apiUtils.buildApiUrl('test/path', 'https://example.com');
        expect(result).toBe('https://example.com/test/path');
      });
    });
  });

  describe('startRun', () => {
    it('should successfully start a run with valid username', async () => {
      const mockResponse = { runId: 'test-run-123' };
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(mockResponse),
      });

      const result = await startRun('testuser');
      
      expect(mockFetch).toHaveBeenCalledWith(
        'https://test-n8n.com/test/start',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username: 'testuser' }),
        }
      );
      expect(result).toEqual(mockResponse);
    });

    it('should strip @ symbol from username', async () => {
      const mockResponse = { runId: 'test-run-123' };
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(mockResponse),
      });

      await startRun('@testuser');
      
      expect(mockFetch).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({
          body: JSON.stringify({ username: 'testuser' }),
        })
      );
    });

    it('should use custom API base URL when provided', async () => {
      const mockResponse = { runId: 'test-run-123' };
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(mockResponse),
      });

      const userSettings = { apiBaseUrl: 'https://custom-n8n.com' };
      await startRun('testuser', userSettings);
      
      expect(mockFetch).toHaveBeenCalledWith(
        'https://custom-n8n.com/test/start',
        expect.any(Object)
      );
    });

    it('should throw ValidationError for invalid username', async () => {
      await expect(startRun('')).rejects.toThrow(ValidationError);
      await expect(startRun('a')).rejects.toThrow(ValidationError);
      await expect(startRun('a'.repeat(31))).rejects.toThrow(ValidationError);
      await expect(startRun('invalid@username!')).rejects.toThrow(ValidationError);
    });

    it('should throw ApiError for HTTP error responses', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 400,
        statusText: 'Bad Request',
      });

      await expect(startRun('testuser')).rejects.toThrow(ApiError);
    });

    it('should throw ValidationError for invalid response format', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ invalidField: 'value' }),
      });

      await expect(startRun('testuser')).rejects.toThrow(ValidationError);
    });

    it('should throw NetworkError for fetch failures', async () => {
      mockFetch.mockRejectedValueOnce(new TypeError('Failed to fetch'));

      await expect(startRun('testuser')).rejects.toThrow(NetworkError);
    });
  });

  describe('getStatus', () => {
    it('should successfully get status with valid runId', async () => {
      const mockResponse = {
        status: 'running' as const,
        progress: 50,
        message: 'Processing...',
      };
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(mockResponse),
      });

      const result = await getStatus('test-run-123');
      
      expect(mockFetch).toHaveBeenCalledWith(
        'https://test-n8n.com/test/status/test-run-123',
        {
          method: 'GET',
          headers: { 'Content-Type': 'application/json' },
        }
      );
      expect(result).toEqual(mockResponse);
    });

    it('should use custom API base URL when provided', async () => {
      const mockResponse = { status: 'queued' as const, progress: 0 };
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(mockResponse),
      });

      const userSettings = { apiBaseUrl: 'https://custom-n8n.com' };
      await getStatus('test-run-123', userSettings);
      
      expect(mockFetch).toHaveBeenCalledWith(
        'https://custom-n8n.com/test/status/test-run-123',
        expect.any(Object)
      );
    });

    it('should throw ValidationError for invalid runId', async () => {
      await expect(getStatus('')).rejects.toThrow(ValidationError);
      await expect(getStatus(null as unknown as string)).rejects.toThrow(ValidationError);
      await expect(getStatus(undefined as unknown as string)).rejects.toThrow(ValidationError);
    });

    it('should throw ApiError for HTTP error responses', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 404,
        statusText: 'Not Found',
      });

      await expect(getStatus('test-run-123')).rejects.toThrow(ApiError);
    });
  });

  describe('getResult', () => {
    it('should successfully get results with valid runId', async () => {
      const mockResponse = {
        account: { username: 'testuser' },
        reels: [
          {
            media_id: '123',
            reel_url: 'https://instagram.com/reel/123',
            likes: 100,
            comments: 10,
          },
        ],
      };
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(mockResponse),
      });

      const result = await getResult('test-run-123');
      
      expect(mockFetch).toHaveBeenCalledWith(
        'https://test-n8n.com/test/result/test-run-123',
        {
          method: 'GET',
          headers: { 'Content-Type': 'application/json' },
        }
      );
      expect(result).toEqual(mockResponse);
    });

    it('should use custom API base URL when provided', async () => {
      const mockResponse = {
        account: { username: 'testuser' },
        reels: [],
      };
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(mockResponse),
      });

      const userSettings = { apiBaseUrl: 'https://custom-n8n.com' };
      await getResult('test-run-123', userSettings);
      
      expect(mockFetch).toHaveBeenCalledWith(
        'https://custom-n8n.com/test/result/test-run-123',
        expect.any(Object)
      );
    });

    it('should throw ValidationError for invalid runId', async () => {
      await expect(getResult('')).rejects.toThrow(ValidationError);
      await expect(getResult(null as unknown as string)).rejects.toThrow(ValidationError);
      await expect(getResult(undefined as unknown as string)).rejects.toThrow(ValidationError);
    });

    it('should handle complex result data with suggestions and script', async () => {
      const mockResponse = {
        account: { username: 'testuser' },
        reels: [
          {
            media_id: '123',
            reel_url: 'https://instagram.com/reel/123',
            video_url: 'https://video.com/123.mp4',
            likes: 100,
            comments: 10,
            caption: 'Test caption',
          },
        ],
        suggestions: {
          idea: 'Great content idea',
          improvements: ['Improve lighting', 'Add music'],
          fact_checks: ['Verify statistics'],
        },
        script: {
          hooks: ['Attention-grabbing hook'],
          script: 'Full script content',
          shots: ['Wide shot', 'Close-up'],
          on_screen_text: ['Text overlay 1'],
          cta: 'Subscribe now!',
        },
      };
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(mockResponse),
      });

      const result = await getResult('test-run-123');
      expect(result).toEqual(mockResponse);
    });
  });

  describe('Error Classes', () => {
    it('should create ApiError with all properties', () => {
      const error = new ApiError('Test message', 400, 'Bad Request', 'testEndpoint');
      expect(error.name).toBe('ApiError');
      expect(error.message).toBe('Test message');
      expect(error.status).toBe(400);
      expect(error.statusText).toBe('Bad Request');
      expect(error.endpoint).toBe('testEndpoint');
    });

    it('should create ValidationError with validation errors', () => {
      const validationErrors = [{ path: 'username', message: 'Invalid' }];
      const error = new ValidationError('Validation failed', validationErrors);
      expect(error.name).toBe('ValidationError');
      expect(error.message).toBe('Validation failed');
      expect(error.validationErrors).toEqual(validationErrors);
    });

    it('should create NetworkError with original error', () => {
      const originalError = new Error('Network failure');
      const error = new NetworkError('Network error', originalError);
      expect(error.name).toBe('NetworkError');
      expect(error.message).toBe('Network error');
      expect(error.originalError).toBe(originalError);
    });
  });
});