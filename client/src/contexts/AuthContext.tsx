import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { User, Wallet, AuthResponseData } from '../types/auth';
import { api, setStoredAccessToken, getStoredAccessToken } from '../api/client';
import { auth, googleProvider } from '../config/firebase';
import { signInWithPopup } from 'firebase/auth';

interface AuthContextType {
  user: User | null;
  wallet: Wallet | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  loginWithGoogle: (role?: 'learner' | 'mentor') => Promise<void>;
  register: (data: {
    name: string;
    email: string;
    password: string;
    role: 'learner' | 'mentor';
    headline?: string;
    skillsOffered?: string[];
    skillsWanted?: string[];
  }) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
  updateWalletBalance: (newBalance: number) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [wallet, setWallet] = useState<Wallet | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const refreshUser = useCallback(async () => {
    try {
      const res = await api.get('/auth/me');
      if (res.data?.success && res.data?.data) {
        setUser(res.data.data.user);
        setWallet(res.data.data.wallet);
      }
    } catch {
      setUser(null);
      setWallet(null);
      setStoredAccessToken(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    const token = getStoredAccessToken();
    if (token) {
      refreshUser();
    } else {
      setIsLoading(false);
    }
  }, [refreshUser]);

  const login = async (email: string, password: string) => {
    const res = await api.post('/auth/login', { email, password });
    if (res.data?.success) {
      const data: AuthResponseData = res.data.data;
      setStoredAccessToken(data.accessToken);
      setUser(data.user);
      setWallet(data.wallet);
    }
  };

  const loginWithGoogle = async (role: 'learner' | 'mentor' = 'learner') => {
    try {
      let idToken = '';

      try {
        const result = await signInWithPopup(auth, googleProvider);
        idToken = await result.user.getIdToken();
      } catch (fbErr: any) {
        if (fbErr?.code === 'auth/popup-closed-by-user') {
          throw new Error('Google Sign-In was cancelled.');
        }
        if (fbErr?.code === 'auth/cancelled-popup-request') {
          return;
        }
        console.warn('[Firebase Auth] popup issue, checking details:', fbErr?.message);
        throw new Error(fbErr?.message || 'Google sign-in was unable to complete.');
      }

      const res = await api.post('/auth/google', {
        idToken,
        role,
      });

      if (res.data?.success) {
        const data: AuthResponseData = res.data.data;
        setStoredAccessToken(data.accessToken);
        setUser(data.user);
        setWallet(data.wallet);
      }
    } catch (err) {
      throw err;
    }
  };

  const register = async (formData: {
    name: string;
    email: string;
    password: string;
    role: 'learner' | 'mentor';
    headline?: string;
    skillsOffered?: string[];
    skillsWanted?: string[];
  }) => {
    const res = await api.post('/auth/register', formData);
    if (res.data?.success) {
      const data: AuthResponseData = res.data.data;
      setStoredAccessToken(data.accessToken);
      setUser(data.user);
      setWallet(data.wallet);
    }
  };

  const logout = async () => {
    try {
      await api.post('/auth/logout');
    } catch {
      // ignore network errors on logout
    } finally {
      setStoredAccessToken(null);
      setUser(null);
      setWallet(null);
    }
  };

  const updateWalletBalance = (newBalance: number) => {
    setWallet((prev) => (prev ? { ...prev, balance: newBalance } : { balance: newBalance, earnedTotal: newBalance, spentTotal: 0, pendingEscrow: 0 }));
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        wallet,
        isAuthenticated: !!user,
        isLoading,
        login,
        loginWithGoogle,
        register,
        logout,
        refreshUser,
        updateWalletBalance,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
