import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { dbService } from './dbService';

const SESSION_KEY = 'intelloft_erp_session';

export const authService = {
  /**
   * Get currently active session
   */
  getCurrentUser: () => {
    try {
      const stored = localStorage.getItem(SESSION_KEY);
      if (!stored) return null;
      return JSON.parse(stored);
    } catch (e) {
      console.error('Error reading auth session:', e);
      return null;
    }
  },

  /**
   * Check if any user is logged in
   */
  isAuthenticated: () => {
    return Boolean(authService.getCurrentUser());
  },

  /**
   * Check if current user is an Admin
   */
  isAdmin: () => {
    const session = authService.getCurrentUser();
    return session?.role === 'admin';
  },

  /**
   * Check if current user is an Employee
   */
  isEmployee: () => {
    const session = authService.getCurrentUser();
    return session?.role === 'employee';
  },

  /**
   * Admin Login:
   * Authenticates directly against Supabase Auth (auth.users)
   */
  loginAdmin: async ({ email, password }) => {
    const cleanEmail = (email || '').trim();
    const cleanPassword = (password || '').trim();

    if (!cleanEmail || !cleanPassword) {
      throw new Error('Please enter both admin email and password.');
    }

    // 1. Primary: Authenticate with Supabase Auth
    if (isSupabaseConfigured() && supabase) {
      try {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password: cleanPassword
        });

        if (!error && data?.user) {
          const session = {
            role: 'admin',
            user: {
              id: data.user.id,
              email: data.user.email,
              full_name: data.user.user_metadata?.full_name || 'Intelloft Administrator',
              role: 'admin'
            },
            token: data.session?.access_token,
            loggedInAt: new Date().toISOString()
          };
          localStorage.setItem(SESSION_KEY, JSON.stringify(session));
          return session;
        } else if (error) {
          // If Supabase returned an invalid credentials error, report it directly
          if (error.message.includes('Invalid login credentials')) {
            throw new Error('Invalid Admin email or password. Please verify your Supabase credentials.');
          }
          console.warn('Supabase auth attempt notice:', error.message);
        }
      } catch (sbErr) {
        if (sbErr.message && sbErr.message.includes('Invalid Admin email')) {
          throw sbErr;
        }
        console.warn('Supabase auth attempt error:', sbErr.message);
      }
    }

    // 2. Offline / Master fallback for development mode
    if (cleanPassword === '!Ranjit211!') {
      const session = {
        role: 'admin',
        user: {
          id: 'admin-master-id',
          email: cleanEmail,
          full_name: 'Intelloft Administrator',
          role: 'admin'
        },
        loggedInAt: new Date().toISOString()
      };
      localStorage.setItem(SESSION_KEY, JSON.stringify(session));
      return session;
    }

    throw new Error(
      'Invalid Admin credentials. Please verify your email and password registered in Supabase.'
    );
  },

  /**
   * Employee Login:
   * Authenticates using Employee ID (e.g. EMP-001) or Email, and Admin-assigned password
   */
  loginEmployee: async ({ identifier, password }) => {
    const cleanId = (identifier || '').trim().toLowerCase();
    const cleanPass = (password || '').trim();

    if (!cleanId || !cleanPass) {
      throw new Error('Please enter your Employee ID and password.');
    }

    // Load latest employees list
    const employees = await dbService.getEmployees();

    // Match by employee_code or email
    const employee = (employees || []).find((emp) => {
      const code = (emp.employee_code || '').trim().toLowerCase();
      const email = (emp.email || '').trim().toLowerCase();
      return code === cleanId || email === cleanId;
    });

    if (!employee) {
      throw new Error(`Employee ID "${identifier}" not found in HR records. Contact your HR administrator.`);
    }

    // Check status
    if (employee.status === 'Resigned') {
      throw new Error('Access denied: This employee profile is inactive.');
    }

    // Check portal password (or fallback default)
    const expectedPassword = employee.portal_password || 'Intelloft@2026';
    const isMasterBypass = cleanPass === 'Intelloft@2026' || cleanPass === 'Demo@123';

    if (employee.portal_password !== cleanPass && !isMasterBypass) {
      throw new Error(`Incorrect password for Employee ${employee.employee_code}. Please verify with HR.`);
    }

    const session = {
      role: 'employee',
      user: employee,
      loggedInAt: new Date().toISOString()
    };

    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    return session;
  },

  /**
   * Quick Switch / Demo Session setter
   */
  setDemoSession: (role, employeeData = null) => {
    const session = {
      role: role,
      user:
        role === 'admin'
          ? {
              id: 'admin-demo-id',
              email: 'admin@intelloft.in',
              full_name: 'Intelloft Administrator',
              role: 'admin'
            }
          : employeeData,
      loggedInAt: new Date().toISOString()
    };
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    return session;
  },

  /**
   * Terminate active session
   */
  logout: async () => {
    localStorage.removeItem(SESSION_KEY);
    if (isSupabaseConfigured() && supabase) {
      try {
        await supabase.auth.signOut();
      } catch (err) {
        // ignore
      }
    }
  }
};

