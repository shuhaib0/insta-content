import {
  doc,
  setDoc,
  getDoc,
  updateDoc,
  deleteDoc,
  collection,
  query,
  where,
  orderBy,
  limit,
  startAfter,
  getDocs,
  onSnapshot,
  Timestamp,
  QueryDocumentSnapshot,
  DocumentData,
  FirestoreError,
} from 'firebase/firestore';
import { db } from './firebase';
import { RunDocument, UserDocument } from '@/types';
import { runDocumentSchema, userDocumentSchema } from './schemas';
import { withFirestoreRetry } from './retry';
import { createPermissionError, createNotFoundError, createServerError, parseError } from './errors';

/**
 * Custom error class for Firestore operations
 */
export class FirestoreOperationError extends Error {
  constructor(
    message: string,
    public operation: string,
    public collection: string,
    public originalError?: Error
  ) {
    super(message);
    this.name = 'FirestoreOperationError';
  }
}

/**
 * Helper function to handle Firestore errors consistently
 */
function handleFirestoreError(
  error: unknown,
  operation: string,
  collection: string
): never {
  console.error(`Firestore ${operation} error in ${collection}:`, error);
  
  if (error && typeof error === 'object' && 'code' in error) {
    const firestoreError = error as FirestoreError;
    switch (firestoreError.code) {
      case 'permission-denied':
        throw createPermissionError(
          'Access denied. You do not have permission to perform this operation.',
          'firestore',
          firestoreError
        );
      case 'not-found':
        throw createNotFoundError(
          'Document not found.',
          collection,
          firestoreError
        );
      case 'unavailable':
      case 'deadline-exceeded':
        throw createServerError(
          'Database service temporarily unavailable. Please try again.',
          'firestore',
          firestoreError
        );
      default:
        throw createServerError(
          `Database operation failed: ${firestoreError.message}`,
          'firestore',
          firestoreError
        );
    }
  }
  
  throw parseError(error);
}

/**
 * Validates data before Firestore operations
 */
function validateRunDocument(data: Partial<RunDocument>): void {
  try {
    // For partial updates, only validate provided fields
    if (Object.keys(data).length === 0) {
      throw new Error('No data provided for validation');
    }
    
    // Create a temporary object with required fields for validation
    const tempData = {
      ownerUid: data.ownerUid || 'temp',
      username: data.username || 'temp',
      status: data.status || 'queued',
      progress: data.progress || 0,
      message: data.message || '',
      createdAt: data.createdAt || Timestamp.now(),
      updatedAt: data.updatedAt || Timestamp.now(),
      ...data,
    };
    
    runDocumentSchema.parse(tempData);
  } catch (error) {
    throw new Error(`Invalid run data: ${error instanceof Error ? error.message : 'Unknown validation error'}`);
  }
}

function validateUserDocument(data: Partial<UserDocument>): void {
  try {
    // For partial updates, only validate provided fields
    if (Object.keys(data).length === 0) {
      throw new Error('No data provided for validation');
    }
    
    // Create a temporary object with required fields for validation
    const tempData = {
      email: data.email || 'temp@example.com',
      displayName: data.displayName || null,
      createdAt: data.createdAt || Timestamp.now(),
      lastLoginAt: data.lastLoginAt || Timestamp.now(),
      ...data,
    };
    
    userDocumentSchema.parse(tempData);
  } catch (error) {
    throw new Error(`Invalid user data: ${error instanceof Error ? error.message : 'Unknown validation error'}`);
  }
}

// ============================================================================
// USER DOCUMENT OPERATIONS
// ============================================================================

/**
 * Creates or updates a user document
 */
export async function createOrUpdateUser(
  uid: string,
  userData: Partial<UserDocument>
): Promise<void> {
  return withFirestoreRetry(async () => {
    try {
      validateUserDocument(userData);
      
      const userRef = doc(db, 'users', uid);
      await setDoc(userRef, userData, { merge: true });
    } catch (error) {
      handleFirestoreError(error, 'createOrUpdate', 'users');
    }
  });
}

/**
 * Gets a user document by UID
 */
export async function getUser(uid: string): Promise<UserDocument | null> {
  return withFirestoreRetry(async () => {
    try {
      const userRef = doc(db, 'users', uid);
      const userSnap = await getDoc(userRef);
      
      if (!userSnap.exists()) {
        return null;
      }
      
      return userSnap.data() as UserDocument;
    } catch (error) {
      handleFirestoreError(error, 'get', 'users');
    }
  });
}

/**
 * Updates a user document
 */
export async function updateUser(
  uid: string,
  updates: Partial<UserDocument>
): Promise<void> {
  return withFirestoreRetry(async () => {
    try {
      validateUserDocument(updates);
      
      const userRef = doc(db, 'users', uid);
      await updateDoc(userRef, {
        ...updates,
        lastLoginAt: Timestamp.now(),
      });
    } catch (error) {
      handleFirestoreError(error, 'update', 'users');
    }
  });
}

// ============================================================================
// RUN DOCUMENT OPERATIONS
// ============================================================================

/**
 * Creates a new run document
 */
export async function createRun(
  runId: string,
  runData: RunDocument
): Promise<void> {
  return withFirestoreRetry(async () => {
    try {
      validateRunDocument(runData);
      
      const runRef = doc(db, 'runs', runId);
      await setDoc(runRef, runData);
    } catch (error) {
      handleFirestoreError(error, 'create', 'runs');
    }
  });
}

/**
 * Gets a run document by ID
 */
export async function getRun(runId: string): Promise<(RunDocument & { id: string }) | null> {
  return withFirestoreRetry(async () => {
    try {
      const runRef = doc(db, 'runs', runId);
      const runSnap = await getDoc(runRef);
      
      if (!runSnap.exists()) {
        return null;
      }
      
      return {
        id: runSnap.id,
        ...runSnap.data(),
      } as RunDocument & { id: string };
    } catch (error) {
      handleFirestoreError(error, 'get', 'runs');
    }
  });
}

/**
 * Updates a run document
 */
export async function updateRun(
  runId: string,
  updates: Partial<RunDocument>
): Promise<void> {
  return withFirestoreRetry(async () => {
    try {
      validateRunDocument(updates);
      
      const runRef = doc(db, 'runs', runId);
      await updateDoc(runRef, {
        ...updates,
        updatedAt: Timestamp.now(),
      });
    } catch (error) {
      handleFirestoreError(error, 'update', 'runs');
    }
  });
}

/**
 * Deletes a run document
 */
export async function deleteRun(runId: string): Promise<void> {
  return withFirestoreRetry(async () => {
    try {
      const runRef = doc(db, 'runs', runId);
      await deleteDoc(runRef);
    } catch (error) {
      handleFirestoreError(error, 'delete', 'runs');
    }
  });
}

// ============================================================================
// QUERY OPERATIONS
// ============================================================================

export interface PaginatedRunsOptions {
  ownerUid: string;
  pageSize?: number;
  lastDoc?: QueryDocumentSnapshot<DocumentData> | null;
}

export interface PaginatedRunsResult {
  runs: (RunDocument & { id: string })[];
  lastDoc: QueryDocumentSnapshot<DocumentData> | null;
  hasMore: boolean;
}

/**
 * Gets paginated runs for a user
 */
export async function getUserRuns(
  options: PaginatedRunsOptions
): Promise<PaginatedRunsResult> {
  return withFirestoreRetry(async () => {
    try {
      const { ownerUid, pageSize = 20, lastDoc = null } = options;
      
      // Build the query
      let runsQuery = query(
        collection(db, 'runs'),
        where('ownerUid', '==', ownerUid),
        orderBy('updatedAt', 'desc'),
        limit(pageSize + 1) // Fetch one extra to check if there are more
      );

      // Add pagination if lastDoc is provided
      if (lastDoc) {
        runsQuery = query(
          collection(db, 'runs'),
          where('ownerUid', '==', ownerUid),
          orderBy('updatedAt', 'desc'),
          startAfter(lastDoc),
          limit(pageSize + 1)
        );
      }

      const snapshot = await getDocs(runsQuery);
      const docs = snapshot.docs;
      
      // Check if there are more results
      const hasMore = docs.length > pageSize;
      
      // Remove the extra document if it exists
      const runs = docs.slice(0, pageSize).map(doc => ({
        id: doc.id,
        ...doc.data(),
      })) as (RunDocument & { id: string })[];

      // Get the last document for pagination
      const newLastDoc = runs.length > 0 ? docs[runs.length - 1] : null;

      return {
        runs,
        lastDoc: newLastDoc,
        hasMore,
      };
    } catch (error) {
      handleFirestoreError(error, 'query', 'runs');
    }
  });
}

// ============================================================================
// REAL-TIME LISTENERS
// ============================================================================

export type RunListener = (run: (RunDocument & { id: string }) | null) => void;
export type RunErrorListener = (error: Error) => void;

/**
 * Sets up a real-time listener for a run document
 */
export function subscribeToRun(
  runId: string,
  onUpdate: RunListener,
  onError?: RunErrorListener
): () => void {
  const runRef = doc(db, 'runs', runId);
  
  return onSnapshot(
    runRef,
    (docSnap) => {
      if (docSnap.exists()) {
        const runData = {
          id: docSnap.id,
          ...docSnap.data(),
        } as RunDocument & { id: string };
        onUpdate(runData);
      } else {
        onUpdate(null);
      }
    },
    (error) => {
      console.error('Real-time listener error:', error);
      const firestoreError = new FirestoreOperationError(
        'Real-time listener failed',
        'subscribe',
        'runs',
        error
      );
      onError?.(firestoreError);
    }
  );
}

export type RunsListener = (runs: (RunDocument & { id: string })[]) => void;

/**
 * Sets up a real-time listener for user runs
 */
export function subscribeToUserRuns(
  ownerUid: string,
  onUpdate: RunsListener,
  onError?: RunErrorListener,
  pageSize = 20
): () => void {
  const runsQuery = query(
    collection(db, 'runs'),
    where('ownerUid', '==', ownerUid),
    orderBy('updatedAt', 'desc'),
    limit(pageSize)
  );
  
  return onSnapshot(
    runsQuery,
    (snapshot) => {
      const runs = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
      })) as (RunDocument & { id: string })[];
      onUpdate(runs);
    },
    (error) => {
      console.error('Real-time listener error:', error);
      const firestoreError = new FirestoreOperationError(
        'Real-time listener failed',
        'subscribe',
        'runs',
        error
      );
      onError?.(firestoreError);
    }
  );
}