import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, UserRole } from '../types';
import { api } from '../services/api';

interface AuthContextType {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  login: (token: string, user: User, refreshToken?: string, rememberMe?: boolean) => void;
  logout: () => Promise<void>;
  updateUser: (userData: Partial<User>) => void;
  isAuthenticated: boolean;
  role: UserRole | null;
  quickLoginAs: (role: UserRole) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Seeded demo accounts matching backend seed_data.py
const DEMO_CREDENTIALS: Record<UserRole, { email: string; password: string }> = {
  customer: { email: 'priya.sharma@example.com', password: 'password123' },
  repairer: { email: 'worker.1@fixlocal.in', password: 'password123' },
  admin: { email: 'admin@fixlocal.in', password: 'admin12345' },
};

// Demo fallback accounts if offline
const DEMO_USERS: Record<UserRole, User> = {
  customer: {
    id: 1,
    email: 'priya.sharma@example.com',
    full_name: 'Priya Sharma',
    phone: '+91 98765 43210',
    role: 'customer',
    avatar_url: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
    created_at: new Date().toISOString(),
    is_active: true,
  },
  repairer: {
    id: 4,
    email: 'worker.1@fixlocal.in',
    full_name: 'Ganesh (Electrician)',
    phone: '+91 99486 12956',
    role: 'repairer',
    avatar_url: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=300&auto=format&fit=crop&q=80',
    created_at: new Date().toISOString(),
    is_active: true,
  },
  admin: {
    id: 3,
    email: 'admin@fixlocal.in',
    full_name: 'FixLocal Admin (Hyderabad)',
    phone: '+91 40 2345 6789',
    role: 'admin',
    avatar_url: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
    created_at: new Date().toISOString(),
    is_active: true,
  },
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    const savedToken = localStorage.getItem('fixlocal_token') || sessionStorage.getItem('fixlocal_token');
    const savedUser = localStorage.getItem('fixlocal_user') || sessionStorage.getItem('fixlocal_user');

    if (savedToken && savedUser) {
      try {
        setToken(savedToken);
        setUser(JSON.parse(savedUser));
        // Verify with live backend session
        api.get('/auth/me')
          .then((res) => {
            setUser(res.data);
            if (localStorage.getItem('fixlocal_token')) {
              localStorage.setItem('fixlocal_user', JSON.stringify(res.data));
            } else {
              sessionStorage.setItem('fixlocal_user', JSON.stringify(res.data));
            }
          })
          .catch(() => {
            // Keep saved state if network blip
          });
      } catch {
        localStorage.removeItem('fixlocal_token');
        localStorage.removeItem('fixlocal_user');
        sessionStorage.removeItem('fixlocal_token');
        sessionStorage.removeItem('fixlocal_user');
      }
    }
    setIsLoading(false);
  }, []);

  const login = (newToken: string, newUser: User, refreshToken?: string, rememberMe = true) => {
    setToken(newToken);
    setUser(newUser);

    const storage = rememberMe ? localStorage : sessionStorage;
    storage.setItem('fixlocal_token', newToken);
    storage.setItem('fixlocal_user', JSON.stringify(newUser));
    if (refreshToken) {
      storage.setItem('fixlocal_refresh_token', refreshToken);
    }
  };

  const logout = async () => {
    const rt = localStorage.getItem('fixlocal_refresh_token') || sessionStorage.getItem('fixlocal_refresh_token');
    try {
      await api.post('/auth/logout', { refresh_token: rt });
    } catch {
      // Ignore network errors on logout
    } finally {
      setToken(null);
      setUser(null);
      localStorage.removeItem('fixlocal_token');
      localStorage.removeItem('fixlocal_refresh_token');
      localStorage.removeItem('fixlocal_user');
      sessionStorage.removeItem('fixlocal_token');
      sessionStorage.removeItem('fixlocal_refresh_token');
      sessionStorage.removeItem('fixlocal_user');
    }
  };

  const updateUser = (userData: Partial<User>) => {
    if (user) {
      const updated = { ...user, ...userData };
      setUser(updated);
      if (localStorage.getItem('fixlocal_token')) {
        localStorage.setItem('fixlocal_user', JSON.stringify(updated));
      } else {
        sessionStorage.setItem('fixlocal_user', JSON.stringify(updated));
      }
    }
  };

  const quickLoginAs = async (targetRole: UserRole) => {
    try {
      const creds = DEMO_CREDENTIALS[targetRole];
      const res = await api.post('/auth/login', {
        email: creds.email,
        password: creds.password,
        remember_me: true,
      });
      const { access_token, refresh_token, user: loggedUser } = res.data;
      login(access_token, loggedUser, refresh_token, true);
    } catch {
      const demoUser = DEMO_USERS[targetRole];
      const demoToken = `demo_token_${targetRole}_${Date.now()}`;
      login(demoToken, demoUser, `demo_refresh_${targetRole}`);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isLoading,
        login,
        logout,
        updateUser,
        isAuthenticated: !!user,
        role: user?.role || null,
        quickLoginAs,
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
