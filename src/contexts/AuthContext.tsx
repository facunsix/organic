import React, { createContext, useContext, useState, useEffect } from 'react';
import { createClient } from '@supabase/supabase-js';
import { projectId, publicAnonKey } from '../utils/supabase/info';

interface User {
  id: string;
  email: string;
  name?: string;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  signup: (email: string, password: string, name: string) => Promise<void>;
  loading: boolean;
  isAdmin: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // Crear cliente Supabase solo si las credenciales están disponibles
  const supabase = React.useMemo(() => {
    if (projectId === 'demo-project' || publicAnonKey === 'demo-anon-key') {
      console.warn('Supabase not properly configured, using demo mode');
      return null;
    }
    
    try {
      return createClient(
        `https://${projectId}.supabase.co`,
        publicAnonKey
      );
    } catch (error) {
      console.error('Error creating Supabase client:', error);
      return null;
    }
  }, []);

  const isAdmin = user?.email === 'admin@gmail.com';

  useEffect(() => {
    if (supabase) {
      checkSession();
    } else {
      // Demo mode: crear usuario admin automáticamente
      setUser({
        id: 'demo-admin',
        email: 'admin@gmail.com',
        name: 'Demo Admin'
      });
      setToken('demo-token');
      setLoading(false);
    }
  }, [supabase]);

  const checkSession = async () => {
    if (!supabase) return;
    
    try {
      const { data: { session }, error } = await supabase.auth.getSession();
      if (session?.access_token) {
        setToken(session.access_token);
        setUser({
          id: session.user.id,
          email: session.user.email!,
          name: session.user.user_metadata?.name
        });
      }
    } catch (error) {
      console.error('Error checking session:', error);
    } finally {
      setLoading(false);
    }
  };

  const login = async (email: string, password: string) => {
    if (!supabase) {
      // Demo mode login
      if (email === 'admin@gmail.com' && password === 'admin123') {
        setUser({
          id: 'demo-admin',
          email: 'admin@gmail.com',
          name: 'Demo Admin'
        });
        setToken('demo-token');
        return;
      } else if (email && password) {
        setUser({
          id: 'demo-user',
          email: email,
          name: 'Demo User'
        });
        setToken('demo-token');
        return;
      }
      throw new Error('Credenciales inválidas');
    }

    try {
      const { data: { session }, error } = await supabase.auth.signInWithPassword({
        email,
        password
      });

      if (error) throw error;

      if (session?.access_token) {
        setToken(session.access_token);
        setUser({
          id: session.user.id,
          email: session.user.email!,
          name: session.user.user_metadata?.name
        });
      }
    } catch (error: any) {
      console.error('Error en login:', error);
      throw error;
    }
  };

  const signup = async (email: string, password: string, name: string) => {
    if (!supabase) {
      // Demo mode signup
      if (email && password && name) {
        setUser({
          id: 'demo-user-' + Date.now(),
          email: email,
          name: name
        });
        setToken('demo-token');
        return;
      }
      throw new Error('Datos incompletos');
    }

    try {
      const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-a5d98d2d/auth/signup`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${publicAnonKey}`
        },
        body: JSON.stringify({ email, password, name })
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Error en registro');
      }

      // Después del registro exitoso, hacer login automáticamente
      await login(email, password);
    } catch (error: any) {
      console.error('Error en signup:', error);
      throw error;
    }
  };

  const logout = async () => {
    if (supabase) {
      try {
        await supabase.auth.signOut();
      } catch (error) {
        console.error('Error en logout:', error);
      }
    }
    
    setUser(null);
    setToken(null);
  };

  return (
    <AuthContext.Provider value={{
      user,
      token,
      login,
      logout,
      signup,
      loading,
      isAdmin
    }}>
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