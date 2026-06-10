import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react';
import type { User, UserRole } from '../types';
import { hasPermission, getAccessibleModules } from '../lib/rbac';
import type { ModuleName, ActionName } from '../types';

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  can: (module: ModuleName, action: ActionName) => boolean;
  accessibleModules: ModuleName[];
}

const AuthContext = createContext<AuthContextType | null>(null);

const DEMO_USERS: User[] = [
  { id: '1', email: 'admin@medcollege.edu', full_name: 'Dr. Admin User', role: 'admin', employee_id: 'EMP001', department: 'Microbiology', is_active: true },
  { id: '2', email: 'tech@medcollege.edu', full_name: 'Rajesh Kumar', role: 'lab_technician', employee_id: 'EMP002', department: 'Microbiology', is_active: true },
  { id: '3', email: 'micro@medcollege.edu', full_name: 'Dr. Priya Sharma', role: 'microbiologist', employee_id: 'EMP003', department: 'Microbiology', is_active: true },
  { id: '4', email: 'path@medcollege.edu', full_name: 'Dr. Anand Mehta', role: 'pathologist', employee_id: 'EMP004', department: 'Pathology', is_active: true },
  { id: '5', email: 'reception@medcollege.edu', full_name: 'Sunita Devi', role: 'receptionist', employee_id: 'EMP005', department: 'Registration', is_active: true },
  { id: '6', email: 'student@medcollege.edu', full_name: 'Amit Patel', role: 'student', employee_id: 'STU2024001', department: 'MBBS', is_active: true },
  { id: '7', email: 'research@medcollege.edu', full_name: 'Dr. Kavita Rao', role: 'researcher', employee_id: 'EMP006', department: 'Research', is_active: true },
  { id: '8', email: 'inventory@medcollege.edu', full_name: 'Mohammed Ali', role: 'inventory_manager', employee_id: 'EMP007', department: 'Stores', is_active: true },
  { id: '9', email: 'quality@medcollege.edu', full_name: 'Dr. Neha Gupta', role: 'quality_officer', employee_id: 'EMP008', department: 'Quality', is_active: true },
];

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const stored = localStorage.getItem('lims_user');
    if (stored) {
      try {
        setUser(JSON.parse(stored));
      } catch {
        localStorage.removeItem('lims_user');
      }
    }
    setIsLoading(false);
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    try {
      const response = await fetch('/api/erp-login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      if (response.ok) {
        const data = await response.json();
        if (data.success && data.data?.user) {
          setUser(data.data.user);
          localStorage.setItem('lims_user', JSON.stringify(data.data.user));
          return { success: true };
        }
      }
    } catch {
      // Fall through to demo login
    }

    const demoUser = DEMO_USERS.find((u) => u.email === email);
    if (demoUser && password === 'demo123') {
      setUser(demoUser);
      localStorage.setItem('lims_user', JSON.stringify(demoUser));
      return { success: true };
    }

    return { success: false, error: 'Invalid email or password' };
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    localStorage.removeItem('lims_user');
  }, []);

  const can = useCallback(
    (module: ModuleName, action: ActionName) => {
      if (!user) return false;
      return hasPermission(user.role, module, action);
    },
    [user]
  );

  const accessibleModules = user ? getAccessibleModules(user.role) : [];

  return (
    <AuthContext.Provider value={{ user, isLoading, login, logout, can, accessibleModules }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}

export function useRole(): UserRole | null {
  const { user } = useAuth();
  return user?.role ?? null;
}
