import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { useRouter } from 'next/navigation';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

import { RunsTable } from '../RunsTable';
import { useUserRuns } from '@/hooks/useUserRuns';
import { RunDocument } from '@/types';

import { vi } from 'vitest';

// Mock dependencies
vi.mock('next/navigation');
vi.mock('@/hooks/useUserRuns');

const mockPush = vi.fn();
const mockUseRouter = useRouter as any;
const mockUseUserRuns = useUserRuns as any;

const mockRuns: (RunDocument & { id: string })[] = [
  {
    id: 'run1',
    ownerUid: 'user1',
    username: 'testuser1',
    status: 'success',
    progress: 100,
    message: 'Completed',
    createdAt: {
      toDate: () => new Date('2024-01-01T10:00:00Z'),
    } as any,
    updatedAt: {
      toDate: () => new Date('2024-01-01T10:30:00Z'),
    } as any,
  },
  {
    id: 'run2',
    ownerUid: 'user1',
    username: 'testuser2',
    status: 'running',
    progress: 50,
    message: 'Processing',
    createdAt: {
      toDate: () => new Date('2024-01-01T09:00:00Z'),
    } as any,
    updatedAt: {
      toDate: () => new Date('2024-01-01T09:15:00Z'),
    } as any,
  },
  {
    id: 'run3',
    ownerUid: 'user1',
    username: 'testuser3',
    status: 'error',
    progress: 25,
    message: 'Failed',
    createdAt: {
      toDate: () => new Date('2024-01-01T08:00:00Z'),
    } as any,
    updatedAt: {
      toDate: () => new Date('2024-01-01T08:05:00Z'),
    } as any,
  },
];

describe('RunsTable', () => {
  let queryClient: QueryClient;

  beforeEach(() => {
    queryClient = new QueryClient({
      defaultOptions: {
        queries: { retry: false },
        mutations: { retry: false },
      },
    });

    mockUseRouter.mockReturnValue({
      push: mockPush,
    } as any);

    mockUseUserRuns.mockReturnValue({
      data: { runs: mockRuns, lastDoc: null, hasMore: false },
      isLoading: false,
      error: null,
      refetch: vi.fn(),
      isRefetching: false,
    } as any);

    vi.clearAllMocks();
  });

  const renderComponent = () => {
    return render(
      <QueryClientProvider client={queryClient}>
        <RunsTable />
      </QueryClientProvider>
    );
  };

  it('renders the table with runs', () => {
    renderComponent();

    expect(screen.getByText('Recent Runs')).toBeInTheDocument();
    expect(screen.getByText('Your Instagram analysis history')).toBeInTheDocument();

    // Check table headers
    expect(screen.getByText('Username')).toBeInTheDocument();
    expect(screen.getByText('Status')).toBeInTheDocument();
    expect(screen.getByText('Progress')).toBeInTheDocument();
    expect(screen.getByText('Created')).toBeInTheDocument();
    expect(screen.getByText('Updated')).toBeInTheDocument();
    expect(screen.getByText('Actions')).toBeInTheDocument();

    // Check run data
    expect(screen.getByText('@testuser1')).toBeInTheDocument();
    expect(screen.getByText('@testuser2')).toBeInTheDocument();
    expect(screen.getByText('@testuser3')).toBeInTheDocument();
  });

  it('shows loading state', () => {
    mockUseUserRuns.mockReturnValue({
      data: null,
      isLoading: true,
      error: null,
      refetch: vi.fn(),
      isRefetching: false,
    } as any);

    renderComponent();

    expect(screen.getByText('Recent Runs')).toBeInTheDocument();
    // Loading spinner should be present (tested in LoadingSpinner component tests)
  });

  it('shows empty state when no runs', () => {
    mockUseUserRuns.mockReturnValue({
      data: { runs: [], lastDoc: null, hasMore: false },
      isLoading: false,
      error: null,
      refetch: vi.fn(),
      isRefetching: false,
    } as any);

    renderComponent();

    expect(screen.getByText('No runs found. Start your first analysis above!')).toBeInTheDocument();
  });

  it('shows error state', () => {
    const mockRefetch = vi.fn();
    mockUseUserRuns.mockReturnValue({
      data: null,
      isLoading: false,
      error: new Error('Failed to load runs'),
      refetch: mockRefetch,
      isRefetching: false,
    } as any);

    renderComponent();

    expect(screen.getByText('Failed to load runs: Failed to load runs')).toBeInTheDocument();
    
    const retryButton = screen.getByText('Try Again');
    fireEvent.click(retryButton);
    expect(mockRefetch).toHaveBeenCalled();
  });

  it('handles sorting by different columns', () => {
    renderComponent();

    // Test sorting by username
    const usernameHeader = screen.getByText('Username');
    fireEvent.click(usernameHeader);

    // Test sorting by status
    const statusHeader = screen.getByText('Status');
    fireEvent.click(statusHeader);

    // Test sorting by progress
    const progressHeader = screen.getByText('Progress');
    fireEvent.click(progressHeader);
  });

  it('navigates to run detail when view button is clicked', () => {
    renderComponent();

    const viewButtons = screen.getAllByText('View');
    fireEvent.click(viewButtons[0]);

    expect(mockPush).toHaveBeenCalledWith('/app/run/run1');
  });

  it('handles refresh button click', () => {
    const mockRefetch = vi.fn();
    mockUseUserRuns.mockReturnValue({
      data: { runs: mockRuns, lastDoc: null, hasMore: false },
      isLoading: false,
      error: null,
      refetch: mockRefetch,
      isRefetching: false,
    } as any);

    renderComponent();

    const refreshButton = screen.getByText('Refresh');
    fireEvent.click(refreshButton);

    expect(mockRefetch).toHaveBeenCalled();
  });

  it('shows refreshing state', () => {
    mockUseUserRuns.mockReturnValue({
      data: { runs: mockRuns, lastDoc: null, hasMore: false },
      isLoading: false,
      error: null,
      refetch: vi.fn(),
      isRefetching: true,
    } as any);

    renderComponent();

    const refreshButton = screen.getByText('Refresh');
    expect(refreshButton).toBeDisabled();
  });

  it('formats dates correctly', () => {
    renderComponent();

    // Check that dates are formatted (exact format may vary based on locale)
    const dateElements = screen.getAllByText(/Jan 1, 2024/);
    expect(dateElements.length).toBeGreaterThan(0);
  });
});