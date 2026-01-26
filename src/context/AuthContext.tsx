import React, { createContext, useContext, useState, ReactNode } from 'react';
import { User, DonorUser, OrphanageUser, UserRole } from '@/types';

interface AuthContextType {
  user: User | DonorUser | OrphanageUser | null;
  isAuthenticated: boolean;
  login: (email: string, password: string, role: UserRole) => Promise<boolean>;
  register: (data: RegisterData) => Promise<boolean>;
  logout: () => void;
}

interface RegisterData {
  role: UserRole;
  email: string;
  password: string;
  mobileNumber: string;
  fullName?: string;
  orphanageName?: string;
  city?: string;
  address?: string;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | DonorUser | OrphanageUser | null>(null);

  const login = async (email: string, password: string, role: UserRole): Promise<boolean> => {
    // Mock login - in production, this would call an API
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    if (role === 'donor') {
      const donorUser: DonorUser = {
        id: 'donor-' + Date.now(),
        email,
        role: 'donor',
        fullName: 'John Doe',
        mobileNumber: '9876543210',
        createdAt: new Date(),
      };
      setUser(donorUser);
    } else {
      const orphanageUser: OrphanageUser = {
        id: 'orphanage-' + Date.now(),
        email,
        role: 'orphanage',
        mobileNumber: '9876543210',
        orphanageName: 'Sunshine Children Home',
        location: {
          city: 'Mumbai',
          address: '123 Hope Street, Andheri West',
          latitude: 19.1364,
          longitude: 72.8296,
        },
        verificationStatus: 'approved',
        createdAt: new Date(),
      };
      setUser(orphanageUser);
    }
    
    return true;
  };

  const register = async (data: RegisterData): Promise<boolean> => {
    // Mock registration - in production, this would call an API
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    if (data.role === 'donor') {
      const donorUser: DonorUser = {
        id: 'donor-' + Date.now(),
        email: data.email,
        role: 'donor',
        fullName: data.fullName || '',
        mobileNumber: data.mobileNumber,
        createdAt: new Date(),
      };
      setUser(donorUser);
    } else {
      const orphanageUser: OrphanageUser = {
        id: 'orphanage-' + Date.now(),
        email: data.email,
        role: 'orphanage',
        mobileNumber: data.mobileNumber,
        orphanageName: data.orphanageName || '',
        location: {
          city: data.city || '',
          address: data.address || '',
          latitude: 19.0760,
          longitude: 72.8777,
        },
        verificationStatus: 'pending',
        createdAt: new Date(),
      };
      setUser(orphanageUser);
    }
    
    return true;
  };

  const logout = () => {
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, isAuthenticated: !!user, login, register, logout }}>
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
