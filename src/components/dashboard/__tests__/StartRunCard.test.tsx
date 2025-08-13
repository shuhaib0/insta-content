import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { useRouter } from 'next/navigation';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { StartRunCard } from '../StartRunCard';
import { useAuth } from '@/contexts/AuthContext';
import { useStartRun } from '@/hooks/useStartRun';

import { vi } from 'vitest';

// Mock dependencies
vi.mock('next/navigation');
vi.mock('@/contexts/AuthContext');
vi.mock('@/hooks/useStartRun');

const mockPush = vi.fn();
const mockUseRouter = useRouter as any;
const mockUseAuth = useAuth as any;
const mockUseStartRun = useStartRun as any;

const mockUser = {
  uid: 'test-uid',
  email: 'test@example.com',
  displayName: 'Test User',
};

const mockMutate = vi.fn();
const mockStartRunMutation = {
  mutate: mockMutate,
  isPending: false,
  isError: false,
  error: null,
};

describe('StartRunCard', () => {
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

    mockUseAuth.mockReturnValue({
      user: mockUser,
      userDocument: null,
      loading: false,
    });

    mockUseStartRun.mockReturnValue(mockStartRunMutation);

    vi.clearAllMocks();
  });

  const renderComponent = () => {
    return render(
      <QueryClientProvider client={queryClient}>
        <StartRunCard />
      </QueryClientProvider>
    );
  };

  it('renders the form correctly', () => {
    renderComponent();

    expect(screen.getByText('Start New Analysis')).toBeInTheDocument();
    expect(screen.getByText('Enter an Instagram username to analyze their content and generate rewriting suggestions.')).toBeInTheDocument();
    expect(screen.getByLabelText('Instagram Username')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Start Analysis' })).toBeInTheDocument();
  });

  it('validates username input', async () => {
    renderComponent();

    const input = screen.getByLabelText('Instagram Username');
    const submitButton = screen.getByRole('button', { name: 'Start Analysis' });

    // Test empty input
    fireEvent.click(submitButton);
    await waitFor(() => {
      expect(screen.getByText('Username is required')).toBeInTheDocument();
    });

    // Test invalid username
    fireEvent.change(input, { target: { value: 'a' } });
    fireEvent.click(submitButton);
    await waitFor(() => {
      expect(screen.getByText('Username must be at least 2 characters')).toBeInTheDocument();
    });

    // Test invalid characters
    fireEvent.change(input, { target: { value: 'invalid-username!' } });
    fireEvent.click(submitButton);
    await waitFor(() => {
      expect(screen.getByText('Username can only contain letters, numbers, dots, and underscores')).toBeInTheDocument();
    });
  });

  it('strips @ symbol from username', async () => {
    renderComponent();

    const input = screen.getByLabelText('Instagram Username');
    const submitButton = screen.getByRole('button', { name: 'Start Analysis' });

    fireEvent.change(input, { target: { value: '@testuser' } });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(mockMutate).toHaveBeenCalledWith({
        username: 'testuser',
        userSettings: undefined,
      });
    });
  });

  it('submits valid username', async () => {
    renderComponent();

    const input = screen.getByLabelText('Instagram Username');
    const submitButton = screen.getByRole('button', { name: 'Start Analysis' });

    fireEvent.change(input, { target: { value: 'validusername' } });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(mockMutate).toHaveBeenCalledWith({
        username: 'validusername',
        userSettings: undefined,
      });
    });
  });

  it('includes user API base URL in settings if available', async () => {
    mockUseAuth.mockReturnValue({
      user: mockUser,
      userDocument: { 
        email: 'test@example.com',
        displayName: 'Test User',
        createdAt: { toDate: () => new Date() } as any,
        lastLoginAt: { toDate: () => new Date() } as any,
        apiBaseUrl: 'https://custom-api.com' 
      },
      loading: false,
    });

    renderComponent();

    const input = screen.getByLabelText('Instagram Username');
    const submitButton = screen.getByRole('button', { name: 'Start Analysis' });

    fireEvent.change(input, { target: { value: 'testuser' } });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(mockMutate).toHaveBeenCalledWith({
        username: 'testuser',
        userSettings: expect.objectContaining({ 
          apiBaseUrl: 'https://custom-api.com' 
        }),
      });
    });
  });

  it('shows loading state when mutation is pending', () => {
    mockUseStartRun.mockReturnValue({
      ...mockStartRunMutation,
      isPending: true,
    });

    renderComponent();

    expect(screen.getByText('Starting Analysis...')).toBeInTheDocument();
    expect(screen.getByRole('button')).toBeDisabled();
  });

  it('handles authentication error', async () => {
    mockUseAuth.mockReturnValue({
      user: null,
      loading: false,
    });

    renderComponent();

    const input = screen.getByLabelText('Instagram Username');
    const submitButton = screen.getByRole('button', { name: 'Start Analysis' });

    fireEvent.change(input, { target: { value: 'testuser' } });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText('You must be logged in to start a run')).toBeInTheDocument();
    });
  });
});