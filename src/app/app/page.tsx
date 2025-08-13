'use client';

import Link from 'next/link';
import { StartRunCard, RunsTable } from '@/components/dashboard';
import { Button } from '@/components/ui/button';
import { Settings } from 'lucide-react';

export default function DashboardPage() {
  return (
    <div className="container mx-auto py-8 space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold mb-2">Dashboard</h1>
          <p className="text-muted-foreground">
            Analyze Instagram accounts and generate content rewriting suggestions
          </p>
        </div>
        <Link href="/app/settings">
          <Button variant="outline" size="sm">
            <Settings className="w-4 h-4 mr-2" />
            Settings
          </Button>
        </Link>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1">
          <StartRunCard />
        </div>
        <div className="lg:col-span-2">
          <RunsTable />
        </div>
      </div>
    </div>
  );
}