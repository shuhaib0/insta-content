import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Timestamp } from 'firebase/firestore';
import { useAuth } from '@/contexts/AuthContext';
import { startRun } from '@/lib/api';
import { createRun } from '@/lib/firestore';
import { RunDocument, UserDocument } from '@/types';
import { getUserMessage, createAuthError } from '@/lib/errors';
import { toast } from 'sonner';

interface UseStartRunOptions {
  onSuccess?: (data: { runId: string }) => void;
  onError?: (error: Error) => void;
}

interface StartRunVariables {
  username: string;
  userSettings?: Pick<UserDocument, 'apiBaseUrl'>;
}

/**
 * Hook for starting new Instagram analysis runs
 * Handles both API call to n8n and Firestore document creation
 */
export function useStartRun(options?: UseStartRunOptions) {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ username, userSettings }: StartRunVariables) => {
      if (!user) {
        throw createAuthError('User must be authenticated to start a run', 'expired');
      }

      try {
        // Call n8n API to start the run
        const response = await startRun(username, userSettings);
        
        // Create run document in Firestore
        const runDocument: RunDocument = {
          ownerUid: user.uid,
          username,
          status: 'queued',
          progress: 5,
          message: 'Queued',
          createdAt: Timestamp.now(),
          updatedAt: Timestamp.now(),
        };

        // Save to Firestore using helper function
        await createRun(response.runId, runDocument);

        return { runId: response.runId };
      } catch (error) {
        // Show user-friendly error message
        toast.error(getUserMessage(error));
        throw error;
      }
    },
    onSuccess: (data) => {
      // Invalidate user runs query to refresh the list
      queryClient.invalidateQueries({ queryKey: ['userRuns'] });
      
      // Call custom success handler if provided
      options?.onSuccess?.(data);
    },
    onError: (error) => {
      console.error('Failed to start run:', error);
      
      // Show user-friendly error message if not already shown
      if (!error.message.includes('toast')) {
        toast.error(getUserMessage(error));
      }
      
      // Call custom error handler if provided
      options?.onError?.(error);
    },
  });
}