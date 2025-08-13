'use client';

import { useEffect } from 'react';
import { toast } from 'sonner';

interface GlobalErrorHandlerProps {
  children: React.ReactNode;
}

export function GlobalErrorHandler({ children }: GlobalErrorHandlerProps) {
  useEffect(() => {
    // Handle unhandled promise rejections
    const handleUnhandledRejection = (event: PromiseRejectionEvent) => {
      console.error('Unhandled promise rejection:', event.reason);
      
      // Show user-friendly error message
      toast.error('An unexpected error occurred. Please try again.');
      
      // Log to external service in production
      if (process.env.NODE_ENV === 'production') {
        // TODO: Add error reporting service integration
        console.error('Production unhandled rejection:', event.reason);
      }
      
      // Prevent the default browser behavior
      event.preventDefault();
    };

    // Handle uncaught errors
    const handleError = (event: ErrorEvent) => {
      console.error('Uncaught error:', event.error);
      
      // Show user-friendly error message
      toast.error('An unexpected error occurred. Please try again.');
      
      // Log to external service in production
      if (process.env.NODE_ENV === 'production') {
        // TODO: Add error reporting service integration
        console.error('Production uncaught error:', event.error);
      }
    };

    // Add event listeners
    window.addEventListener('unhandledrejection', handleUnhandledRejection);
    window.addEventListener('error', handleError);

    // Cleanup
    return () => {
      window.removeEventListener('unhandledrejection', handleUnhandledRejection);
      window.removeEventListener('error', handleError);
    };
  }, []);

  return <>{children}</>;
}