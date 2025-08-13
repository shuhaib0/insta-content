'use client';

import { useState, memo } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useQueryClient } from '@tanstack/react-query';
import { Timestamp } from 'firebase/firestore';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { ButtonSpinner } from '@/components/ui/LoadingSpinner';
import { useStartRun } from '@/hooks/useStartRun';
import { useAuth } from '@/contexts/AuthContext';
import { usernameSchema } from '@/lib/schemas';
import { RunDocument } from '@/types';
import { getUserMessage } from '@/lib/errors';

const formSchema = z.object({
  username: usernameSchema,
});

type FormData = z.infer<typeof formSchema>;

const StartRunCard = memo(function StartRunCard() {
  const router = useRouter();
  const { user, userDocument } = useAuth();
  const queryClient = useQueryClient();
  const [error, setError] = useState<string | null>(null);

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      username: '',
    },
  });

  const startRunMutation = useStartRun({
    onSuccess: (data) => {
      // Navigate to the run detail page
      router.push(`/app/run/${data.runId}`);
    },
    onError: (error) => {
      setError(getUserMessage(error));
    },
  });

  const onSubmit = async (data: FormData) => {
    setError(null);
    
    if (!user) {
      setError('You must be logged in to start a run');
      return;
    }
    
    // Create optimistic run ID (temporary)
    const optimisticRunId = `temp-${Date.now()}`;
    const now = Timestamp.now();
    
    // Create optimistic run data
    const optimisticRun: RunDocument & { id: string } = {
      id: optimisticRunId,
      ownerUid: user.uid,
      username: data.username,
      status: 'queued',
      progress: 5,
      message: 'Starting...',
      createdAt: now,
      updatedAt: now,
    };
    
    // Optimistically update the cache
    queryClient.setQueryData(
      ['userRuns', user.uid, 50, undefined],
      (oldData: { runs: (RunDocument & { id: string })[]; lastDoc: unknown; hasMore: boolean } | undefined) => {
        if (!oldData) return { runs: [optimisticRun], lastDoc: null, hasMore: false };
        return {
          ...oldData,
          runs: [optimisticRun, ...oldData.runs],
        };
      }
    );
    
    startRunMutation.mutate({
      username: data.username,
      userSettings: userDocument || undefined,
    });
  };

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Start New Analysis</CardTitle>
        <CardDescription>
          Enter an Instagram username to analyze their content and generate rewriting suggestions.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="username"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Instagram Username</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="username or @username"
                      {...field}
                      disabled={startRunMutation.isPending}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            {error && (
              <div className="text-sm text-red-600 bg-red-50 p-3 rounded-md">
                {error}
              </div>
            )}
            
            <Button 
              type="submit" 
              className="w-full" 
              disabled={startRunMutation.isPending}
            >
              {startRunMutation.isPending ? (
                <>
                  <ButtonSpinner />
                  Starting Analysis...
                </>
              ) : (
                'Start Analysis'
              )}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
});

export default StartRunCard;