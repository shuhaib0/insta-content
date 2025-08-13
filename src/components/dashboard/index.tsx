// Dynamic imports for code splitting
import dynamic from 'next/dynamic';
import { LoadingSpinner } from '@/components/ui';

// Dynamically import dashboard components with loading states
export const StartRunCard = dynamic(() => import('./StartRunCard'), {
  loading: () => <LoadingSpinner size="lg" />,
  ssr: false,
});

export const RunsTable = dynamic(() => import('./RunsTable'), {
  loading: () => <LoadingSpinner size="lg" />,
  ssr: false,
});