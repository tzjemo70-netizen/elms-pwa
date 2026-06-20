import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { authApi } from '../api/auth';
import type { User, Session } from '../types';

interface AuthContextType {
  user: User | null;
  session: Session | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; message?: string }>;
  logout: () => void;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const sess = authApi.getSession();
    setSession(sess);

    if (sess) {
      authApi.getCurrentUser().then(u => {
        setUser(u);
        setLoading(false);
      });
    } else {
      setLoading(false);
    }
  }, []);

  const login = async (email: string, password: string) => {
    const result = await authApi.login(email, password);
    if (result.success && result.data) {
      const sess = authApi.getSession();
      setSession(sess);
      const u = await authApi.getCurrentUser();
      setUser(u);
    }
    return { success: result.success, message: result.message };
  };

  const logout = () => {
    authApi.logout();
    setUser(null);
    setSession(null);
  };

  const refreshUser = async () => {
    const u = await authApi.getCurrentUser();
    setUser(u);
  };

  return (
    <AuthContext.Provider value={{ user, session, loading, login, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
