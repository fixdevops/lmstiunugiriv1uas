import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, Role } from '../types';

// Ini adalah mock Supabase client karena setup aslinya butuh URL & Anon Key
// Di project nyata, gunakan: createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
const MockSupabaseClient = {
  auth: {
    // Simulasi get session
    getSession: async () => ({ data: { session: null }, error: null }),
  }
};

interface SupabaseContextType {
  supabase: typeof MockSupabaseClient;
  user: User | null;
  login: (role: Role) => void;
  logout: () => void;
}

const SupabaseContext = createContext<SupabaseContextType | undefined>(undefined);

export const SupabaseProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);

  // Mock login function for UI testing
  const login = (role: Role) => {
    setUser({
      id: '123',
      email: `${role}@lms.ac.id`,
      name: `User ${role.toUpperCase()}`,
      role: role,
      nim_nip: role === 'mahasiswa' ? '2024001' : '1980001'
    });
  };

  const logout = () => setUser(null);

  return (
    <SupabaseContext.Provider value={{ supabase: MockSupabaseClient, user, login, logout }}>
      {children}
    </SupabaseContext.Provider>
  );
};

export const useSupabase = () => {
  const context = useContext(SupabaseContext);
  if (context === undefined) {
    throw new Error('useSupabase must be used within a SupabaseProvider');
  }
  return context;
};
