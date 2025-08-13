'use client';

import { useState } from 'react';
import { StatusBadge, ProgressBar, CopyButton, LoadingSpinner } from '@/components/ui';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

export default function DemoPage() {
  const [progress, setProgress] = useState(45);
  const [isLoading, setIsLoading] = useState(false);

  const handleLoadingDemo = () => {
    setIsLoading(true);
    setTimeout(() => setIsLoading(false), 3000);
  };

  return (
    <div className="container mx-auto p-6 space-y-8">
      <div className="text-center">
        <h1 className="text-3xl font-bold mb-2">UI Components Demo</h1>
        <p className="text-muted-foreground">
          Showcasing the core UI components with responsive design and dark mode support
        </p>
      </div>

      {/* Status Badges */}
      <Card>
        <CardHeader>
          <CardTitle>Status Badges</CardTitle>
          <CardDescription>Color-coded status indicators for run states</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-4">
            <StatusBadge status="queued" />
            <StatusBadge status="running" />
            <StatusBadge status="success" />
            <StatusBadge status="error" />
          </div>
        </CardContent>
      </Card>

      {/* Progress Bars */}
      <Card>
        <CardHeader>
          <CardTitle>Progress Bars</CardTitle>
          <CardDescription>Visual progress indicators with percentage display</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div>
            <h4 className="text-sm font-medium mb-2">Different Sizes</h4>
            <div className="space-y-4">
              <ProgressBar value={25} size="sm" />
              <ProgressBar value={progress} size="md" />
              <ProgressBar value={75} size="lg" />
            </div>
          </div>
          
          <div>
            <h4 className="text-sm font-medium mb-2">Interactive Progress</h4>
            <ProgressBar value={progress} />
            <div className="flex gap-2 mt-2">
              <Button 
                size="sm" 
                variant="outline" 
                onClick={() => setProgress(Math.max(0, progress - 10))}
              >
                -10%
              </Button>
              <Button 
                size="sm" 
                variant="outline" 
                onClick={() => setProgress(Math.min(100, progress + 10))}
              >
                +10%
              </Button>
            </div>
          </div>

          <div>
            <h4 className="text-sm font-medium mb-2">Without Percentage</h4>
            <ProgressBar value={60} showPercentage={false} />
          </div>
        </CardContent>
      </Card>

      {/* Copy Buttons */}
      <Card>
        <CardHeader>
          <CardTitle>Copy Buttons</CardTitle>
          <CardDescription>Clipboard functionality with visual feedback</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-3">
              <h4 className="text-sm font-medium">Different Variants</h4>
              <div className="flex flex-wrap gap-2">
                <CopyButton text="Default variant" variant="default" />
                <CopyButton text="Outline variant" variant="outline" />
                <CopyButton text="Secondary variant" variant="secondary" />
                <CopyButton text="Ghost variant" variant="ghost" />
              </div>
            </div>
            
            <div className="space-y-3">
              <h4 className="text-sm font-medium">Different Sizes</h4>
              <div className="flex flex-wrap gap-2 items-center">
                <CopyButton text="Small button" size="sm" />
                <CopyButton text="Default button" size="default" />
                <CopyButton text="Large button" size="lg" />
              </div>
            </div>
          </div>

          <div className="mt-6">
            <h4 className="text-sm font-medium mb-2">Copy JSON Data</h4>
            <CopyButton 
              text={JSON.stringify({ 
                username: "example_user", 
                status: "success", 
                results: ["item1", "item2", "item3"] 
              }, null, 2)}
              variant="outline"
            >
              Copy JSON
            </CopyButton>
          </div>
        </CardContent>
      </Card>

      {/* Loading Spinners */}
      <Card>
        <CardHeader>
          <CardTitle>Loading Spinners</CardTitle>
          <CardDescription>Loading states for async operations</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div>
            <h4 className="text-sm font-medium mb-4">Different Sizes</h4>
            <div className="flex flex-wrap gap-8 items-center">
              <LoadingSpinner size="sm" text="Small" />
              <LoadingSpinner size="md" text="Medium" />
              <LoadingSpinner size="lg" text="Large" />
              <LoadingSpinner size="xl" text="Extra Large" />
            </div>
          </div>

          <div>
            <h4 className="text-sm font-medium mb-4">Without Text</h4>
            <LoadingSpinner size="md" />
          </div>

          <div>
            <h4 className="text-sm font-medium mb-4">Full Screen Demo</h4>
            <Button onClick={handleLoadingDemo} disabled={isLoading}>
              {isLoading ? 'Loading...' : 'Show Full Screen Loader'}
            </Button>
            {isLoading && (
              <div className="fixed inset-0 flex items-center justify-center bg-background/80 backdrop-blur-sm z-50">
                <LoadingSpinner size="xl" text="Loading demo..." />
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Responsive Design Demo */}
      <Card>
        <CardHeader>
          <CardTitle>Responsive Design</CardTitle>
          <CardDescription>Components adapt to different screen sizes</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-4 border rounded-lg">
              <StatusBadge status="success" className="mb-2" />
              <ProgressBar value={80} size="sm" />
            </div>
            <div className="p-4 border rounded-lg">
              <StatusBadge status="running" className="mb-2" />
              <ProgressBar value={45} size="sm" />
            </div>
            <div className="p-4 border rounded-lg">
              <StatusBadge status="queued" className="mb-2" />
              <ProgressBar value={10} size="sm" />
            </div>
            <div className="p-4 border rounded-lg">
              <StatusBadge status="error" className="mb-2" />
              <ProgressBar value={0} size="sm" />
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="text-center text-sm text-muted-foreground">
        <p>Try switching between light and dark mode to see the components adapt!</p>
      </div>
    </div>
  );
}