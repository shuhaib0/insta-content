import { QueryClient } from '@tanstack/react-query';
import { parseError, ErrorType } from './errors';
// import { toast } from 'sonner'; // TODO: Add toast notifications for query errors

// Create a new QueryClient instance with optimized configuration and error handling
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Cache data for 5 minutes before considering it stale
      staleTime: 5 * 60 * 1000, // 5 minutes
      // Keep data in cache for 10 minutes after component unmounts
      gcTime: 10 * 60 * 1000, // 10 minutes (formerly cacheTime)
      // Smart retry logic based on error type
      retry: (failureCount, error) => {
        const appError = parseError(error);
        
        // Don't retry auth, validation, or permission errors
        if (
          appError.type === ErrorType.AUTHENTICATION ||
          appError.type === ErrorType.VALIDATION ||
          appError.type === ErrorType.PERMISSION
        ) {
          return false;
        }
        
        // Retry network and server errors up to 3 times
        return failureCount < 3;
      },
      // Exponential backoff with max delay of 30 seconds
      retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
      // Don't refetch on window focus for better UX
      refetchOnWindowFocus: false,
      // Refetch on reconnect for real-time data
      refetchOnReconnect: true,
      // Don't refetch on mount if data is fresh
      refetchOnMount: true,
    },
    mutations: {
      // Smart retry logic for mutations
      retry: (failureCount, error) => {
        const appError = parseError(error);
        
        // Don't retry auth, validation, or permission errors
        if (
          appError.type === ErrorType.AUTHENTICATION ||
          appError.type === ErrorType.VALIDATION ||
          appError.type === ErrorType.PERMISSION
        ) {
          return false;
        }
        
        // Retry network errors once
        return failureCount < 1 && appError.type === ErrorType.NETWORK;
      },
      // Shorter retry delay for mutations
      retryDelay: 1000,
    },
  },
});