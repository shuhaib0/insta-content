import React, { useEffect } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { QueryDocumentSnapshot, DocumentData } from 'firebase/firestore';
import { useAuth } from '@/contexts/AuthContext';
import { 
  getUserRuns, 
  getRun, 
  subscribeToRun, 
  subscribeToUserRuns,
  PaginatedRunsResult 
} from '@/lib/firestore';
import { RunDocument } from '@/types';

interface UseUserRunsOptions {
  pageSize?: number;
  lastDoc?: QueryDocumentSnapshot<DocumentData> | null;
  enabled?: boolean;
  realtime?: boolean;
}

// Use the interface from firestore helper
type UserRunsResult = PaginatedRunsResult;

/**
 * Hook for fetching user's run history with pagination support
 * Returns runs sorted by updatedAt in descending order
 */
export function useUserRuns(options: UseUserRunsOptions = {}) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const { pageSize = 20, lastDoc = null, enabled = true, realtime = false } = options;

  const queryResult = useQuery({
    queryKey: ['userRuns', user?.uid, pageSize, lastDoc?.id],
    queryFn: async (): Promise<UserRunsResult> => {
      if (!user) {
        throw new Error('User must be authenticated to fetch runs');
      }

      return await getUserRuns({
        ownerUid: user.uid,
        pageSize,
        lastDoc,
      });
    },
    enabled: enabled && !!user,
    staleTime: realtime ? 0 : 30 * 1000, // No stale time for real-time updates
    gcTime: 5 * 60 * 1000, // Keep in cache for 5 minutes
  });

  // Set up real-time listener if enabled
  React.useEffect(() => {
    if (!realtime || !user || !enabled) return;

    // Only set up listener for first page (no pagination in real-time)
    if (lastDoc) return;

    const unsubscribe = subscribeToUserRuns(
      user.uid,
      (runs) => {
        // Update the query cache with new data
        queryClient.setQueryData(
          ['userRuns', user.uid, pageSize, lastDoc ? 'realtime' : undefined],
          (oldData: UserRunsResult | undefined) => ({
            runs,
            lastDoc: null, // Real-time doesn't support pagination
            hasMore: oldData?.hasMore || false,
          })
        );
      },
      (error) => {
        console.error('Real-time listener error:', error);
      },
      pageSize
    );

    return () => unsubscribe();
  }, [realtime, user, enabled, pageSize, lastDoc, queryClient]);

  return queryResult;
}

/**
 * Hook for fetching a single run by ID
 * Includes real-time updates via Firestore listener
 */
export function useRun(runId: string, enabled = true) {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  // Set up real-time listener for the run document
  useEffect(() => {
    if (!enabled || !user || !runId) return;

    // Skip real-time listeners in test environment
    if (process.env.NODE_ENV === 'test') return;

    const unsubscribe = subscribeToRun(
      runId,
      (run) => {
        if (run && run.ownerUid === user.uid) {
          // Update the query cache with real-time data
          queryClient.setQueryData(['run', runId], run);
        }
      },
      (error) => {
        console.error('Real-time listener error:', error);
        // Set error in query cache
        queryClient.setQueryData(['run', runId], () => {
          throw error;
        });
      }
    );

    return () => {
      if (typeof unsubscribe === 'function') {
        unsubscribe();
      }
    };
  }, [enabled, user, runId, queryClient]);

  return useQuery({
    queryKey: ['run', runId],
    queryFn: async (): Promise<RunDocument & { id: string }> => {
      if (!user) {
        throw new Error('User must be authenticated to fetch run');
      }

      if (!runId) {
        throw new Error('Run ID is required');
      }

      const run = await getRun(runId);
      
      if (!run) {
        throw new Error('Run not found');
      }
      
      // Verify user owns this run
      if (run.ownerUid !== user.uid) {
        throw new Error('Access denied: You do not own this run');
      }

      return run;
    },
    enabled: enabled && !!user && !!runId,
    staleTime: 10 * 1000, // Consider data stale after 10 seconds for real-time feel
    gcTime: 2 * 60 * 1000, // Keep in cache for 2 minutes
  });
}

