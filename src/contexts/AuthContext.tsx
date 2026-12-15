import React, { createContext, useContext, useEffect, useState } from 'react';
import { Session, User } from '@supabase/supabase-js';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { Employee, Profile, UserRole } from '../types/database';

interface AuthContextValue {
  user: User | null;
  session: Session | null;
  profile: Profile | null;
  employee: Employee | null;
  role: UserRole;
  loading: boolean;
  isDemoMode: boolean;
  signIn: (email: string, password: string) => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
  switchDemoRole: (role: UserRole) => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const DEMO_PROFILES: Record<UserRole, Profile> = {
  super_admin: {
    id: 'demo-admin-id',
    email: 'admin@workforcehub.in',
    full_name: 'Aarav Sharma',
    role: 'super_admin',
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  hr_manager: {
    id: 'demo-hr-id',
    email: 'hr@workforcehub.in',
    full_name: 'Priya Nair',
    role: 'hr_manager',
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  employee: {
    id: 'demo-emp-user-id',
    email: 'rohan.verma@workforcehub.in',
    full_name: 'Rohan Verma',
    role: 'employee',
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [employee, setEmployee] = useState<Employee | null>(null);
  const [loading, setLoading] = useState(true);
  const [demoRole, setDemoRole] = useState<UserRole>('super_admin');

  const isDemoMode = !isSupabaseConfigured || import.meta.env.VITE_ENABLE_DEMO_MODE === 'true';

  const loadUserProfile = async (authUser: User) => {
    const { data: prof } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', authUser.id)
      .maybeSingle();

    if (prof) {
      setProfile(prof as Profile);
    } else {
      setProfile({
        id: authUser.id,
        email: authUser.email ?? '',
        full_name:
          (authUser.user_metadata?.full_name as string) ??
          authUser.email?.split('@')[0] ??
          'User',
        role: (authUser.user_metadata?.role as UserRole) ?? 'super_admin',
        is_active: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      });
    }

    const { data: emp } = await supabase
      .from('employees')
      .select('*, department:departments(*), default_shift:shifts(*)')
      .eq('user_id', authUser.id)
      .maybeSingle();

    if (emp) {
      setEmployee(emp as Employee);
    }
  };

  useEffect(() => {
    if (isDemoMode) {
      setProfile(DEMO_PROFILES[demoRole]);
      setLoading(false);
      return;
    }

    supabase.auth.getSession().then(({ data: { session: currentSession } }) => {
      setSession(currentSession);
      setUser(currentSession?.user ?? null);
      if (currentSession?.user) {
        loadUserProfile(currentSession.user).finally(() => setLoading(false));
      } else {
        setLoading(false);
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
      setUser(newSession?.user ?? null);
      if (newSession?.user) {
        loadUserProfile(newSession.user);
      } else {
        setProfile(null);
        setEmployee(null);
      }
    });

    return () => subscription.unsubscribe();
  }, [isDemoMode, demoRole]);

  const signIn = async (identifier: string, password: string) => {
    const cleanId = identifier.trim();
    const isPhone = /^\d{10}$/.test(cleanId);
    const email = isPhone ? `${cleanId}@workforcehub.local` : cleanId;
    const mappedPassword = /^\d{4}$/.test(password.trim())
      ? `wh_${password.trim()}`
      : password;

    if (isDemoMode) {
      if (email.includes('hr')) setDemoRole('hr_manager');
      else if (isPhone || email.includes('emp') || email.includes('rohan')) setDemoRole('employee');
      else setDemoRole('super_admin');
      return { error: null };
    }
    const { error } = await supabase.auth.signInWithPassword({ email, password: mappedPassword });
    return { error: error ? error.message : null };
  };

  const signOut = async () => {
    if (isDemoMode) {
      setProfile(null);
      return;
    }
    await supabase.auth.signOut();
  };

  const switchDemoRole = (role: UserRole) => {
    if (isDemoMode) {
      setDemoRole(role);
      setProfile(DEMO_PROFILES[role]);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        profile,
        employee,
        role: profile?.role ?? 'employee',
        loading,
        isDemoMode,
        signIn,
        signOut,
        switchDemoRole,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
