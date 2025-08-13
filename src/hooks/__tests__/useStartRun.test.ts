import React from 'react';
import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { vi, describe, it, expect, beforeEach, afterEach } from 'vitest';
import { useStartRun } from '../useStartRun';
import * as api from '@/lib/api';
import * as firestore from 'firebase/firestore';
import * as firestoreHelpers from '@/lib/firestore';

// Mock the dependencies
vi.mock('@/lib/api');
vi.mock('firebase/firestore');
vi.mock('@/lib/firestore');
vi.mock('@/contexts/AuthContext', () => ({
  useAuth: () => ({
    user: { uid: 'test-user-id' },
  }),
}));

const mockStartRun = vi.mocked(api.startRun);
const mockTimestamp = vi.mocked(firestore.Timestamp);
const mockCreateRun = vi.mocked(firestoreHelpers.createRun);

// Mock Firestore Timestamp
mockTimestamp.now = vi.fn(() => ({ seconds: 1234567890, nanoseconds: 0 } as any));

describe('useStartRun', () => {
  let queryClient: QueryClient;

  beforeEach(() => {
    queryClient = new QueryClient({
      defaultOptions: {
        queries: { retry: false },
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

  it('should start a run successfully', async () => {
    const mockRunId = 'test-run-id';
    const mockUsername = 'testuser';
    
    mockStartRun.mockResolvedValue({ runId: mockRunId });
    mockCreateRun.mockResolvedValue(undefined);

    const { result } = renderHook(() => useStartRun(), { wrapper });

    result.current.mutate({ username: mockUsername });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(mockStartRun).toHaveBeenCalledWith(mockUsername, undefined);
    expect(mockCreateRun).toHaveBeenCalledWith(
      mockRunId,
      expect.objectContaining({
        ownerUid: 'test-user-id',
        username: mockUsername,
        status: 'queued',
        progress: 5,
        message: 'Queued',
      })
    );
    expect(result.current.data).toEqual({ runId: mockRunId });
  });

  it('should handle API errors', async () => {
    const mockError = new Error('API Error');
    mockStartRun.mockRejectedValue(mockError);

    const { result } = renderHook(() => useStartRun(), { wrapper });

    result.current.mutate({ username: 'testuser' });

    await waitFor(() => {
      expect(result.current.isError).toBe(true);
    });

    expect(result.current.error).toBe(mockError);
    expect(mockCreateRun).not.toHaveBeenCalled();
  });

  it('should handle Firestore errors', async () => {
    const mockRunId = 'test-run-id';
    const mockFirestoreError = new Error('Firestore Error');
    
    mockStartRun.mockResolvedValue({ runId: mockRunId });
    mockCreateRun.mockRejectedValue(mockFirestoreError);

    const { result } = renderHook(() => useStartRun(), { wrapper });

    result.current.mutate({ username: 'testuser' });

    await waitFor(() => {
      expect(result.current.isError).toBe(true);
    });

    expect(result.current.error).toBeInstanceOf(Error);
    expect(result.current.error?.message).toBe('Firestore Error');
  });

  it('should call success callback on successful run', async () => {
    const mockRunId = 'test-run-id';
    const mockOnSuccess = vi.fn();
    
    mockStartRun.mockResolvedValue({ runId: mockRunId });
    mockCreateRun.mockResolvedValue(undefined);

    const { result } = renderHook(() => useStartRun({ onSuccess: mockOnSuccess }), { wrapper });

    result.current.mutate({ username: 'testuser' });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(mockOnSuccess).toHaveBeenCalledWith({ runId: mockRunId });
  });

  it('should call error callback on failure', async () => {
    const mockError = new Error('Test Error');
    const mockOnError = vi.fn();
    
    mockStartRun.mockRejectedValue(mockError);

    const { result } = renderHook(() => useStartRun({ onError: mockOnError }), { wrapper });

    result.current.mutate({ username: 'testuser' });

    await waitFor(() => {
      expect(result.current.isError).toBe(true);
    });

    expect(mockOnError).toHaveBeenCalledWith(mockError);
  });

  it('should pass user settings to API', async () => {
    const mockRunId = 'test-run-id';
    const mockUserSettings = { apiBaseUrl: 'https://custom-api.com' };
    
    mockStartRun.mockResolvedValue({ runId: mockRunId });
    mockCreateRun.mockResolvedValue(undefined);

    const { result } = renderHook(() => useStartRun(), { wrapper });

    result.current.mutate({ 
      username: 'testuser', 
      userSettings: mockUserSettings 
    });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(mockStartRun).toHaveBeenCalledWith('testuser', mockUserSettings);
  });
});