// src/store/authStore.ts
import { create } from 'zustand';
import { supabase } from '@/lib/supabase';
import { User } from '@supabase/supabase-js';
import { useChatStore } from './chatStore';

interface AuthState {
  user: User | null;
  loading: boolean;
  signUp: (email: string, password: string) => Promise<{ error: any }>;
  signIn: (email: string, password: string) => Promise<{ error: any }>;
  signOut: () => Promise<void>;
  initialize: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  loading: true,

  initialize: async () => {
    try {
      const { data: { session }, error } = await supabase.auth.getSession();
      
      if (error) {
        console.error('Session error:', error);
      }
      
      set({ user: session?.user ?? null, loading: false });

      supabase.auth.onAuthStateChange((_event, session) => {
        console.log('Auth state changed:', _event, session?.user?.email);

        // FIX: Clear all chat state when user signs out or switches
        // This prevents User 2 from seeing User 1's chats/messages
        if (_event === 'SIGNED_OUT') {
          useChatStore.getState().resetStore();
        }

        set({ user: session?.user ?? null });
      });
    } catch (error) {
      console.error('Initialize error:', error);
      set({ loading: false });
    }
  },

  signUp: async (email: string, password: string) => {
    try {
      console.log('Attempting signup for:', email);
      
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: window.location.origin + '/chat',
        }
      });

      if (error) {
        console.error('Signup error:', error);
        return { error };
      }

      console.log('Signup successful:', data);
      
      // If email confirmation is disabled, user will be logged in immediately
      if (data.user && !data.user.email_confirmed_at) {
        console.log('User created, email confirmation pending');
      }

      return { error: null };
    } catch (error) {
      console.error('Signup exception:', error);
      return { error };
    }
  },

  signIn: async (email: string, password: string) => {
    try {
      console.log('Attempting signin for:', email);
      
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        console.error('Signin error:', error);
        return { error };
      }

      console.log('Signin successful:', data.user?.email);
      return { error: null };
    } catch (error) {
      console.error('Signin exception:', error);
      return { error };
    }
  },

  signOut: async () => {
    try {
      // FIX: Clear chat store before signing out so state is wiped immediately,
      // not just when onAuthStateChange fires (which can have a slight delay)
      useChatStore.getState().resetStore();

      await supabase.auth.signOut();
      set({ user: null });
      console.log('Signed out successfully');
    } catch (error) {
      console.error('Signout error:', error);
    }
  },
}));