'use client';

import { useState, useMemo, memo } from 'react';
import { useRouter } from 'next/navigation';
import { format } from 'date-fns';
import { ChevronUp, ChevronDown, Eye, RefreshCw } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { StatusBadge, ProgressBar, LoadingSpinner } from '@/components/ui';
import { useUserRuns } from '@/hooks/useUserRuns';


type SortField = 'username' | 'status' | 'progress' | 'createdAt' | 'updatedAt';
type SortDirection = 'asc' | 'desc';

interface SortConfig {
  field: SortField;
  direction: SortDirection;
}

const RunsTable = memo(function RunsTable() {
  const router = useRouter();
  const [sortConfig, setSortConfig] = useState<SortConfig>({
    field: 'updatedAt',
    direction: 'desc',
  });

  const { data, isLoading, error, refetch, isRefetching } = useUserRuns({
    pageSize: 50, // Show more runs on dashboard
    realtime: true, // Enable real-time updates
  });

  const sortedRuns = useMemo(() => {
    if (!data?.runs) return [];

    const runs = [...data.runs];
    
    return runs.sort((a, b) => {
      const { field, direction } = sortConfig;
      let aValue: unknown = a[field];
      let bValue: unknown = b[field];

      // Handle Timestamp objects for date fields
      if (field === 'createdAt' || field === 'updatedAt') {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        aValue = (aValue as any)?.toDate?.() || new Date(aValue as any);
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        bValue = (bValue as any)?.toDate?.() || new Date(bValue as any);
      }

      // Handle string comparison
      if (typeof aValue === 'string' && typeof bValue === 'string') {
        aValue = aValue.toLowerCase();
        bValue = bValue.toLowerCase();
      }

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      if ((aValue as any) < (bValue as any)) {
        return direction === 'asc' ? -1 : 1;
      }
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      if ((aValue as any) > (bValue as any)) {
        return direction === 'asc' ? 1 : -1;
      }
      return 0;
    });
  }, [data?.runs, sortConfig]);

  const handleSort = (field: SortField) => {
    setSortConfig(prev => ({
      field,
      direction: prev.field === field && prev.direction === 'asc' ? 'desc' : 'asc',
    }));
  };

  const handleViewRun = (runId: string) => {
    router.push(`/app/run/${runId}`);
  };

  const formatDate = (timestamp: unknown) => {
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const date = (timestamp as any)?.toDate?.() || new Date(timestamp as any);
      return format(date, 'MMM d, yyyy HH:mm');
    } catch {
      return 'Invalid date';
    }
  };

  const SortButton = ({ field, children }: { field: SortField; children: React.ReactNode }) => {
    const isActive = sortConfig.field === field;
    const direction = isActive ? sortConfig.direction : null;

    return (
      <Button
        variant="ghost"
        size="sm"
        className="h-auto p-0 font-semibold hover:bg-transparent"
        onClick={() => handleSort(field)}
      >
        <span className="flex items-center gap-1">
          {children}
          {isActive ? (
            direction === 'asc' ? (
              <ChevronUp className="h-4 w-4" />
            ) : (
              <ChevronDown className="h-4 w-4" />
            )
          ) : (
            <div className="h-4 w-4" />
          )}
        </span>
      </Button>
    );
  };

  if (error) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Recent Runs</CardTitle>
          <CardDescription>Your Instagram analysis history</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <p className="text-red-600 mb-4">Failed to load runs: {error.message}</p>
            <Button onClick={() => refetch()} variant="outline">
              <RefreshCw className="h-4 w-4 mr-2" />
              Try Again
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>Recent Runs</CardTitle>
          <CardDescription>Your Instagram analysis history</CardDescription>
        </div>
        <Button
          onClick={() => refetch()}
          variant="outline"
          size="sm"
          disabled={isRefetching}
        >
          <RefreshCw className={`h-4 w-4 mr-2 ${isRefetching ? 'animate-spin' : ''}`} />
          Refresh
        </Button>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="flex justify-center py-8">
            <LoadingSpinner />
          </div>
        ) : !sortedRuns.length ? (
          <div className="text-center py-8 text-muted-foreground">
            <p>No runs found. Start your first analysis above!</p>
          </div>
        ) : (
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>
                    <SortButton field="username">Username</SortButton>
                  </TableHead>
                  <TableHead>
                    <SortButton field="status">Status</SortButton>
                  </TableHead>
                  <TableHead>
                    <SortButton field="progress">Progress</SortButton>
                  </TableHead>
                  <TableHead>
                    <SortButton field="createdAt">Created</SortButton>
                  </TableHead>
                  <TableHead>
                    <SortButton field="updatedAt">Updated</SortButton>
                  </TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {sortedRuns.map((run) => (
                  <TableRow key={run.id} className="cursor-pointer hover:bg-muted/50">
                    <TableCell className="font-medium">
                      @{run.username}
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={run.status} />
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <ProgressBar 
                          value={run.progress} 
                          className="flex-1 max-w-[100px]" 
                        />
                        <span className="text-sm text-muted-foreground min-w-[3ch]">
                          {run.progress}%
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {formatDate(run.createdAt)}
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {formatDate(run.updatedAt)}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        onClick={() => handleViewRun(run.id)}
                        variant="ghost"
                        size="sm"
                      >
                        <Eye className="h-4 w-4 mr-2" />
                        View
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>
    </Card>
  );
});

export default RunsTable;