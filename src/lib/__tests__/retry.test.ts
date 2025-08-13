import { withRetry, withApiRetry, withFirestoreRetry } from '../retry';
import { createNetworkError, createServerError, createAuthError, ErrorType } from '../errors';
import { vi } from 'vitest';

describe('Retry utilities', () => {

  describe('withRetry', () => {
    it('succeeds on first attempt', async () => {
      const operation = vi.fn().mockResolvedValue('success');
      
      const result = await withRetry(operation);
      
      expect(result).toBe('success');
      expect(operation).toHaveBeenCalledTimes(1);
    });

    it('retries on retryable errors', async () => {
      const operation = vi.fn()
        .mockRejectedValueOnce(createNetworkError('Network failed'))
        .mockResolvedValue('success');
      
      const result = await withRetry(operation, { 
        maxAttempts: 2, 
        baseDelay: 0 // No delay for testing
      });
      
      expect(result).toBe('success');
      expect(operation).toHaveBeenCalledTimes(2);
    });

    it('does not retry on non-retryable errors', async () => {
      const operation = vi.fn().mockRejectedValue(createAuthError('Auth failed'));
      
      await expect(withRetry(operation)).rejects.toThrow('Auth failed');
      expect(operation).toHaveBeenCalledTimes(1);
    });

    it('respects maxAttempts', async () => {
      const operation = vi.fn().mockRejectedValue(createNetworkError('Network failed'));
      
      await expect(withRetry(operation, { 
        maxAttempts: 3, 
        baseDelay: 0 
      })).rejects.toThrow('Network failed');
      
      expect(operation).toHaveBeenCalledTimes(3);
    });

    it('calls onRetry callback', async () => {
      const operation = vi.fn().mockRejectedValue(createNetworkError('Network failed'));
      const onRetry = vi.fn();
      
      await expect(withRetry(operation, { 
        maxAttempts: 2, 
        baseDelay: 0,
        onRetry 
      })).rejects.toThrow('Network failed');
      
      expect(onRetry).toHaveBeenCalledWith(1, expect.any(Error));
      expect(operation).toHaveBeenCalledTimes(2);
    });


  });

  describe('withApiRetry', () => {
    it('retries on 5xx server errors', async () => {
      const operation = vi.fn()
        .mockRejectedValueOnce(createServerError('Server error', '500'))
        .mockResolvedValue('success');
      
      const result = await withApiRetry(operation, { baseDelay: 0 });
      
      expect(result).toBe('success');
      expect(operation).toHaveBeenCalledTimes(2);
    });

    it('does not retry on 4xx client errors', async () => {
      const operation = vi.fn().mockRejectedValue(createServerError('Client error', '400'));
      
      await expect(withApiRetry(operation)).rejects.toThrow('Client error');
      expect(operation).toHaveBeenCalledTimes(1);
    });

    it('retries on network errors', async () => {
      const operation = vi.fn()
        .mockRejectedValueOnce(createNetworkError('Network failed'))
        .mockResolvedValue('success');
      
      const result = await withApiRetry(operation, { baseDelay: 0 });
      
      expect(result).toBe('success');
      expect(operation).toHaveBeenCalledTimes(2);
    });
  });

  describe('withFirestoreRetry', () => {
    it('retries on network errors', async () => {
      const operation = vi.fn()
        .mockRejectedValueOnce(createNetworkError('Network failed'))
        .mockResolvedValue('success');
      
      const result = await withFirestoreRetry(operation, { baseDelay: 0 });
      
      expect(result).toBe('success');
      expect(operation).toHaveBeenCalledTimes(2);
    });

    it('does not retry on permission errors', async () => {
      const operation = vi.fn().mockRejectedValue(createAuthError('Permission denied'));
      
      await expect(withFirestoreRetry(operation)).rejects.toThrow('Permission denied');
      expect(operation).toHaveBeenCalledTimes(1);
    });

    it('has lower retry limits than API retry', async () => {
      const operation = vi.fn().mockRejectedValue(createNetworkError('Network failed'));
      
      await expect(withFirestoreRetry(operation, { baseDelay: 0 })).rejects.toThrow('Network failed');
      expect(operation).toHaveBeenCalledTimes(2); // maxAttempts: 2 for Firestore
    });
  });
});