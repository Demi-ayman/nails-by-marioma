import React, { createContext, useContext, useEffect, useState } from 'react';
import { api, AuthResponse, UserSummary } from '../../shared/api/client';

interface AuthContextValue {
  user: UserSummary | null;
  loading: boolean;
  setSession: (auth: AuthResponse) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserSummary | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('marioma_token');
    if (!token) {
      setLoading(false);
      return;
    }

    api
      .me()
      .then((u) => setUser(u))
      .catch(() => {
        localStorage.removeItem('marioma_token');
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  const setSession = (auth: AuthResponse) => {
    localStorage.setItem('marioma_token', auth.accessToken);
    setUser(auth.user);
  };

  const logout = () => {
    localStorage.removeItem('marioma_token');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, setSession, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
