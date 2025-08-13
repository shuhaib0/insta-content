import { render, screen } from '@testing-library/react';
import { useParams, useRouter } from 'next/navigation';
import { useRun, usePollRun } from '@/hooks';
import { useAuth } from '@/contexts/AuthContext';
import RunDetailPage from '../page';
import { vi } from 'vitest';

// Mock Timestamp for tests
const mockTimestamp = (date: Date) => ({
  toDate: () => date,
  seconds: Math.floor(date.getTime() / 1000),
  nanoseconds: 0,
});

// Mock the hooks and dependencies
vi.mock('next/navigation');
vi.mock('@/hooks');
vi.mock('@/contexts/AuthContext');

const mockUseParams = vi.mocked(useParams);
const mockUseRouter = vi.mocked(useRouter);
const mockUseRun = vi.mocked(useRun);
const mockUsePollRun = vi.mocked(usePollRun);
const mockUseAuth = vi.mocked(useAuth);

const mockPush = vi.fn();

describe('RunDetailPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    
    mockUseParams.mockReturnValue({ runId: 'test-run-id' });
    mockUseRouter.mockReturnValue({ push: mockPush } as any);
    mockUseAuth.mockReturnValue({
      user: { uid: 'test-user-id', email: 'test@example.com' },
      loading: false,
    } as any);
  });

  it('shows loading spinner while fetching run data', () => {
    mockUseRun.mockReturnValue({
      data: undefined,
      isLoading: true,
      error: null,
    } as any);

    mockUsePollRun.mockReturnValue({
      data: null,
      isPolling: false,
      error: null,
      refetch: vi.fn(),
    } as any);

    render(<RunDetailPage />);

    expect(screen.getByTestId('loading-spinner')).toBeInTheDocument();
  });

  it('shows error message when run is not found', () => {
    mockUseRun.mockReturnValue({
      data: null,
      isLoading: false,
      error: new Error('Run not found'),
    } as any);

    mockUsePollRun.mockReturnValue({
      data: null,
      isPolling: false,
      error: null,
      refetch: vi.fn(),
    } as any);

    render(<RunDetailPage />);

    expect(screen.getByText('Error Loading Run')).toBeInTheDocument();
    expect(screen.getByText('Run not found')).toBeInTheDocument();
  });

  it('displays run details for a queued run', () => {
    const mockRun = {
      id: 'test-run-id',
      ownerUid: 'test-user-id',
      username: 'testuser',
      status: 'queued' as const,
      progress: 5,
      message: 'Queued for processing',
      createdAt: mockTimestamp(new Date('2024-01-01T10:00:00Z')),
      updatedAt: mockTimestamp(new Date('2024-01-01T10:00:00Z')),
    };

    mockUseRun.mockReturnValue({
      data: mockRun,
      isLoading: false,
      error: null,
    } as any);

    mockUsePollRun.mockReturnValue({
      data: null,
      isPolling: true,
      error: null,
      refetch: vi.fn(),
    } as any);

    render(<RunDetailPage />);

    expect(screen.getByText('Run Details')).toBeInTheDocument();
    expect(screen.getByText('@testuser')).toBeInTheDocument();
    expect(screen.getByText('5%')).toBeInTheDocument();
    expect(screen.getByText('Queued for processing')).toBeInTheDocument();
    expect(screen.getByText('Checking for updates...')).toBeInTheDocument();
  });

  it('displays run results for a successful run', () => {
    const mockRun = {
      id: 'test-run-id',
      ownerUid: 'test-user-id',
      username: 'testuser',
      status: 'success' as const,
      progress: 100,
      message: 'Completed successfully',
      createdAt: mockTimestamp(new Date('2024-01-01T10:00:00Z')),
      updatedAt: mockTimestamp(new Date('2024-01-01T10:05:00Z')),
      payload: {
        account: { username: 'testuser' },
        reels: [
          {
            media_id: '123456789',
            reel_url: 'https://instagram.com/reel/123',
            likes: 1000,
            comments: 50,
            caption: 'Test reel caption',
          },
        ],
        suggestions: {
          idea: 'Create engaging content about travel',
          improvements: ['Add more visual elements', 'Include trending hashtags'],
          fact_checks: ['Verify location information'],
        },
        script: {
          hooks: ['Did you know...', 'Here\'s a secret...'],
          script: 'This is the main script content for the video.',
          shots: ['Wide shot of location', 'Close-up of subject'],
          on_screen_text: ['Location: Paris', 'Tip: Book early'],
          cta: 'Follow for more travel tips!',
        },
      },
    };

    mockUseRun.mockReturnValue({
      data: mockRun,
      isLoading: false,
      error: null,
    } as any);

    mockUsePollRun.mockReturnValue({
      data: null,
      isPolling: false,
      error: null,
      refetch: vi.fn(),
    } as any);

    render(<RunDetailPage />);

    expect(screen.getByText('Results')).toBeInTheDocument();
    expect(screen.getByText('Account Information')).toBeInTheDocument();
    expect(screen.getByText('Analyzed Reels (1)')).toBeInTheDocument();
    expect(screen.getByText('Content Suggestions')).toBeInTheDocument();
    expect(screen.getByText('Generated Script')).toBeInTheDocument();
    
    // Check reel data
    expect(screen.getByText('123456789')).toBeInTheDocument();
    expect(screen.getByText('1,000')).toBeInTheDocument();
    expect(screen.getByText('50')).toBeInTheDocument();
    
    // Check suggestions
    expect(screen.getByText('Create engaging content about travel')).toBeInTheDocument();
    expect(screen.getByText('Add more visual elements')).toBeInTheDocument();
    
    // Check script
    expect(screen.getByText('Did you know...')).toBeInTheDocument();
    expect(screen.getByText('This is the main script content for the video.')).toBeInTheDocument();
    expect(screen.getByText('Follow for more travel tips!')).toBeInTheDocument();
  });

  it('displays error state for failed runs', () => {
    const mockRun = {
      id: 'test-run-id',
      ownerUid: 'test-user-id',
      username: 'testuser',
      status: 'error' as const,
      progress: 100,
      message: 'Processing failed',
      createdAt: mockTimestamp(new Date('2024-01-01T10:00:00Z')),
      updatedAt: mockTimestamp(new Date('2024-01-01T10:05:00Z')),
    };

    mockUseRun.mockReturnValue({
      data: mockRun,
      isLoading: false,
      error: null,
    } as any);

    mockUsePollRun.mockReturnValue({
      data: null,
      isPolling: false,
      error: null,
      refetch: vi.fn(),
    } as any);

    render(<RunDetailPage />);

    expect(screen.getByText('Run Failed')).toBeInTheDocument();
    expect(screen.getByText(/This run encountered an error/)).toBeInTheDocument();
  });

  it('shows polling error when polling fails', () => {
    const mockRun = {
      id: 'test-run-id',
      ownerUid: 'test-user-id',
      username: 'testuser',
      status: 'running' as const,
      progress: 50,
      message: 'Processing...',
      createdAt: mockTimestamp(new Date('2024-01-01T10:00:00Z')),
      updatedAt: mockTimestamp(new Date('2024-01-01T10:02:00Z')),
    };

    mockUseRun.mockReturnValue({
      data: mockRun,
      isLoading: false,
      error: null,
    } as any);

    mockUsePollRun.mockReturnValue({
      data: null,
      isPolling: false,
      error: new Error('Network error'),
      refetch: vi.fn(),
    } as any);

    render(<RunDetailPage />);

    expect(screen.getByText('Polling Error')).toBeInTheDocument();
    expect(screen.getByText('Network error')).toBeInTheDocument();
  });

  it('navigates back to dashboard when back button is clicked', () => {
    const mockRun = {
      id: 'test-run-id',
      ownerUid: 'test-user-id',
      username: 'testuser',
      status: 'success' as const,
      progress: 100,
      message: 'Completed',
      createdAt: mockTimestamp(new Date('2024-01-01T10:00:00Z')),
      updatedAt: mockTimestamp(new Date('2024-01-01T10:05:00Z')),
    };

    mockUseRun.mockReturnValue({
      data: mockRun,
      isLoading: false,
      error: null,
    } as any);

    mockUsePollRun.mockReturnValue({
      data: null,
      isPolling: false,
      error: null,
      refetch: vi.fn(),
    } as any);

    render(<RunDetailPage />);

    const backButton = screen.getByText('Back to Dashboard');
    backButton.click();

    expect(mockPush).toHaveBeenCalledWith('/app');
  });
});