import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Send, Smile, Plus, Video, Info } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { chatService, ChatMessage } from '@/services/supabase';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

export default function StudentChatPage() {
  const { user } = useAuth();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const scrollRef = useRef<HTMLDivElement>(null);

  // ID do Trainer - Por enquanto fixo como 1 (Admin) ou o ID que você preferir
  // Idealmente buscaríamos o trainer relacionado ao aluno via Strapi
  const trainerId = '1'; 

  useEffect(() => {
    if (!user) return;

    // 1. Buscar histórico
    const loadHistory = async () => {
      try {
        const history = await chatService.getMessageHistory(user.id.toString(), trainerId);
        setMessages(history);
      } catch (error) {
        console.error('Erro ao carregar chat:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadHistory();

    // 2. Ouvir novas mensagens
    const subscription = chatService.subscribeToMessages(user.id.toString(), (msg) => {
      setMessages((prev) => [...prev, msg]);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [user]);

  useEffect(() => {
    // Scroll para o fim quando novas mensagens chegarem
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSendMessage = async () => {
    if (!newMessage.trim() || !user) return;

    const text = newMessage;
    setNewMessage('');

    try {
      const sentMsg = await chatService.sendMessage(user.id.toString(), trainerId, text);
      setMessages((prev) => [...prev, sentMsg]);
    } catch (error) {
      alert('Erro ao enviar mensagem. Tente novamente.');
    }
  };

  const quickReplies = ['Valeu, coach!', 'Vou ver agora', 'Tudo certo!'];

  if (isLoading) {
    return (
      <div className="h-screen flex items-center justify-center bg-background">
        <p className="text-muted-foreground animate-pulse">Carregando conversa...</p>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-background">
      {/* Chat Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center gap-3 px-4 py-4 border-b border-border bg-card safe-area-top"
      >
        <div className="w-12 h-12 rounded-full bg-accent flex items-center justify-center relative">
          <span className="text-primary font-bold text-lg">C</span>
        </div>
        
        <div className="flex-1">
          <h2 className="font-semibold text-foreground">Meu Coach</h2>
          <p className="text-xs text-primary font-medium">ONLINE AGORA</p>
        </div>
        
        <button className="w-10 h-10 rounded-full flex items-center justify-center text-muted-foreground">
          <Video className="w-5 h-5" />
        </button>
        <button className="w-10 h-10 rounded-full flex items-center justify-center text-muted-foreground">
          <Info className="w-5 h-5" />
        </button>
      </motion.div>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4 pb-32 scroll-smooth">
        <div className="flex justify-center">
          <span className="text-xs text-muted-foreground bg-muted px-3 py-1 rounded-full uppercase">
            Início da conversa
          </span>
        </div>

        {messages.map((msg, index) => {
          const isMe = msg.sender_id === user?.id.toString();
          return (
            <motion.div
              key={msg.id || index}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}
            >
              <div className={`max-w-[80%] ${isMe ? 'order-1' : 'order-2'}`}>
                <div className={`rounded-2xl px-4 py-3 ${
                  isMe 
                    ? 'bg-primary text-primary-foreground rounded-br-md shadow-lg shadow-primary/20' 
                    : 'bg-card text-foreground rounded-bl-md shadow-card border border-border/50'
                }`}>
                  <p className="text-sm">{msg.text}</p>
                </div>
                <p className={`text-[10px] text-muted-foreground mt-1 flex items-center gap-1 ${isMe ? 'justify-end' : ''}`}>
                  {msg.created_at ? format(new Date(msg.created_at), 'HH:mm', { locale: ptBR }) : ''} 
                  {isMe && <span className="text-primary">✓✓</span>}
                </p>
              </div>
            </motion.div>
          );
        })}

        {/* Quick Replies */}
        {messages.length < 5 && (
          <div className="flex gap-2 overflow-x-auto scrollbar-hide py-4">
            {quickReplies.map((reply) => (
              <button
                key={reply}
                onClick={() => setNewMessage(reply)}
                className="flex-shrink-0 bg-card border border-border rounded-full px-4 py-2 text-xs text-foreground hover:bg-accent transition-colors shadow-sm"
              >
                {reply}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Input */}
      <div className="fixed bottom-20 left-0 right-0 p-4 border-t border-border bg-card/80 backdrop-blur-lg">
        <div className="flex items-center gap-3 max-w-lg mx-auto">
          <button className="w-10 h-10 rounded-full bg-muted flex items-center justify-center text-muted-foreground flex-shrink-0">
            <Plus className="w-5 h-5" />
          </button>
          
          <div className="flex-1 relative">
            <input
              type="text"
              placeholder="Digite uma mensagem..."
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
              className="fitness-input pr-12"
            />
            <button className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">
              <Smile className="w-5 h-5" />
            </button>
          </div>

          <button 
            onClick={handleSendMessage}
            disabled={!newMessage.trim()}
            className="w-12 h-12 rounded-full bg-primary flex items-center justify-center shadow-button disabled:opacity-50 transition-all active:scale-95 flex-shrink-0"
          >
            <Send className="w-5 h-5 text-primary-foreground" />
          </button>
        </div>
      </div>
    </div>
  );
}
