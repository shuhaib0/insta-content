import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import * as firestore from 'firebase/firestore';
import { Timestamp } from 'firebase/firestore';
import {
  createOrUpdateUser,
  getUser,
  updateUser,
  createRun,
  getRun,
  updateRun,
  deleteRun,
  getUserRuns,
  subscribeToRun,
  subscribeToUserRuns,
  FirestoreOperationError,
} from '../firestore';
import { RunDocument, UserDocument } from '@/types';

// Mock Firebase Firestore
vi.mock('firebase/firestore');
vi.mock('../firebase', () => ({
  db: {},
}));

const mockDoc = vi.mocked(firestore.doc);
const mockSetDoc = vi.mocked(firestore.setDoc);
const mockGetDoc = vi.mocked(firestore.getDoc);
const mockUpdateDoc = vi.mocked(firestore.updateDoc);
const mockDeleteDoc = vi.mocked(firestore.deleteDoc);
const mockCollection = vi.mocked(firestore.collection);
const mockQuery = vi.mocked(firestore.query);
const mockWhere = vi.mocked(firestore.where);
const mockOrderBy = vi.mocked(firestore.orderBy);
const mockLimit = vi.mocked(firestore.limit);
const mockStartAfter = vi.mocked(firestore.startAfter);
const mockGetDocs = vi.mocked(firestore.getDocs);
const mockOnSnapshot = vi.mocked(firestore.onSnapshot);
const mockTimestamp = vi.mocked(firestore.Timestamp);

// Mock Firestore Timestamp
mockTimestamp.now = vi.fn(() => ({ seconds: 1234567890, nanoseconds: 0 } as any));

// Helper to create mock FirestoreError
const createMockFirestoreError = (code: string, message: string) => ({
  code,
  message,
  name: 'FirestoreError',
  toString: () => `FirestoreError: ${message}`,
});

describe('Firestore Helper Functions', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.resetAllMocks();
  });

  describe('User Operations', () => {
    const mockUserData: UserDocument = {
      email: 'test@example.com',
      displayName: 'Test User',
      createdAt: Timestamp.now(),
      lastLoginAt: Timestamp.now(),
    };

    describe('createOrUpdateUser', () => {
      it('should create or update user successfully', async () => {
        mockDoc.mockReturnValue({} as any);
        mockSetDoc.mockResolvedValue(undefined);

        await createOrUpdateUser('user123', mockUserData);

        expect(mockDoc).toHaveBeenCalledWith({}, 'users', 'user123');
        expect(mockSetDoc).toHaveBeenCalledWith({}, mockUserData, { merge: true });
      });

      it('should handle Firestore errors', async () => {
        const firestoreError = createMockFirestoreError('permission-denied', 'Access denied');
        mockDoc.mockReturnValue({} as any);
        mockSetDoc.mockRejectedValue(firestoreError);

        await expect(createOrUpdateUser('user123', mockUserData))
          .rejects.toThrow(FirestoreOperationError);
      });

      it('should validate user data before creating', async () => {
        const invalidUserData = {
          email: 'invalid-email',
          displayName: 'Test User',
          createdAt: Timestamp.now(),
          lastLoginAt: Timestamp.now(),
        } as UserDocument;

        await expect(createOrUpdateUser('user123', invalidUserData))
          .rejects.toThrow('Invalid user data');
      });
    });

    describe('getUser', () => {
      it('should get user successfully', async () => {
        const mockDocSnap = {
          exists: () => true,
          data: () => mockUserData,
        };

        mockDoc.mockReturnValue({} as any);
        mockGetDoc.mockResolvedValue(mockDocSnap as any);

        const result = await getUser('user123');

        expect(result).toEqual(mockUserData);
        expect(mockDoc).toHaveBeenCalledWith({}, 'users', 'user123');
      });

      it('should return null for non-existent user', async () => {
        const mockDocSnap = {
          exists: () => false,
        };

        mockDoc.mockReturnValue({} as any);
        mockGetDoc.mockResolvedValue(mockDocSnap as any);

        const result = await getUser('user123');

        expect(result).toBeNull();
      });

      it('should handle Firestore errors', async () => {
        const firestoreError = createMockFirestoreError('not-found', 'Document not found');
        mockDoc.mockReturnValue({} as any);
        mockGetDoc.mockRejectedValue(firestoreError);

        await expect(getUser('user123')).rejects.toThrow(FirestoreOperationError);
      });
    });

    describe('updateUser', () => {
      it('should update user successfully', async () => {
        const updates = { displayName: 'Updated Name' };
        mockDoc.mockReturnValue({} as any);
        mockUpdateDoc.mockResolvedValue(undefined);

        await updateUser('user123', updates);

        expect(mockDoc).toHaveBeenCalledWith({}, 'users', 'user123');
        expect(mockUpdateDoc).toHaveBeenCalledWith({}, {
          ...updates,
          lastLoginAt: expect.any(Object),
        });
      });

      it('should handle Firestore errors', async () => {
        const firestoreError = createMockFirestoreError('permission-denied', 'Access denied');
        mockDoc.mockReturnValue({} as any);
        mockUpdateDoc.mockRejectedValue(firestoreError);

        await expect(updateUser('user123', { displayName: 'Updated' }))
          .rejects.toThrow(FirestoreOperationError);
      });
    });
  });

  describe('Run Operations', () => {
    const mockRunData: RunDocument = {
      ownerUid: 'user123',
      username: 'testuser',
      status: 'queued',
      progress: 5,
      message: 'Queued',
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now(),
    };

    describe('createRun', () => {
      it('should create run successfully', async () => {
        mockDoc.mockReturnValue({} as any);
        mockSetDoc.mockResolvedValue(undefined);

        await createRun('run123', mockRunData);

        expect(mockDoc).toHaveBeenCalledWith({}, 'runs', 'run123');
        expect(mockSetDoc).toHaveBeenCalledWith({}, mockRunData);
      });

      it('should validate run data before creating', async () => {
        const invalidRunData = {
          ownerUid: 'user123',
          username: 'invalid@username!',
          status: 'queued',
          progress: 5,
          message: 'Queued',
          createdAt: Timestamp.now(),
          updatedAt: Timestamp.now(),
        } as RunDocument;

        await expect(createRun('run123', invalidRunData))
          .rejects.toThrow('Invalid run data');
      });

      it('should handle Firestore errors', async () => {
        const firestoreError = createMockFirestoreError('permission-denied', 'Access denied');
        mockDoc.mockReturnValue({} as any);
        mockSetDoc.mockRejectedValue(firestoreError);

        await expect(createRun('run123', mockRunData))
          .rejects.toThrow(FirestoreOperationError);
      });
    });

    describe('getRun', () => {
      it('should get run successfully', async () => {
        const mockDocSnap = {
          exists: () => true,
          id: 'run123',
          data: () => mockRunData,
        };

        mockDoc.mockReturnValue({} as any);
        mockGetDoc.mockResolvedValue(mockDocSnap as any);

        const result = await getRun('run123');

        expect(result).toEqual({
          id: 'run123',
          ...mockRunData,
        });
      });

      it('should return null for non-existent run', async () => {
        const mockDocSnap = {
          exists: () => false,
        };

        mockDoc.mockReturnValue({} as any);
        mockGetDoc.mockResolvedValue(mockDocSnap as any);

        const result = await getRun('run123');

        expect(result).toBeNull();
      });
    });

    describe('updateRun', () => {
      it('should update run successfully', async () => {
        const updates = { status: 'running' as const, progress: 50 };
        mockDoc.mockReturnValue({} as any);
        mockUpdateDoc.mockResolvedValue(undefined);

        await updateRun('run123', updates);

        expect(mockDoc).toHaveBeenCalledWith({}, 'runs', 'run123');
        expect(mockUpdateDoc).toHaveBeenCalledWith({}, {
          ...updates,
          updatedAt: expect.any(Object),
        });
      });
    });

    describe('deleteRun', () => {
      it('should delete run successfully', async () => {
        mockDoc.mockReturnValue({} as any);
        mockDeleteDoc.mockResolvedValue(undefined);

        await deleteRun('run123');

        expect(mockDoc).toHaveBeenCalledWith({}, 'runs', 'run123');
        expect(mockDeleteDoc).toHaveBeenCalledWith({});
      });
    });
  });

  describe('Query Operations', () => {
    describe('getUserRuns', () => {
      it('should get paginated user runs successfully', async () => {
        const mockRuns = [
          { id: 'run1', ...mockRunData },
          { id: 'run2', ...mockRunData },
        ];

        const mockSnapshot = {
          docs: mockRuns.map(run => ({
            id: run.id,
            data: () => ({ ...run, id: undefined }),
          })),
        };

        mockCollection.mockReturnValue({} as any);
        mockQuery.mockReturnValue({} as any);
        mockWhere.mockReturnValue({} as any);
        mockOrderBy.mockReturnValue({} as any);
        mockLimit.mockReturnValue({} as any);
        mockGetDocs.mockResolvedValue(mockSnapshot as any);

        const result = await getUserRuns({ ownerUid: 'user123', pageSize: 20 });

        expect(result.runs).toHaveLength(2);
        expect(result.hasMore).toBe(false);
        expect(mockCollection).toHaveBeenCalledWith({}, 'runs');
        expect(mockWhere).toHaveBeenCalledWith('ownerUid', '==', 'user123');
      });

      it('should handle pagination correctly', async () => {
        const mockRuns = Array.from({ length: 21 }, (_, i) => ({
          id: `run${i}`,
          data: () => mockRunData,
        }));

        const mockSnapshot = { docs: mockRuns };

        mockCollection.mockReturnValue({} as any);
        mockQuery.mockReturnValue({} as any);
        mockWhere.mockReturnValue({} as any);
        mockOrderBy.mockReturnValue({} as any);
        mockLimit.mockReturnValue({} as any);
        mockGetDocs.mockResolvedValue(mockSnapshot as any);

        const result = await getUserRuns({ ownerUid: 'user123', pageSize: 20 });

        expect(result.runs).toHaveLength(20);
        expect(result.hasMore).toBe(true);
      });
    });
  });

  describe('Real-time Listeners', () => {
    describe('subscribeToRun', () => {
      it('should set up run listener successfully', () => {
        const mockUnsubscribe = vi.fn();
        const mockOnUpdate = vi.fn();
        const mockOnError = vi.fn();

        mockDoc.mockReturnValue({} as any);
        mockOnSnapshot.mockImplementation((ref, onNext, onError) => {
          // Simulate successful snapshot
          const mockDocSnap = {
            exists: () => true,
            id: 'run123',
            data: () => mockRunData,
          };
          onNext(mockDocSnap);
          return mockUnsubscribe;
        });

        const unsubscribe = subscribeToRun('run123', mockOnUpdate, mockOnError);

        expect(mockDoc).toHaveBeenCalledWith({}, 'runs', 'run123');
        expect(mockOnSnapshot).toHaveBeenCalled();
        expect(mockOnUpdate).toHaveBeenCalledWith({
          id: 'run123',
          ...mockRunData,
        });
        expect(unsubscribe).toBe(mockUnsubscribe);
      });

      it('should handle listener errors', () => {
        const mockOnUpdate = vi.fn();
        const mockOnError = vi.fn();
        const mockError = new Error('Listener error');

        mockDoc.mockReturnValue({} as any);
        mockOnSnapshot.mockImplementation((ref, onNext, onError) => {
          onError(mockError);
          return vi.fn();
        });

        subscribeToRun('run123', mockOnUpdate, mockOnError);

        expect(mockOnError).toHaveBeenCalledWith(expect.any(FirestoreOperationError));
      });
    });

    describe('subscribeToUserRuns', () => {
      it('should set up user runs listener successfully', () => {
        const mockUnsubscribe = vi.fn();
        const mockOnUpdate = vi.fn();

        const mockSnapshot = {
          docs: [
            { id: 'run1', data: () => mockRunData },
            { id: 'run2', data: () => mockRunData },
          ],
        };

        mockCollection.mockReturnValue({} as any);
        mockQuery.mockReturnValue({} as any);
        mockWhere.mockReturnValue({} as any);
        mockOrderBy.mockReturnValue({} as any);
        mockLimit.mockReturnValue({} as any);
        mockOnSnapshot.mockImplementation((query, onNext, onError) => {
          onNext(mockSnapshot);
          return mockUnsubscribe;
        });

        const unsubscribe = subscribeToUserRuns('user123', mockOnUpdate);

        expect(mockOnUpdate).toHaveBeenCalledWith([
          { id: 'run1', ...mockRunData },
          { id: 'run2', ...mockRunData },
        ]);
        expect(unsubscribe).toBe(mockUnsubscribe);
      });
    });
  });

  describe('Error Handling', () => {
    it('should handle permission-denied errors', async () => {
      const firestoreError = createMockFirestoreError('permission-denied', 'Access denied');
      mockDoc.mockReturnValue({} as any);
      mockGetDoc.mockRejectedValue(firestoreError);

      await expect(getRun('run123')).rejects.toThrow(
        'Access denied. You do not have permission to perform this operation.'
      );
    });

    it('should handle not-found errors', async () => {
      const firestoreError = createMockFirestoreError('not-found', 'Document not found');
      mockDoc.mockReturnValue({} as any);
      mockGetDoc.mockRejectedValue(firestoreError);

      await expect(getRun('run123')).rejects.toThrow('Document not found.');
    });

    it('should handle unavailable errors', async () => {
      const firestoreError = createMockFirestoreError('unavailable', 'Service unavailable');
      mockDoc.mockReturnValue({} as any);
      mockGetDoc.mockRejectedValue(firestoreError);

      await expect(getRun('run123')).rejects.toThrow(
        'Service temporarily unavailable. Please try again.'
      );
    });

    it('should handle deadline-exceeded errors', async () => {
      const firestoreError = createMockFirestoreError('deadline-exceeded', 'Timeout');
      mockDoc.mockReturnValue({} as any);
      mockGetDoc.mockRejectedValue(firestoreError);

      await expect(getRun('run123')).rejects.toThrow(
        'Request timed out. Please try again.'
      );
    });

    it('should handle unknown Firestore errors', async () => {
      const firestoreError = createMockFirestoreError('unknown-error', 'Unknown error');
      mockDoc.mockReturnValue({} as any);
      mockGetDoc.mockRejectedValue(firestoreError);

      await expect(getRun('run123')).rejects.toThrow('Operation failed: Unknown error');
    });

    it('should handle non-Firestore errors', async () => {
      const genericError = new Error('Generic error');
      mockDoc.mockReturnValue({} as any);
      mockGetDoc.mockRejectedValue(genericError);

      await expect(getRun('run123')).rejects.toThrow('Generic error');
    });
  });
});

const mockRunData: RunDocument = {
  ownerUid: 'user123',
  username: 'testuser',
  status: 'queued',
  progress: 5,
  message: 'Queued',
  createdAt: Timestamp.now(),
  updatedAt: Timestamp.now(),
};