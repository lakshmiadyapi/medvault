import React, { createContext, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from '../firebase';
import { UserProfile } from '../types';
import { handleFirestoreError, OperationType } from '../lib/errorUtils';

interface AuthUser {
  uid: string;
  email: string | null;
}

interface AuthContextType {
  user: AuthUser | null;
  profile: UserProfile | null;
  loading: boolean;
  login: (uid: string) => Promise<void>;
  logout: () => void;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchProfile = async (uid: string) => {
    const path = `users/${uid}`;
    try {
      const docRef = doc(db, 'users', uid);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        const data = docSnap.data() as UserProfile;
        setProfile(data);
        return data;
      } else {
        console.warn("Profile not found in Firestore for user:", uid);
        setProfile(null);
        return null;
      }
    } catch (error) {
      console.error("Failed to fetch profile:", error);
      setProfile(null);
      return null;
    }
  };

  useEffect(() => {
    // Manual Auth Check (LocalStorage Persistence)
    const storedUid = localStorage.getItem('medvault_uid');
    const storedEmail = localStorage.getItem('medvault_email');

    const initAuth = async () => {
      if (storedUid) {
        setUser({ uid: storedUid, email: storedEmail });
        await fetchProfile(storedUid);
      }
      setLoading(false);
    };

    initAuth();
  }, []);

  const login = async (uid: string) => {
    const profile = await fetchProfile(uid);
    if (profile) {
      localStorage.setItem('medvault_uid', uid);
      localStorage.setItem('medvault_email', profile.email);
      setUser({ uid, email: profile.email });
    }
  };

  const logout = () => {
    localStorage.removeItem('medvault_uid');
    localStorage.removeItem('medvault_email');
    setUser(null);
    setProfile(null);
  };

  const refreshProfile = async () => {
    if (user) {
      await fetchProfile(user.uid);
    }
  };

  return (
    <AuthContext.Provider value={{ user, profile, loading, login, logout, refreshProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
