import { StartRunResponse, StatusResponse, ResultResponse } from '@/lib/schemas';

// Mock API for development/testing purposes
export class MockApiError extends Error {
  constructor(message: string, public status?: number) {
    super(message);
    this.name = 'MockApiError';
  }
}

// Simulate network delay
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// Generate a mock run ID
const generateRunId = () => `mock-run-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

// Mock data store for runs
const mockRuns = new Map<string, {
  status: 'queued' | 'running' | 'success' | 'error';
  progress: number;
  message: string;
  startTime: number;
  username: string;
  results?: ResultResponse;
}>();

/**
 * Mock implementation of startRun
 */
export async function mockStartRun(username: string): Promise<StartRunResponse> {
  await delay(500); // Simulate network delay
  
  // Simulate occasional failures
  if (Math.random() < 0.1) {
    throw new MockApiError('Mock API: Random failure for testing', 500);
  }
  
  const runId = generateRunId();
  
  // Store mock run data
  mockRuns.set(runId, {
    status: 'queued',
    progress: 5,
    message: 'Queued for processing',
    startTime: Date.now(),
    username,
  });
  
  // Simulate run progression
  setTimeout(() => {
    const run = mockRuns.get(runId);
    if (run) {
      run.status = 'running';
      run.progress = 25;
      run.message = 'Analyzing Instagram profile...';
      mockRuns.set(runId, run);
    }
  }, 2000);
  
  setTimeout(() => {
    const run = mockRuns.get(runId);
    if (run) {
      run.status = 'running';
      run.progress = 50;
      run.message = 'Fetching recent posts...';
      mockRuns.set(runId, run);
    }
  }, 4000);
  
  setTimeout(() => {
    const run = mockRuns.get(runId);
    if (run) {
      run.status = 'running';
      run.progress = 75;
      run.message = 'Generating suggestions...';
      mockRuns.set(runId, run);
    }
  }, 6000);
  
  setTimeout(() => {
    const run = mockRuns.get(runId);
    if (run) {
      run.status = 'success';
      run.progress = 100;
      run.message = 'Analysis complete';
      run.results = generateMockResults(username);
      mockRuns.set(runId, run);
    }
  }, 8000);
  
  return { runId };
}

/**
 * Mock implementation of getStatus
 */
export async function mockGetStatus(runId: string): Promise<StatusResponse> {
  await delay(200); // Simulate network delay
  
  const run = mockRuns.get(runId);
  if (!run) {
    throw new MockApiError('Run not found', 404);
  }
  
  return {
    status: run.status,
    progress: run.progress,
    message: run.message,
  };
}

/**
 * Mock implementation of getResult
 */
export async function mockGetResult(runId: string): Promise<ResultResponse> {
  await delay(300); // Simulate network delay
  
  const run = mockRuns.get(runId);
  if (!run) {
    throw new MockApiError('Run not found', 404);
  }
  
  if (run.status !== 'success') {
    throw new MockApiError('Run not completed yet', 400);
  }
  
  if (!run.results) {
    throw new MockApiError('Results not available', 500);
  }
  
  return run.results;
}

/**
 * Generate mock results for testing
 */
function generateMockResults(username: string): ResultResponse {
  return {
    account: {
      username: username,
    },
    reels: [
      {
        media_id: 'mock_media_1',
        reel_url: `https://instagram.com/p/mock1/`,
        video_url: 'https://example.com/video1.mp4',
        likes: Math.floor(Math.random() * 10000) + 100,
        comments: Math.floor(Math.random() * 500) + 10,
        caption: 'Original caption for the first reel...',
      },
      {
        media_id: 'mock_media_2',
        reel_url: `https://instagram.com/p/mock2/`,
        video_url: 'https://example.com/video2.mp4',
        likes: Math.floor(Math.random() * 10000) + 100,
        comments: Math.floor(Math.random() * 500) + 10,
        caption: 'Another engaging caption for testing...',
      },
      {
        media_id: 'mock_media_3',
        reel_url: `https://instagram.com/p/mock3/`,
        likes: Math.floor(Math.random() * 10000) + 100,
        comments: Math.floor(Math.random() * 500) + 10,
        caption: 'Third reel with interesting content...',
      },
    ],
    suggestions: {
      idea: 'Create content around trending topics in your niche with a personal twist.',
      improvements: [
        'Use more engaging hooks in the first 3 seconds',
        'Add trending audio to increase reach',
        'Include clear call-to-actions',
        'Post consistently during peak hours',
        'Use relevant hashtags strategically',
      ],
      fact_checks: [
        'Verify statistics mentioned in captions',
        'Ensure claims are backed by credible sources',
        'Double-check product information if promoting items',
      ],
    },
    script: {
      hooks: [
        'Did you know this simple trick can change everything?',
        'Stop scrolling - this will blow your mind!',
        'The secret nobody talks about...',
        'Here\'s what happened when I tried this...',
      ],
      script: 'Start with a compelling hook, introduce the main topic, provide valuable insights with examples, and end with a strong call-to-action encouraging engagement.',
      shots: [
        'Close-up of your face for the hook',
        'Wide shot showing the context',
        'Detail shots of key elements',
        'Back to close-up for the conclusion',
      ],
      on_screen_text: [
        'The #1 mistake everyone makes',
        'Here\'s the solution',
        'Try this instead',
        'Follow for more tips!',
      ],
      cta: 'Save this post and share it with someone who needs to see this! What\'s your experience with this? Let me know in the comments below 👇',
    },
  };
}

// Export a flag to enable/disable mock mode
export const MOCK_API_ENABLED = process.env.NODE_ENV === 'development' || process.env.NEXT_PUBLIC_USE_MOCK_API === 'true';