import { createClient, SupabaseClient } from '@supabase/supabase-js';

// Get Supabase URL and Anon Key from environment (optional for local development)
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Only create Supabase client if environment variables are provided
let supabase: SupabaseClient | null = null;
if (supabaseUrl && supabaseAnonKey) {
  supabase = createClient(supabaseUrl, supabaseAnonKey, {
    auth: {
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: true
    }
  });
} else {
  console.log('Supabase not configured - using local API only');
}

// Export Supabase client (may be null if not configured)
export { supabase };

// Database types for authentication
export interface Profile {
  id: string;
  email: string;
  role: 'admin' | 'teacher' | 'student' | 'guardian';
  first_name: string;
  last_name: string;
  created_at: string;
  updated_at: string;
}

export interface AuthUser {
  id: string;
  email: string;
  role: 'admin' | 'teacher' | 'student' | 'guardian';
  firstName: string;
  lastName: string;
}

// Auth helper functions
export const authHelpers = {
  // Sign in with email and password
  signIn: async (email: string, password: string) => {
    if (!supabase) return { data: null, error: new Error('Supabase not configured - using local authentication') };
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    return { data, error };
  },

  // Sign up new user (admin only)
  signUp: async (email: string, password: string, role: string, firstName: string, lastName: string) => {
    if (!supabase) return { data: null, error: new Error('Supabase not configured - using local authentication') };
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          role,
          first_name: firstName,
          last_name: lastName,
        }
      }
    });
    return { data, error };
  },

  // Sign out
  signOut: async () => {
    if (!supabase) return { error: new Error('Supabase not configured - using local authentication') };
    const { error } = await supabase.auth.signOut();
    return { error };
  },

  // Reset password
  resetPassword: async (email: string) => {
    if (!supabase) return { data: null, error: new Error('Supabase not configured - using local authentication') };
    const { data, error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/auth?tab=reset-password`,
    });
    return { data, error };
  },

  // Update password
  updatePassword: async (password: string) => {
    if (!supabase) return { data: null, error: new Error('Supabase not configured - using local authentication') };
    const { data, error } = await supabase.auth.updateUser({
      password,
    });
    return { data, error };
  },

  // Get current session
  getSession: async () => {
    if (!supabase) return { data: null, error: new Error('Supabase not configured - using local authentication') };
    const { data, error } = await supabase.auth.getSession();
    return { data, error };
  },

  // Get user profile from database
  getUserProfile: async (userId: string): Promise<{ data: AuthUser | null; error: any }> => {
    if (!supabase) return { data: null, error: new Error('Supabase not configured - using local authentication') };
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();

      if (error) throw error;

      if (data) {
        const authUser: AuthUser = {
          id: data.id,
          email: data.email,
          role: data.role,
          firstName: data.first_name,
          lastName: data.last_name,
        };
        return { data: authUser, error: null };
      }

      return { data: null, error: null };
    } catch (error) {
      return { data: null, error };
    }
  },

  // Create or update user profile
  upsertProfile: async (userId: string, profile: Partial<Profile>) => {
    if (!supabase) return { data: null, error: new Error('Supabase not configured - using local authentication') };
    const { data, error } = await supabase
      .from('profiles')
      .upsert({
        id: userId,
        ...profile,
        updated_at: new Date().toISOString(),
      })
      .select()
      .single();

    return { data, error };
  },
};