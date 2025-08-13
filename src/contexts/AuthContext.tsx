'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { 
  User, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  signOut,
  onAuthStateChanged
} from 'firebase/auth';
import { Timestamp } from 'firebase/firestore';
import { auth } from '@/lib/firebase';
import { createOrUpdateUser, getUser, updateUser } from '@/lib/firestore';
import { UserDocument } from '@/types';

interface AuthContextType {
  user: User | null;
  userDocument: UserDocument | null;
  loading: boolean;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  signUpWithEmail: (email: string, password: string) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  updateUserDocument: (updates: Partial<UserDocument>) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

interface AuthProviderProps {
  children: React.ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null);
  const [userDocument, setUserDocument] = useState<UserDocument | null>(null);
  const [loading, setLoading] = useState(true);

  // Create or update user document in Firestore
  const createOrUpdateUserDocument = async (user: User) => {
    const existingDoc = await getUser(user.uid);
    const now = Timestamp.now();
    
    if (existingDoc) {
      // Update existing user document with lastLoginAt
      await updateUser(user.uid, {
        lastLoginAt: now,
      });
      
      const updatedDoc = await getUser(user.uid);
      setUserDocument(updatedDoc);
    } else {
      // Create new user document
      const newUserDoc: UserDocument = {
        email: user.email!,
        displayName: user.displayName,
        createdAt: now,
        lastLoginAt: now,
      };
      
      await createOrUpdateUser(user.uid, newUserDoc);
      setUserDocument(newUserDoc);
    }
  };

  // Sign in with email and password
  const signInWithEmail = async (email: string, password: string) => {
    const result = await signInWithEmailAndPassword(auth, email, password);
    await createOrUpdateUserDocument(result.user);
  };

  // Sign up with email and password
  const signUpWithEmail = async (email: string, password: string) => {
    const result = await createUserWithEmailAndPassword(auth, email, password);
    await createOrUpdateUserDocument(result.user);
  };

  // Sign in with Google
  const signInWithGoogle = async () => {
    const provider = new GoogleAuthProvider();
    const result = await signInWithPopup(auth, provider);
    await createOrUpdateUserDocument(result.user);
  };

  // Sign out
  const logout = async () => {
    await signOut(auth);
    setUserDocument(null);
  };

  // Update user document
  const updateUserDocument = async (updates: Partial<UserDocument>) => {
    if (!user) {
      throw new Error('User must be authenticated to update document');
    }

    await updateUser(user.uid, updates);
    
    // Update local state
    if (userDocument) {
      setUserDocument({ ...userDocument, ...updates });
    }
  };

  // Listen for authentication state changes
  useEffect(() => {
    try {
      const unsubscribe = onAuthStateChanged(auth, async (user) => {
        setUser(user);
        
        if (user) {
          try {
            // Load user document from Firestore
            const userDoc = await getUser(user.uid);
            setUserDocument(userDoc);
          } catch (error) {
            console.error('Error loading user document:', error);
          }
        } else {
          setUserDocument(null);
        }
        
        setLoading(false);
      });

      return unsubscribe;
    } catch (error) {
      console.error('Error setting up auth listener:', error);
      setLoading(false);
      return () => {}; // Return empty cleanup function
    }
  }, []);

  const value: AuthContextType = {
    user,
    userDocument,
    loading,
    signInWithEmail,
    signUpWithEmail,
    signInWithGoogle,
    logout,
    updateUserDocument,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}