import React from 'react';
import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { vi, describe, it, expect, beforeEach, afterEach } from 'vitest';
import { useUserRuns, useRun } from '../useUserRuns';
import * as firestore from 'firebase/firestore';
import { RunDocument } from '@/types';

// Mock the dependencies
vi.mock('firebase/firestore');
vi.mock('@/contexts/AuthContext', () => ({
  useAuth: () => ({
    user: { uid: 'test-user-id' },
  }),
}));

const mockGetDocs = vi.mocked(firestore.getDocs);
const mockGetDoc = vi.mocked(firestore.getDoc);
const mockQuery = vi.mocked(firestore.query);
const mockCollection = vi.mocked(firestore.collection);
const mockWhere = vi.mocked(firestore.where);
const mockOrderBy = vi.mocked(firestore.orderBy);
const mockLimit = vi.mocked(firestore.limit);
const mockStartAfter = vi.mocked(firestore.startAfter);
const mockDoc = vi.mocked(firestore.doc);

describe('useUserRuns', () => {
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

  const createMockRunDoc = (id: string, data: Partial<RunDocument>) => ({
    id,
    data: () => ({
      ownerUid: 'test-user-id',
      username: 'testuser',
      status: 'success',
      progress: 100,
      message: 'Completed',
      createdAt: { seconds: 1234567890, nanoseconds: 0 },
      updatedAt: { seconds: 1234567890, nanoseconds: 0 },
      ...data,
    }),
  });

  it('should fetch user runs successfully', async () => {
    const mockRuns = [
      createMockRunDoc('run1', { username: 'user1' }),
      createMockRunDoc('run2', { username: 'user2' }),
    ];

    mockCollection.mockReturnValue({} as any);
    mockWhere.mockReturnValue({} as any);
    mockOrderBy.mockReturnValue({} as any);
    mockLimit.mockReturnValue({} as any);
    mockQuery.mockReturnValue({} as any);
    mockGetDocs.mockResolvedValue({
      docs: mockRuns,
    } as any);

    const { result } = renderHook(() => useUserRuns(), { wrapper });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(result.current.data?.runs).toHaveLength(2);
    expect(result.current.data?.runs[0].username).toBe('user1');
    expect(result.current.data?.runs[1].username).toBe('user2');
    expect(result.current.data?.hasMore).toBe(false);
  });

  it('should handle pagination correctly', async () => {
    const mockRuns = Array.from({ length: 21 }, (_, i) =>
      createMockRunDoc(`run${i}`, { username: `user${i}` })
    );

    mockCollection.mockReturnValue({} as any);
    mockWhere.mockReturnValue({} as any);
    mockOrderBy.mockReturnValue({} as any);
    mockLimit.mockReturnValue({} as any);
    mockQuery.mockReturnValue({} as any);
    mockGetDocs.mockResolvedValue({
      docs: mockRuns,
    } as any);

    const { result } = renderHook(() => useUserRuns({ pageSize: 20 }), { wrapper });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(result.current.data?.runs).toHaveLength(20);
    expect(result.current.data?.hasMore).toBe(true);
    expect(result.current.data?.lastDoc).toBeDefined();
  });

  it('should handle pagination with lastDoc', async () => {
    const mockLastDoc = { id: 'last-doc' } as any;
    const mockRuns = [
      createMockRunDoc('run3', { username: 'user3' }),
      createMockRunDoc('run4', { username: 'user4' }),
    ];

    mockCollection.mockReturnValue({} as any);
    mockWhere.mockReturnValue({} as any);
    mockOrderBy.mockReturnValue({} as any);
    mockLimit.mockReturnValue({} as any);
    mockStartAfter.mockReturnValue({} as any);
    mockQuery.mockReturnValue({} as any);
    mockGetDocs.mockResolvedValue({
      docs: mockRuns,
    } as any);

    const { result } = renderHook(
      () => useUserRuns({ lastDoc: mockLastDoc }),
      { wrapper }
    );

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(mockStartAfter).toHaveBeenCalledWith(mockLastDoc);
    expect(result.current.data?.runs).toHaveLength(2);
  });

  it('should handle empty results', async () => {
    mockCollection.mockReturnValue({} as any);
    mockWhere.mockReturnValue({} as any);
    mockOrderBy.mockReturnValue({} as any);
    mockLimit.mockReturnValue({} as any);
    mockQuery.mockReturnValue({} as any);
    mockGetDocs.mockResolvedValue({
      docs: [],
    } as any);

    const { result } = renderHook(() => useUserRuns(), { wrapper });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(result.current.data?.runs).toHaveLength(0);
    expect(result.current.data?.hasMore).toBe(false);
    expect(result.current.data?.lastDoc).toBeNull();
  });

  it('should handle Firestore errors', async () => {
    const mockError = new Error('Firestore error');

    mockCollection.mockReturnValue({} as any);
    mockWhere.mockReturnValue({} as any);
    mockOrderBy.mockReturnValue({} as any);
    mockLimit.mockReturnValue({} as any);
    mockQuery.mockReturnValue({} as any);
    mockGetDocs.mockRejectedValue(mockError);

    const { result } = renderHook(() => useUserRuns(), { wrapper });

    await waitFor(() => {
      expect(result.current.isError).toBe(true);
    });

    expect(result.current.error).toBeInstanceOf(Error);
    expect(result.current.error?.message).toBe('Firestore error');
  });

  it('should be disabled when enabled is false', async () => {
    const { result } = renderHook(() => useUserRuns({ enabled: false }), { wrapper });

    // Should not make any API calls
    expect(mockGetDocs).not.toHaveBeenCalled();
    expect(result.current.data).toBeUndefined();
  });
});

describe('useRun', () => {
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

  it('should fetch a single run successfully', async () => {
    const mockRunId = 'test-run-id';
    const mockRunData = {
      ownerUid: 'test-user-id',
      username: 'testuser',
      status: 'success',
      progress: 100,
      message: 'Completed',
      createdAt: { seconds: 1234567890, nanoseconds: 0 },
      updatedAt: { seconds: 1234567890, nanoseconds: 0 },
    };

    mockDoc.mockReturnValue({} as any);
    mockGetDoc.mockResolvedValue({
      exists: () => true,
      id: mockRunId,
      data: () => mockRunData,
    } as any);

    const { result } = renderHook(() => useRun(mockRunId), { wrapper });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(result.current.data).toEqual({
      id: mockRunId,
      ...mockRunData,
    });
  });

  it('should handle run not found', async () => {
    const mockRunId = 'nonexistent-run-id';

    mockDoc.mockReturnValue({} as any);
    mockGetDoc.mockResolvedValue({
      exists: () => false,
    } as any);

    const { result } = renderHook(() => useRun(mockRunId), { wrapper });

    await waitFor(() => {
      expect(result.current.isError).toBe(true);
    });

    expect(result.current.error?.message).toBe('Run not found');
  });

  it('should handle access denied for runs owned by other users', async () => {
    const mockRunId = 'other-user-run-id';
    const mockRunData = {
      ownerUid: 'other-user-id', // Different from test-user-id
      username: 'testuser',
      status: 'success',
      progress: 100,
      message: 'Completed',
      createdAt: { seconds: 1234567890, nanoseconds: 0 },
      updatedAt: { seconds: 1234567890, nanoseconds: 0 },
    };

    mockDoc.mockReturnValue({} as any);
    mockGetDoc.mockResolvedValue({
      exists: () => true,
      id: mockRunId,
      data: () => mockRunData,
    } as any);

    const { result } = renderHook(() => useRun(mockRunId), { wrapper });

    await waitFor(() => {
      expect(result.current.isError).toBe(true);
    });

    expect(result.current.error?.message).toBe('Access denied: You do not own this run');
  });

  it('should handle empty runId', async () => {
    const { result } = renderHook(() => useRun(''), { wrapper });

    // Query should be disabled when runId is empty
    expect(result.current.data).toBeUndefined();
    expect(result.current.isError).toBe(false);
    expect(result.current.isLoading).toBe(false);
    
    // Should not make any API calls
    expect(mockGetDoc).not.toHaveBeenCalled();
  });

  it('should be disabled when enabled is false', async () => {
    const { result } = renderHook(() => useRun('test-run-id', false), { wrapper });

    // Should not make any API calls
    expect(mockGetDoc).not.toHaveBeenCalled();
    expect(result.current.data).toBeUndefined();
  });
});