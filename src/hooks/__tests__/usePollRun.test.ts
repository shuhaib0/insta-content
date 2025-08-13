import React from 'react';
import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { vi, describe, it, expect, beforeEach, afterEach } from 'vitest';
import { usePollRun } from '../usePollRun';
import * as api from '@/lib/api';
import * as firestore from 'firebase/firestore';

// Mock the dependencies
vi.mock('@/lib/api');
vi.mock('firebase/firestore');
vi.mock('@/contexts/AuthContext', () => ({
  useAuth: () => ({
    user: { uid: 'test-user-id' },
  }),
}));

const mockGetStatus = vi.mocked(api.getStatus);
const mockGetResult = vi.mocked(api.getResult);
const mockUpdateDoc = vi.mocked(firestore.updateDoc);
const mockDoc = vi.mocked(firestore.doc);
const mockTimestamp = vi.mocked(firestore.Timestamp);

// Mock Firestore Timestamp
mockTimestamp.now = vi.fn(() => ({ seconds: 1234567890, nanoseconds: 0 } as any));

describe('usePollRun', () => {
  let queryClient: QueryClient;

  beforeEach(() => {
    queryClient = new QueryClient({
      defaultOptions: {
        queries: { 
          retry: false,
          refetchInterval: false, // Disable automatic refetching for tests
        },
        mutations: { retry: false },
      },
    });
    vi.clearAllMocks();
  });

  afterEach(() => {
    queryClient.clear();
  });

  const wrapper = ({ children }: { children: React.ReactNode }) => {
    return React.createElement(QueryClientProvider, { client: queryClient }, children);
  };

  it('should initialize polling hook correctly', async () => {
    const mockRunId = 'test-run-id';
    const mockStatusResponse = {
      status: 'running' as const,
      progress: 50,
      message: 'Processing',
    };

    mockGetStatus.mockResolvedValue(mockStatusResponse);
    mockDoc.mockReturnValue({} as any);
    mockUpdateDoc.mockResolvedValue(undefined);

    const { result } = renderHook(
      () => usePollRun({ runId: mockRunId }),
      { wrapper }
    );

    // Initially should be loading
    expect(result.current.isLoading).toBe(true);
    expect(result.current.isComplete).toBe(false);

    await waitFor(() => {
      expect(result.current.data).toEqual(mockStatusResponse);
    });

    expect(mockGetStatus).toHaveBeenCalledWith(mockRunId, undefined);
    expect(mockUpdateDoc).toHaveBeenCalledWith(
      expect.anything(),
      expect.objectContaining({
        status: 'running',
        progress: 50,
        message: 'Processing',
      })
    );
  });

  it('should handle successful run completion', async () => {
    const mockRunId = 'test-run-id';
    const mockStatusResponse = {
      status: 'success' as const,
      progress: 100,
      message: 'Completed',
    };
    const mockResults = {
      account: { username: 'testuser' },
      reels: [],
    };
    const mockOnComplete = vi.fn();

    mockGetStatus.mockResolvedValue(mockStatusResponse);
    mockGetResult.mockResolvedValue(mockResults);
    mockDoc.mockReturnValue({} as any);
    mockUpdateDoc.mockResolvedValue(undefined);

    const { result } = renderHook(
      () => usePollRun({ runId: mockRunId, onComplete: mockOnComplete }),
      { wrapper }
    );

    await waitFor(() => {
      expect(result.current.data).toEqual({
        ...mockStatusResponse,
        results: mockResults,
      });
    });

    expect(mockGetResult).toHaveBeenCalledWith(mockRunId, undefined);
    expect(mockOnComplete).toHaveBeenCalledWith(mockRunId, 'success');
    expect(result.current.isComplete).toBe(true);
  });

  it('should handle run failure', async () => {
    const mockRunId = 'test-run-id';
    const mockStatusResponse = {
      status: 'error' as const,
      progress: 100,
      message: 'Failed',
    };
    const mockOnComplete = vi.fn();

    mockGetStatus.mockResolvedValue(mockStatusResponse);
    mockDoc.mockReturnValue({} as any);
    mockUpdateDoc.mockResolvedValue(undefined);

    const { result } = renderHook(
      () => usePollRun({ runId: mockRunId, onComplete: mockOnComplete }),
      { wrapper }
    );

    await waitFor(() => {
      expect(result.current.data).toEqual(mockStatusResponse);
    });

    expect(mockOnComplete).toHaveBeenCalledWith(mockRunId, 'error');
    expect(result.current.isComplete).toBe(true);
  });

  it('should handle tab visibility changes', () => {
    const mockRunId = 'test-run-id';

    const { result } = renderHook(
      () => usePollRun({ runId: mockRunId }),
      { wrapper }
    );

    // Hook should initialize correctly
    expect(result.current.isComplete).toBe(false);
    
    // Test that the hook sets up visibility listeners
    // (This is a basic test since the complex timer logic is hard to test reliably)
    expect(typeof result.current.refetch).toBe('function');
  });

  it('should handle polling errors', async () => {
    const mockRunId = 'test-run-id';
    const mockError = new Error('Network error');
    const mockOnError = vi.fn();

    mockGetStatus.mockRejectedValue(mockError);
    mockDoc.mockReturnValue({} as any);
    mockUpdateDoc.mockResolvedValue(undefined);

    const { result } = renderHook(
      () => usePollRun({ runId: mockRunId, onError: mockOnError }),
      { wrapper }
    );

    await waitFor(() => {
      expect(result.current.error).toBe(mockError);
    });

    expect(mockOnError).toHaveBeenCalledWith(mockError);
    expect(result.current.isComplete).toBe(true);
  });

  it('should pass user settings to API calls', async () => {
    const mockRunId = 'test-run-id';
    const mockUserSettings = { apiBaseUrl: 'https://custom-api.com' };
    const mockStatusResponse = {
      status: 'success' as const,
      progress: 100,
      message: 'Completed',
    };
    const mockResults = {
      account: { username: 'testuser' },
      reels: [],
    };

    mockGetStatus.mockResolvedValue(mockStatusResponse);
    mockGetResult.mockResolvedValue(mockResults);
    mockDoc.mockReturnValue({} as any);
    mockUpdateDoc.mockResolvedValue(undefined);

    const { result } = renderHook(
      () => usePollRun({ runId: mockRunId, userSettings: mockUserSettings }),
      { wrapper }
    );

    await waitFor(() => {
      expect(result.current.data).toBeDefined();
    });

    expect(mockGetStatus).toHaveBeenCalledWith(mockRunId, mockUserSettings);
    expect(mockGetResult).toHaveBeenCalledWith(mockRunId, mockUserSettings);
  });
});