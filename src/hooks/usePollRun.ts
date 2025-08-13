import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useRef, useCallback } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { getStatus, getResult } from '@/lib/api';
import { updateRun } from '@/lib/firestore';
import { RunDocument, UserDocument } from '@/types';

interface UsePollRunOptions {
  runId: string;
  userSettings?: Pick<UserDocument, 'apiBaseUrl'>;
  onComplete?: (runId: string, status: 'success' | 'error') => void;
  onError?: (error: Error) => void;
}

/**
 * Hook for polling run status with smart polling and tab visibility detection
 * Automatically stops polling when run completes or tab is hidden for >2 minutes
 */
export function usePollRun({ runId, userSettings, onComplete, onError }: UsePollRunOptions) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  
  // Track tab visibility and hidden time
  const hiddenTimeRef = useRef<number | null>(null);
  const isTabVisibleRef = useRef(true);
  
  // Track if run is complete to stop polling
  const isCompleteRef = useRef(false);

  // Handle tab visibility changes
  const handleVisibilityChange = useCallback(() => {
    const isVisible = !document.hidden;
    isTabVisibleRef.current = isVisible;
    
    if (isVisible) {
      // Tab became visible, clear hidden time
      hiddenTimeRef.current = null;
    } else {
      // Tab became hidden, record the time
      hiddenTimeRef.current = Date.now();
    }
  }, []);

  // Set up visibility change listener
  useEffect(() => {
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [handleVisibilityChange]);

  // Determine if we should poll based on tab visibility and time hidden
  const shouldPoll = useCallback(() => {
    if (isCompleteRef.current) return false;
    
    if (isTabVisibleRef.current) return true;
    
    // If tab is hidden, check if it's been hidden for more than 2 minutes
    if (hiddenTimeRef.current) {
      const hiddenDuration = Date.now() - hiddenTimeRef.current;
      const twoMinutes = 2 * 60 * 1000;
      return hiddenDuration < twoMinutes;
    }
    
    return true;
  }, []);

  // Update Firestore document with new status
  const updateRunDocument = useCallback(async (
    status: 'queued' | 'running' | 'success' | 'error',
    progress: number,
    message?: string,
    payload?: RunDocument['payload']
  ) => {
    if (!user) return;

    const updateData: Partial<RunDocument> = {
      status,
      progress,
      message: message || '',
    };

    if (payload) {
      updateData.payload = payload;
    }

    try {
      await updateRun(runId, updateData);
      
      // Update the query cache
      queryClient.setQueryData(['run', runId], (oldData: RunDocument | undefined) => {
        if (!oldData) return oldData;
        return { ...oldData, ...updateData };
      });
    } catch (error) {
      console.error('Failed to update run document:', error);
    }
  }, [user, runId, queryClient]);

  // Fetch results when run completes successfully
  const fetchResults = useCallback(async () => {
    try {
      const results = await getResult(runId, userSettings);
      await updateRunDocument('success', 100, 'Completed', results);
      return results;
    } catch (error) {
      console.error('Failed to fetch results:', error);
      await updateRunDocument('error', 100, 'Failed to fetch results');
      throw error;
    }
  }, [runId, userSettings, updateRunDocument]);

  // Main polling query
  const pollQuery = useQuery({
    queryKey: ['pollRun', runId],
    queryFn: async () => {
      if (!shouldPoll()) {
        throw new Error('Polling paused due to tab visibility');
      }

      try {
        const statusResponse = await getStatus(runId, userSettings);
        
        // Update Firestore with new status
        await updateRunDocument(
          statusResponse.status,
          statusResponse.progress,
          statusResponse.message
        );

        // If run completed successfully, fetch results
        if (statusResponse.status === 'success') {
          isCompleteRef.current = true;
          const results = await fetchResults();
          onComplete?.(runId, 'success');
          return { ...statusResponse, results };
        }

        // If run failed, mark as complete and stop polling
        if (statusResponse.status === 'error') {
          isCompleteRef.current = true;
          onComplete?.(runId, 'error');
        }

        return statusResponse;
      } catch (error) {
        console.error('Polling error:', error);
        
        // Don't update Firestore for visibility-related pauses
        if (error instanceof Error && error.message.includes('tab visibility')) {
          throw error;
        }
        
        // For other errors, mark run as failed
        await updateRunDocument('error', 100, 'Polling failed');
        isCompleteRef.current = true;
        onError?.(error as Error);
        throw error;
      }
    },
    refetchInterval: (query) => {
      // Stop polling if run is complete or there's an error
      if (isCompleteRef.current || query?.state?.error) {
        return false;
      }
      
      // Stop polling if tab has been hidden for too long
      if (!shouldPoll()) {
        return false;
      }
      
      // Poll every 1.5 seconds
      return 1500;
    },
    refetchIntervalInBackground: false,
    retry: (failureCount, error) => {
      // Don't retry if run is complete
      if (isCompleteRef.current) return false;
      
      // Don't retry visibility-related errors
      if (error instanceof Error && error.message.includes('tab visibility')) {
        return false;
      }
      
      // Retry up to 3 times for other errors
      return failureCount < 3;
    },
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 10000),
    enabled: !!runId && !!user,
  });

  // Resume polling when tab becomes visible again
  useEffect(() => {
    if (isTabVisibleRef.current && !isCompleteRef.current) {
      queryClient.invalidateQueries({ queryKey: ['pollRun', runId] });
    }
  }, [queryClient, runId]);

  return {
    data: pollQuery.data,
    isLoading: pollQuery.isLoading,
    error: pollQuery.error,
    isPolling: pollQuery.isFetching && !isCompleteRef.current,
    isComplete: isCompleteRef.current,
    refetch: pollQuery.refetch,
  };
}