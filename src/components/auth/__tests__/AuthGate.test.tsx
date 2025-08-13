import React from 'react';
import { render, screen } from '@testing-library/react';
import { vi } from 'vitest';
import { AuthGate } from '../AuthGate';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';
import { it } from 'zod/locales';
import { it } from 'zod/locales';
import { it } from 'zod/locales';
import { beforeEach } from 'node:test';
import { describe } from 'node:test';

// Mock the auth context
vi.mock('@/contexts/AuthContext');
const mockUseAuth = vi.mocked(useAuth);

// Mock Next.js router
vi.mock('next/navigation', () => ({
  useRouter: vi.fn(),
}));
const mockUseRouter = vi.mocked(useRouter);

describe('AuthGate', () => {
  const mockPush = vi.fn();

  beforeEach(() => {
    mockUseRouter.mockReturnValue({
      push: mockPush,
    } as ReturnType<typeof useRouter>);
    vi.clearAllMocks();
  });

  it('shows loading state when authentication is loading', () => {
    mockUseAuth.mockReturnValue({
      user: null,
      loading: true,
    } as ReturnType<typeof useAuth>);

    render(
      <AuthGate>
        <div>Protected content</div>
      </AuthGate>
    );

    expect(screen.getByRole('status')).toBeInTheDocument();
    expect(screen.queryByText('Protected content')).not.toBeInTheDocument();
  });

  it('redirects to login when user is not authenticated', () => {
    mockUseAuth.mockReturnValue({
      user: null,
      loading: false,
    } as ReturnType<typeof useAuth>);

    render(
      <AuthGate>
        <div>Protected content</div>
      </AuthGate>
    );

    expect(mockPush).toHaveBeenCalledWith('/login');
    expect(screen.queryByText('Protected content')).not.toBeInTheDocument();
  });

  it('renders children when user is authenticated', () => {
    mockUseAuth.mockReturnValue({
      user: { uid: 'test-uid' },
      loading: false,
    } as ReturnType<typeof useAuth>);

    render(
      <AuthGate>
        <div>Protected content</div>
      </AuthGate>
    );

    expect(mockPush).not.toHaveBeenCalled();
    expect(screen.getByText('Protected content')).toBeInTheDocument();
  });
});