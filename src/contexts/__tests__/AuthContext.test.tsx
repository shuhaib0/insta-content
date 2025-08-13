import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import { vi } from 'vitest';
import { AuthProvider, useAuth } from '../AuthContext';
import { User } from 'firebase/auth';

// Test component that uses the auth context
function TestComponent() {
  const { user, loading, signInWithEmail, signInWithGoogle, logout } = useAuth();
  
  return (
    <div>
      <div data-testid="loading">{loading ? 'loading' : 'not-loading'}</div>
      <div data-testid="user">{user ? 'authenticated' : 'not-authenticated'}</div>
      <button onClick={() => signInWithEmail('test@example.com', 'password')}>
        Sign In Email
      </button>
      <button onClick={() => signInWithGoogle()}>Sign In Google</button>
      <button onClick={() => logout()}>Logout</button>
    </div>
  );
}

describe('AuthContext', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('provides authentication context to children', async () => {
    const { onAuthStateChanged } = await import('firebase/auth');
    vi.mocked(onAuthStateChanged).mockImplementation((auth, callback) => {
      // Simulate no user initially
      callback(null);
      return vi.fn(); // unsubscribe function
    });

    render(
      <AuthProvider>
        <TestComponent />
      </AuthProvider>
    );

    await waitFor(() => {
      expect(screen.getByTestId('loading')).toHaveTextContent('not-loading');
      expect(screen.getByTestId('user')).toHaveTextContent('not-authenticated');
    });
  });

  it('updates state when user signs in', async () => {
    const mockUser = {
      uid: 'test-uid',
      email: 'test@example.com',
      displayName: 'Test User',
    } as User;

    const { onAuthStateChanged } = await import('firebase/auth');
    const { getDoc } = await import('firebase/firestore');
    
    vi.mocked(onAuthStateChanged).mockImplementation((auth, callback) => {
      // Simulate user sign in
      setTimeout(() => callback(mockUser), 100);
      return vi.fn();
    });

    vi.mocked(getDoc).mockResolvedValue({
      exists: () => true,
      data: () => ({
        email: 'test@example.com',
        displayName: 'Test User',
        createdAt: { seconds: 1234567890 },
        lastLoginAt: { seconds: 1234567890 },
      }),
    } as ReturnType<typeof getDoc>);

    render(
      <AuthProvider>
        <TestComponent />
      </AuthProvider>
    );

    await waitFor(() => {
      expect(screen.getByTestId('user')).toHaveTextContent('authenticated');
    });
  });

  it('throws error when useAuth is used outside AuthProvider', () => {
    // Suppress console.error for this test
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    
    expect(() => {
      render(<TestComponent />);
    }).toThrow('useAuth must be used within an AuthProvider');

    consoleSpy.mockRestore();
  });
});