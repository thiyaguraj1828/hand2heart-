import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User, Session } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';
import { AppRole, NGO, Donor, Orphanage } from '@/types/database';
import { toast } from 'sonner';

interface AuthContextType {
  user: User | null;
  session: Session | null;
  role: AppRole | null;
  ngoData: NGO | null;
  donorData: Donor | null;
  orphanageData: Orphanage | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  signUp: (data: SignUpData) => Promise<{ error: Error | null }>;
  signIn: (email: string, password: string) => Promise<{ error: Error | null }>;
  signOut: () => Promise<void>;
  refreshUserData: () => Promise<void>;
}

interface SignUpData {
  role: AppRole;
  email: string;
  password: string;
  mobileNumber: string;
  // Donor fields
  fullName?: string;
  // Orphanage fields
  orphanageName?: string;
  city?: string;
  address?: string;
  // NGO fields
  ngoName?: string;
  registrationNumber?: string;
  certificateUrl?: string;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [role, setRole] = useState<AppRole | null>(null);
  const [ngoData, setNgoData] = useState<NGO | null>(null);
  const [donorData, setDonorData] = useState<Donor | null>(null);
  const [orphanageData, setOrphanageData] = useState<Orphanage | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchUserData = async (userId: string) => {
    try {
      // Fetch user role
      const { data: roleData } = await supabase
        .from('user_roles')
        .select('role')
        .eq('user_id', userId)
        .maybeSingle();

      if (roleData) {
        setRole(roleData.role as AppRole);

        // Fetch role-specific data
        if (roleData.role === 'ngo') {
          const { data: ngo } = await supabase
            .from('ngos')
            .select('*')
            .eq('user_id', userId)
            .maybeSingle();
          setNgoData(ngo as NGO | null);
        } else if (roleData.role === 'donor') {
          const { data: donor } = await supabase
            .from('donors')
            .select('*')
            .eq('user_id', userId)
            .maybeSingle();
          setDonorData(donor as Donor | null);
        } else if (roleData.role === 'orphanage') {
          const { data: orphanage } = await supabase
            .from('orphanages')
            .select('*')
            .eq('user_id', userId)
            .maybeSingle();
          setOrphanageData(orphanage as Orphanage | null);
        }
      }
    } catch (error) {
      console.error('Error fetching user data:', error);
    }
  };

  useEffect(() => {
    // Set up auth state listener FIRST
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        setSession(session);
        setUser(session?.user ?? null);

        // Defer data fetching with setTimeout to avoid deadlock
        if (session?.user) {
          setTimeout(() => {
            fetchUserData(session.user.id);
          }, 0);
        } else {
          setRole(null);
          setNgoData(null);
          setDonorData(null);
          setOrphanageData(null);
        }
        setIsLoading(false);
      }
    );

    // THEN check for existing session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      if (session?.user) {
        fetchUserData(session.user.id);
      }
      setIsLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  const refreshUserData = async () => {
    if (user) {
      await fetchUserData(user.id);
    }
  };

  const signUp = async (data: SignUpData): Promise<{ error: Error | null }> => {
    try {
      const redirectUrl = `${window.location.origin}/`;

      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: data.email,
        password: data.password,
        options: {
          emailRedirectTo: redirectUrl,
        },
      });

      if (authError) throw authError;
      if (!authData.user) throw new Error('Sign up failed');

      const userId = authData.user.id;

      // Create profile
      await supabase.from('profiles').insert({
        user_id: userId,
        full_name: data.fullName || data.ngoName || data.orphanageName || '',
        mobile_number: data.mobileNumber,
        email: data.email,
      });

      // Create user role
      await supabase.from('user_roles').insert({
        user_id: userId,
        role: data.role,
      });

      // Create role-specific record
      if (data.role === 'donor') {
        await supabase.from('donors').insert({
          user_id: userId,
          full_name: data.fullName || '',
          mobile_number: data.mobileNumber,
          email: data.email,
        });
      } else if (data.role === 'orphanage') {
        await supabase.from('orphanages').insert({
          user_id: userId,
          orphanage_name: data.orphanageName || '',
          contact_number: data.mobileNumber,
          email: data.email,
          city: data.city || '',
          address: data.address || '',
          certificate_url: data.certificateUrl,
        });
      } else if (data.role === 'ngo') {
        await supabase.from('ngos').insert({
          user_id: userId,
          ngo_name: data.ngoName || '',
          registration_number: data.registrationNumber || '',
          mobile_number: data.mobileNumber,
          email: data.email,
          city: data.city || '',
          address: data.address || '',
          certificate_url: data.certificateUrl,
        });
      }

      return { error: null };
    } catch (error) {
      console.error('Sign up error:', error);
      return { error: error as Error };
    }
  };

  const signIn = async (email: string, password: string): Promise<{ error: Error | null }> => {
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) throw error;
      return { error: null };
    } catch (error) {
      console.error('Sign in error:', error);
      return { error: error as Error };
    }
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    setRole(null);
    setNgoData(null);
    setDonorData(null);
    setOrphanageData(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        role,
        ngoData,
        donorData,
        orphanageData,
        isLoading,
        isAuthenticated: !!user,
        signUp,
        signIn,
        signOut,
        refreshUserData,
      }}
    >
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
