import React, { createContext, useContext, useState, useEffect } from 'react';
import { signInWithCustomToken, signOut, onAuthStateChanged, User } from 'firebase/auth';
import { auth } from '../firebase';

interface AuthContextType {
  isAdmin: boolean;
  currentUser: User | null;
  loading: boolean;
  loginWithPasscode: (passcode: string) => Promise<{ success: boolean; error?: string }>;
  logoutAdmin: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  isAdmin: false,
  currentUser: null,
  loading: true,
  loginWithPasscode: async () => ({ success: false }),
  logoutAdmin: async () => {}
});

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isAdmin, setIsAdmin] = useState<boolean>(() => {
    return localStorage.getItem('logitrack_admin_auth') === 'true';
  });
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
      if (user) {
        setIsAdmin(true);
        localStorage.setItem('logitrack_admin_auth', 'true');
      }
      setLoading(false);
    });

    return () => unsub();
  }, []);

  const loginWithPasscode = async (passcode: string) => {
    try {
      const response = await fetch('/api/admin/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ passcode: passcode.trim() })
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        return {
          success: false,
          error: data.error || 'Invalid administrator access credential.'
        };
      }

      // If customToken was returned from server, complete Firebase Auth sign-in
      if (data.customToken) {
        try {
          await signInWithCustomToken(auth, data.customToken);
        } catch (fbErr) {
          console.warn('Custom token sign in failed, using verified session:', fbErr);
        }
      }

      setIsAdmin(true);
      localStorage.setItem('logitrack_admin_auth', 'true');

      return { success: true };
    } catch (error: any) {
      console.error('Login error:', error);
      return {
        success: false,
        error: 'Network or server error during authentication. Please try again.'
      };
    }
  };

  const logoutAdmin = async () => {
    try {
      await signOut(auth);
    } catch (e) {
      console.warn('Sign out error:', e);
    }
    setIsAdmin(false);
    localStorage.removeItem('logitrack_admin_auth');
  };

  return (
    <AuthContext.Provider
      value={{
        isAdmin,
        currentUser,
        loading,
        loginWithPasscode,
        logoutAdmin
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
