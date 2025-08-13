import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { vi, describe, it, expect, beforeEach } from 'vitest';
import SettingsPage from '../page';
import { useAuth } from '@/contexts/AuthContext';
import { Timestamp } from 'firebase/firestore';

// Mock the auth context
vi.mock('@/contexts/AuthContext');
const mockUseAuth = vi.mocked(useAuth);

// Mock Firebase Firestore
vi.mock('firebase/firestore', () => ({
  doc: vi.fn(),
  updateDoc: vi.fn(),
  Timestamp: {
    now: () => ({ toDate: () => new Date('2024-01-01') }),
  },
}));

// Mock the database
vi.mock('@/lib/firebase', () => ({
  db: {},
}));

describe('SettingsPage', () => {
  let queryClient: QueryClient;

  beforeEach(() => {
    queryClient = new QueryClient({
      defaultOptions: {
        queries: { retry: false },
        mutations: { retry: false },
      },
    });

    // Reset mocks
    vi.clearAllMocks();
  });

  const renderWithProviders = (component: React.ReactElement) => {
    return render(
      <QueryClientProvider client={queryClient}>
        {component}
      </QueryClientProvider>
    );
  };

  const mockUser = {
    uid: 'test-uid',
    email: 'test@example.com',
    displayName: 'Test User',
  };

  const mockUserDocument = {
    email: 'test@example.com',
    displayName: 'Test User',
    createdAt: Timestamp.now(),
    lastLoginAt: Timestamp.now(),
    apiBaseUrl: 'https://custom-api.com',
  };

  it('renders loading state when user is not loaded', () => {
    mockUseAuth.mockReturnValue({
      user: null,
      userDocument: null,
      loading: true,
      signInWithEmail: vi.fn(),
      signUpWithEmail: vi.fn(),
      signInWithGoogle: vi.fn(),
      logout: vi.fn(),
      updateUserDocument: vi.fn(),
    });

    renderWithProviders(<SettingsPage />);
    
    expect(screen.getByText('Loading...')).toBeInTheDocument();
  });

  it('renders profile information correctly', () => {
    mockUseAuth.mockReturnValue({
      user: mockUser as any,
      userDocument: mockUserDocument as any,
      loading: false,
      signInWithEmail: vi.fn(),
      signUpWithEmail: vi.fn(),
      signInWithGoogle: vi.fn(),
      logout: vi.fn(),
      updateUserDocument: vi.fn(),
    });

    renderWithProviders(<SettingsPage />);
    
    expect(screen.getByText('Profile Information')).toBeInTheDocument();
    expect(screen.getByText('test@example.com')).toBeInTheDocument();
    expect(screen.getByText('Test User')).toBeInTheDocument();
    expect(screen.getAllByText('1/1/2024')).toHaveLength(2); // Created date and last login
  });

  it('renders API configuration form with current value', () => {
    mockUseAuth.mockReturnValue({
      user: mockUser as any,
      userDocument: mockUserDocument as any,
      loading: false,
      signInWithEmail: vi.fn(),
      signUpWithEmail: vi.fn(),
      signInWithGoogle: vi.fn(),
      logout: vi.fn(),
      updateUserDocument: vi.fn(),
    });

    renderWithProviders(<SettingsPage />);
    
    expect(screen.getByText('API Configuration')).toBeInTheDocument();
    expect(screen.getByDisplayValue('https://custom-api.com')).toBeInTheDocument();
  });

  it('handles form submission successfully', async () => {
    const mockUpdateUserDocument = vi.fn().mockResolvedValue(undefined);
    
    mockUseAuth.mockReturnValue({
      user: mockUser as any,
      userDocument: mockUserDocument as any,
      loading: false,
      signInWithEmail: vi.fn(),
      signUpWithEmail: vi.fn(),
      signInWithGoogle: vi.fn(),
      logout: vi.fn(),
      updateUserDocument: mockUpdateUserDocument,
    });

    renderWithProviders(<SettingsPage />);
    
    const input = screen.getByDisplayValue('https://custom-api.com');
    const submitButton = screen.getByText('Update Settings');
    
    // Change the input value
    fireEvent.change(input, { target: { value: 'https://new-api.com' } });
    fireEvent.click(submitButton);
    
    await waitFor(() => {
      expect(mockUpdateUserDocument).toHaveBeenCalledWith({
        apiBaseUrl: 'https://new-api.com',
      });
    });
    
    expect(screen.getByText('Settings updated successfully!')).toBeInTheDocument();
  });

  it('handles empty API URL by removing the field', async () => {
    const mockUpdateUserDocument = vi.fn().mockResolvedValue(undefined);
    
    mockUseAuth.mockReturnValue({
      user: mockUser as any,
      userDocument: mockUserDocument as any,
      loading: false,
      signInWithEmail: vi.fn(),
      signUpWithEmail: vi.fn(),
      signInWithGoogle: vi.fn(),
      logout: vi.fn(),
      updateUserDocument: mockUpdateUserDocument,
    });

    renderWithProviders(<SettingsPage />);
    
    const input = screen.getByDisplayValue('https://custom-api.com');
    const submitButton = screen.getByText('Update Settings');
    
    // Clear the input value
    fireEvent.change(input, { target: { value: '' } });
    fireEvent.click(submitButton);
    
    await waitFor(() => {
      expect(mockUpdateUserDocument).toHaveBeenCalledWith({
        apiBaseUrl: undefined,
      });
    });
  });

  it('handles form submission error', async () => {
    const mockUpdateUserDocument = vi.fn().mockRejectedValue(new Error('Update failed'));
    
    mockUseAuth.mockReturnValue({
      user: mockUser as any,
      userDocument: mockUserDocument as any,
      loading: false,
      signInWithEmail: vi.fn(),
      signUpWithEmail: vi.fn(),
      signInWithGoogle: vi.fn(),
      logout: vi.fn(),
      updateUserDocument: mockUpdateUserDocument,
    });

    renderWithProviders(<SettingsPage />);
    
    const submitButton = screen.getByText('Update Settings');
    fireEvent.click(submitButton);
    
    await waitFor(() => {
      expect(screen.getByText('Failed to update settings. Please try again.')).toBeInTheDocument();
    });
  });

  it('validates API URL format', async () => {
    mockUseAuth.mockReturnValue({
      user: mockUser as any,
      userDocument: mockUserDocument as any,
      loading: false,
      signInWithEmail: vi.fn(),
      signUpWithEmail: vi.fn(),
      signInWithGoogle: vi.fn(),
      logout: vi.fn(),
      updateUserDocument: vi.fn(),
    });

    renderWithProviders(<SettingsPage />);
    
    const input = screen.getByDisplayValue('https://custom-api.com');
    const submitButton = screen.getByText('Update Settings');
    
    // Enter invalid URL
    fireEvent.change(input, { target: { value: 'invalid-url' } });
    fireEvent.click(submitButton);
    
    await waitFor(() => {
      expect(screen.getByText('Please enter a valid URL')).toBeInTheDocument();
    });
  });

  it('shows display name as "Not set" when null', () => {
    const userDocumentWithoutDisplayName = {
      ...mockUserDocument,
      displayName: null,
    };

    mockUseAuth.mockReturnValue({
      user: mockUser as any,
      userDocument: userDocumentWithoutDisplayName as any,
      loading: false,
      signInWithEmail: vi.fn(),
      signUpWithEmail: vi.fn(),
      signInWithGoogle: vi.fn(),
      logout: vi.fn(),
      updateUserDocument: vi.fn(),
    });

    renderWithProviders(<SettingsPage />);
    
    expect(screen.getByText('Not set')).toBeInTheDocument();
  });

  it('disables form during submission', async () => {
    const mockUpdateUserDocument = vi.fn().mockImplementation(
      () => new Promise(resolve => setTimeout(resolve, 100))
    );
    
    mockUseAuth.mockReturnValue({
      user: mockUser as any,
      userDocument: mockUserDocument as any,
      loading: false,
      signInWithEmail: vi.fn(),
      signUpWithEmail: vi.fn(),
      signInWithGoogle: vi.fn(),
      logout: vi.fn(),
      updateUserDocument: mockUpdateUserDocument,
    });

    renderWithProviders(<SettingsPage />);
    
    const input = screen.getByDisplayValue('https://custom-api.com');
    const submitButton = screen.getByText('Update Settings');
    
    fireEvent.click(submitButton);
    
    // Wait for the async state update
    await waitFor(() => {
      expect(input).toBeDisabled();
      expect(submitButton).toBeDisabled();
      expect(screen.getByText('Updating...')).toBeInTheDocument();
    });
  });
});