'use client';

import { useParams, useRouter } from 'next/navigation';
import { useRun, usePollRun } from '@/hooks';
import { useAuth } from '@/contexts/AuthContext';
import { StatusBadge, ProgressBar, LoadingSpinner } from '@/components/ui';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ReelsTable, SuggestionsCard, ScriptCard } from '@/components/results';
import { ArrowLeft, RefreshCw } from 'lucide-react';

export default function RunDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { userDocument } = useAuth();
  const runId = params.runId as string;

  // Fetch the run document
  const { data: run, isLoading: isLoadingRun, error: runError } = useRun(runId);

  // Set up polling for non-complete runs
  const shouldPoll = run && !['success', 'error'].includes(run.status);
  
  const {
    isPolling,
    error: pollError,
    refetch: refetchPoll
  } = usePollRun({
    runId,
    userSettings: userDocument || undefined,
    onComplete: (runId, status) => {
      console.log(`Run ${runId} completed with status: ${status}`);
    },
    onError: (error) => {
      console.error('Polling error:', error);
    }
  });

  if (isLoadingRun) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-center min-h-[400px]">
          <LoadingSpinner size="lg" />
        </div>
      </div>
    );
  }

  if (runError || !run) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col items-center justify-center min-h-[400px] space-y-4">
          <h1 className="text-2xl font-bold text-destructive">Error Loading Run</h1>
          <p className="text-muted-foreground text-center max-w-md">
            {runError?.message || 'Run not found or you do not have permission to view it.'}
          </p>
          <Button onClick={() => router.push('/app')} variant="outline">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Dashboard
          </Button>
        </div>
      </div>
    );
  }

  const handleRefresh = () => {
    if (shouldPoll) {
      refetchPoll();
    }
  };

  return (
    <div className="container mx-auto px-4 py-8 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Button
            onClick={() => router.push('/app')}
            variant="ghost"
            size="sm"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Dashboard
          </Button>
          <div>
            <h1 className="text-2xl font-bold">Run Details</h1>
            <p className="text-muted-foreground">@{run.username}</p>
          </div>
        </div>
        
        {shouldPoll && (
          <Button
            onClick={handleRefresh}
            variant="outline"
            size="sm"
            disabled={isPolling}
          >
            <RefreshCw className={`w-4 h-4 mr-2 ${isPolling ? 'animate-spin' : ''}`} />
            {isPolling ? 'Refreshing...' : 'Refresh'}
          </Button>
        )}
      </div>

      {/* Status Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Status</span>
            <StatusBadge status={run.status} />
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <div className="flex justify-between text-sm mb-2">
              <span>Progress</span>
              <span>{run.progress}%</span>
            </div>
            <ProgressBar value={run.progress} />
          </div>
          
          {run.message && (
            <div>
              <p className="text-sm font-medium mb-1">Message</p>
              <p className="text-sm text-muted-foreground">{run.message}</p>
            </div>
          )}

          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="font-medium">Created</p>
              <p className="text-muted-foreground">
                {run.createdAt.toDate().toLocaleString()}
              </p>
            </div>
            <div>
              <p className="font-medium">Updated</p>
              <p className="text-muted-foreground">
                {run.updatedAt.toDate().toLocaleString()}
              </p>
            </div>
          </div>

          {isPolling && (
            <div className="flex items-center space-x-2 text-sm text-muted-foreground">
              <LoadingSpinner size="sm" />
              <span>Checking for updates...</span>
            </div>
          )}

          {pollError && (
            <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-md">
              <p className="text-sm text-destructive font-medium">Polling Error</p>
              <p className="text-sm text-destructive/80">{pollError.message}</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Results Section - Only show if run is successful and has payload */}
      {run.status === 'success' && run.payload && (
        <div className="space-y-6">
          <h2 className="text-xl font-semibold">Results</h2>
          
          {/* Account Info */}
          <Card>
            <CardHeader>
              <CardTitle>Account Information</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-lg font-medium">@{run.payload.account?.username || run.username}</p>
            </CardContent>
          </Card>

          {/* Reels Table */}
          <ReelsTable reels={run.payload.reels || []} />

          {/* Suggestions */}
          {run.payload.suggestions && (
            <SuggestionsCard suggestions={run.payload.suggestions} />
          )}

          {/* Script */}
          {run.payload.script && (
            <ScriptCard script={run.payload.script} />
          )}
        </div>
      )}

      {/* Error State */}
      {run.status === 'error' && (
        <Card>
          <CardHeader>
            <CardTitle className="text-destructive">Run Failed</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              This run encountered an error and could not be completed. 
              You can try starting a new run from the dashboard.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}