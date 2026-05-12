// src/store/chatStore.ts
import { create } from 'zustand';
import { supabase } from '@/lib/supabase';
import type { Chat, Message } from '@/lib/supabase';
import { generateTravelPlanPDF, isTravelPlan } from '@/lib/pdfGenerator';

interface ChatState {
  chats: Chat[];
  currentChatId: string | null;
  messages: Message[];
  loading: boolean;

  // Travel plan specific
  pendingTravelPlan: {
    chatId: string;
    content: string;
    title: string;
  } | null;

  setPendingTravelPlan: (
    chatId: string,
    content: string,
    title: string
  ) => void;

  clearPendingTravelPlan: () => void;

  saveTravelPlan: () => Promise<void>;

  downloadTravelPlan: () => Promise<void>;
  
  // Chat operations
  fetchChats: () => Promise<void>;
  createChat: (title: string) => Promise<string | null>;
  deleteChat: (chatId: string) => Promise<void>;
  setCurrentChat: (chatId: string) => Promise<void>;
  
  // Message operations
  addMessage: (
    chatId: string,
    role: 'user' | 'assistant',
    content: string,
    modelType?: string
  ) => Promise<void>;

  fetchMessages: (chatId: string) => Promise<void>;
  
  // Utility
  generateChatTitle: (firstMessage: string) => string;

  // FIX: Reset all state on logout / user switch
  resetStore: () => void;
}

export const useChatStore = create<ChatState>((set, get) => ({
  chats: [],
  currentChatId: null,
  messages: [],
  loading: false,

  // Travel plan state
  pendingTravelPlan: null,

  // FIX: Clears everything so User 2 never sees User 1's data
  resetStore: () => {
    set({
      chats: [],
      currentChatId: null,
      messages: [],
      loading: false,
      pendingTravelPlan: null,
    });
  },

  setPendingTravelPlan: (
    chatId: string,
    content: string,
    title: string
  ) => {
    set({
      pendingTravelPlan: {
        chatId,
        content,
        title,
      },
    });
  },

  clearPendingTravelPlan: () => {
    set({ pendingTravelPlan: null });
  },

  saveTravelPlan: async () => {
    const { pendingTravelPlan } = get();

    if (!pendingTravelPlan) return;

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) return;

      const { error } = await supabase
        .from('travel_plans')
        .insert([
          {
            chat_id: pendingTravelPlan.chatId,
            user_id: user.id,
            title: pendingTravelPlan.title,
            content: pendingTravelPlan.content,
            status: 'approved',
          },
        ]);

      if (error) throw error;

      console.log('Travel plan saved to database');
    } catch (error) {
      console.error('Error saving travel plan:', error);
    }
  },

  downloadTravelPlan: async () => {
    const { pendingTravelPlan } = get();

    if (!pendingTravelPlan) return;

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) return;

      // Generate PDF
      generateTravelPlanPDF({
        title: pendingTravelPlan.title,
        content: pendingTravelPlan.content,
        userName: user.email?.split('@')[0] || 'Traveler',
        userEmail: user.email || '',
        createdAt: new Date(),
      });

      // Update status in database
      await supabase
        .from('travel_plans')
        .update({ status: 'downloaded' })
        .eq('chat_id', pendingTravelPlan.chatId);

      console.log('Travel plan downloaded');
    } catch (error) {
      console.error('Error downloading travel plan:', error);
    }
  },

  fetchChats: async () => {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) return;

      const { data, error } = await supabase
        .from('chats')
        .select('*')
        .eq('user_id', user.id)
        .order('updated_at', { ascending: false });

      if (error) throw error;

      set({ chats: data || [] });
    } catch (error) {
      console.error('Error fetching chats:', error);
    }
  },

  createChat: async (title: string) => {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) return null;

      const { data, error } = await supabase
        .from('chats')
        .insert([
          {
            user_id: user.id,
            title,
          },
        ])
        .select()
        .single();

      if (error) throw error;

      // Add to state
      set((state) => ({
        chats: [data, ...state.chats],
        currentChatId: data.id,
        messages: [],
      }));

      return data.id;
    } catch (error) {
      console.error('Error creating chat:', error);
      return null;
    }
  },

  deleteChat: async (chatId: string) => {
    try {
      const { error } = await supabase
        .from('chats')
        .delete()
        .eq('id', chatId);

      if (error) throw error;

      set((state) => ({
        chats: state.chats.filter((c) => c.id !== chatId),
        currentChatId:
          state.currentChatId === chatId
            ? null
            : state.currentChatId,
        messages:
          state.currentChatId === chatId
            ? []
            : state.messages,
      }));
    } catch (error) {
      console.error('Error deleting chat:', error);
    }
  },

  setCurrentChat: async (chatId: string) => {
    set({ currentChatId: chatId });
    await get().fetchMessages(chatId);
  },

  addMessage: async (
    chatId: string,
    role: 'user' | 'assistant',
    content: string,
    modelType?: string
  ) => {
    try {
      const { data, error } = await supabase
        .from('messages')
        .insert([
          {
            chat_id: chatId,
            role,
            content,
            model_type: modelType,
          },
        ])
        .select()
        .single();

      if (error) throw error;

      // Add to state
      set((state) => ({
        messages: [...state.messages, data],
      }));

      // Detect travel plan
      if (role === 'assistant' && isTravelPlan(content)) {
        const chat = get().chats.find((c) => c.id === chatId);

        get().setPendingTravelPlan(
          chatId,
          content,
          chat?.title || 'Travel Plan'
        );
      }

      // Update chat's updated_at
      await supabase
        .from('chats')
        .update({
          updated_at: new Date().toISOString(),
        })
        .eq('id', chatId);

    } catch (error) {
      console.error('Error adding message:', error);
    }
  },

  fetchMessages: async (chatId: string) => {
    try {
      set({ loading: true });

      const { data, error } = await supabase
        .from('messages')
        .select('*')
        .eq('chat_id', chatId)
        .order('created_at', { ascending: true });

      if (error) throw error;

      set({
        messages: data || [],
        loading: false,
      });
    } catch (error) {
      console.error('Error fetching messages:', error);

      set({ loading: false });
    }
  },

  generateChatTitle: (firstMessage: string) => {
    // Generate a short title from first message
    const words = firstMessage.split(' ').slice(0, 5);

    return (
      words.join(' ') +
      (firstMessage.split(' ').length > 5 ? '...' : '')
    );
  },
}));