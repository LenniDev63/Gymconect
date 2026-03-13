import { createClient as createSupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn('⚠️ Supabase URL ou Anon Key não configuradas em variáveis de ambiente.');
}

export const supabase = createSupabaseClient(
  supabaseUrl || '',
  supabaseAnonKey || ''
);

// Tipagem para as mensagens do chat
export interface ChatMessage {
  id?: string;
  sender_id: string; // ID do usuário no Strapi
  receiver_id: string; // ID do destinatário no Strapi
  text: string;
  created_at?: string;
  is_read?: boolean;
}

// Funções utilitárias de Chat
export const chatService = {
  // Enviar uma mensagem
  async sendMessage(sender_id: string, receiver_id: string, text: string) {
    const { data, error } = await supabase
      .from('messages')
      .insert([{ sender_id, receiver_id, text }])
      .select()
      .single();
    
    if (error) {
      console.error('❌ Erro ao enviar mensagem:', error);
      throw error;
    }
    return data as ChatMessage;
  },

  // Ouvir mensagens novas em tempo real para um usuário específico
  subscribeToMessages(userId: string, onMessageReceived: (message: ChatMessage) => void) {
    return supabase
      .channel(`chat:${userId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `receiver_id=eq.${userId}`
        },
        (payload) => {
          onMessageReceived(payload.new as ChatMessage);
        }
      )
      .subscribe();
  },

  // Buscar histórico de mensagens entre dois usuários
  async getMessageHistory(userId: string, otherUserId: string) {
    const { data, error } = await supabase
      .from('messages')
      .select('*')
      .or(`and(sender_id.eq.${userId},receiver_id.eq.${otherUserId}),and(sender_id.eq.${otherUserId},receiver_id.eq.${userId})`)
      .order('created_at', { ascending: true });

    if (error) {
      console.error('❌ Erro ao buscar histórico:', error);
      throw error;
    }
    return data as ChatMessage[];
  }
};
