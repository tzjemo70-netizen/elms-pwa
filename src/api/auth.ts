import { supabase, handleResponse } from '../lib/supabase';
import type { User, Session, ApiResponse } from '../types';
import { SESSION_KEY } from '../utils/constants';

export const authApi = {
  async login(email: string, password: string): Promise<ApiResponse<{ role: string; redirect: string }>> {
    const { data: user, error } = await handleResponse<User>(
      supabase.from('employees').select('*').eq('email', email).single()
    );

    if (error || !user) {
      return { success: false, message: 'Invalid email or password' };
    }

    if (user.password !== password) {
      return { success: false, message: 'Invalid email or password' };
    }

    if (user.status !== 'active') {
      return { success: false, message: `Account is ${user.status}` };
    }

    const session: Session = {
      userId: user.id,
      role: user.role,
      name: user.name,
      email: user.email,
      department: user.department,
    };
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));

    const redirects: Record<string, string> = {
      admin: '/admin/dashboard',
      hr: '/hr/dashboard',
      hod: '/hod/dashboard',
      employee: '/employee/dashboard',
    };

    return {
      success: true,
      data: {
        role: user.role,
        redirect: redirects[user.role] || '/employee/dashboard',
      },
    };
  },

  logout(): void {
    localStorage.removeItem(SESSION_KEY);
    window.location.href = '/login';
  },

  getSession(): Session | null {
    const session = localStorage.getItem(SESSION_KEY);
    return session ? JSON.parse(session) : null;
  },

  isAuthenticated(): boolean {
    return !!localStorage.getItem(SESSION_KEY);
  },

  async getCurrentUser(): Promise<User | null> {
    const session = this.getSession();
    if (!session) return null;

    const { data } = await handleResponse<User>(
      supabase.from('employees').select('*').eq('id', session.userId).single()
    );
    return data;
  },

  async changePassword(oldPassword: string, newPassword: string, confirmPassword: string): Promise<ApiResponse> {
    const session = this.getSession();
    if (!session) {
      return { success: false, message: 'Not logged in' };
    }

    const { data: user } = await handleResponse<{ password: string }>(
      supabase.from('employees').select('password').eq('id', session.userId).single()
    );

    if (!user || user.password !== oldPassword) {
      return { success: false, message: 'Current password is incorrect' };
    }

    if (newPassword.length < 6) {
      return { success: false, message: 'New password must be at least 6 characters' };
    }

    if (newPassword !== confirmPassword) {
      return { success: false, message: 'New passwords do not match' };
    }

    const { error } = await handleResponse(
      supabase.from('employees').update({ password: newPassword }).eq('id', session.userId)
    );

    if (error) {
      return { success: false, message: error };
    }

    return { success: true, message: 'Password changed successfully' };
  },
};
