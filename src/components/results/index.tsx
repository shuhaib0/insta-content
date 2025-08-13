// Dynamic imports for code splitting
import dynamic from 'next/dynamic';
import { LoadingSpinner } from '@/components/ui';

// Dynamically import results components with loading states
export const ReelsTable = dynamic(() => import('./ReelsTable'), {
  loading: () => <LoadingSpinner size="lg" />,
  ssr: false,
});

export const SuggestionsCard = dynamic(() => import('./SuggestionsCard'), {
  loading: () => <LoadingSpinner size="lg" />,
  ssr: false,
});

export const ScriptCard = dynamic(() => import('./ScriptCard'), {
  loading: () => <LoadingSpinner size="lg" />,
  ssr: false,
});