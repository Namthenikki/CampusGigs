
"use client";

import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { getApp, getApps, initializeApp } from 'firebase/app';
import { getAuth, onAuthStateChanged, GoogleAuthProvider, User } from 'firebase/auth';
import { firebaseConfig } from '@/firebase/config';

// DEPRECATED: This file is deprecated in favor of src/firebase/provider.tsx
// The AuthProvider is no longer used and will be removed in a future update.

// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const auth = getAuth(app);

interface AuthContextType {
  user: User | null;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  loading: true,
});

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);

export const getFirebaseAuth = () => auth;
export const googleAuthProvider = new GoogleAuthProvider();

    