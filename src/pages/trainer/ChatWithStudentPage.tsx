
import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Send, Smile, Plus, ChevronLeft, Video, Info, User } from 'lucide-react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { chatService, ChatMessage } from '@/services/supabase';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

export default function ChatWithStudentPage() {
  const { userId } = useParams<{ userId: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const scrollRef = useRef<HTMLDivElement>(null);

  const studentName = (location.state as any)?.studentName || 'Aluno';

  useEffect(() => {
    if (!user || !userId) return;

    // 1. Buscar histórico
    const loadHistory = async () => {
      try {
        const history = await chatService.getMessageHistory(user.id.toString(), userId);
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
      // Só adicionar se for do aluno que estamos conversando
      if (msg.sender_id === userId) {
        setMessages((prev) => [...prev, msg]);
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [user, userId]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSendMessage = async () => {
    if (!newMessage.trim() || !user || !userId) return;

    const text = newMessage;
    setNewMessage('');

    try {
      const sentMsg = await chatService.sendMessage(user.id.toString(), userId, text);
      setMessages((prev) => [...prev, sentMsg]);
    } catch (error) {
      alert('Erro ao enviar mensagem.');
    }
  };

  if (isLoading) {
    return (
      <div className="h-screen flex items-center justify-center bg-background">
        <p className="text-muted-foreground animate-pulse text-sm">Carregando mensagens...</p>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-background safe-area-top overflow-hidden">
      {/* Chat Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center gap-3 px-4 py-4 border-b border-border bg-card/80 backdrop-blur-lg"
      >
        <button 
          onClick={() => navigate(-1)}
          className="w-10 h-10 rounded-full flex items-center justify-center text-muted-foreground hover:bg-accent transition-colors"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>

        <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
          <User className="w-5 h-5" />
        </div>
        
        <div className="flex-1 min-w-0">
          <h2 className="font-bold text-foreground truncate">{studentName}</h2>
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
            <span className="text-[10px] text-primary font-bold uppercase tracking-wider">Online</span>
          </div>
        </div>
        
        <div className="flex items-center gap-1">
          <button className="w-10 h-10 rounded-full flex items-center justify-center text-muted-foreground hover:bg-accent">
            <Video className="w-5 h-5" />
          </button>
          <button className="w-10 h-10 rounded-full flex items-center justify-center text-muted-foreground hover:bg-accent">
            <Info className="w-5 h-5" />
          </button>
        </div>
      </motion.div>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4 pb-32">
        <div className="flex justify-center mb-6">
          <span className="text-[10px] text-muted-foreground bg-muted/50 border border-border/50 px-3 py-1 rounded-full uppercase font-medium">
            Hoje
          </span>
        </div>

        {messages.map((msg, index) => {
          const isMe = msg.sender_id === user?.id.toString();
          return (
            <motion.div
              key={msg.id || index}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}
            >
              <div className={`max-w-[75%] ${isMe ? 'items-end' : 'items-start'} flex flex-col`}>
                <div className={`rounded-2xl px-4 py-3 ${
                  isMe 
                    ? 'bg-primary text-primary-foreground rounded-br-none shadow-lg shadow-primary/20' 
                    : 'bg-card text-foreground rounded-bl-none shadow-card border border-border/50'
                }`}>
                  <p className="text-sm leading-relaxed">{msg.text}</p>
                </div>
                <p className="text-[9px] text-muted-foreground mt-1 px-1">
                  {msg.created_at ? format(new Date(msg.created_at), 'HH:mm', { locale: ptBR }) : ''}
                </p>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Input */}
      <div className="fixed bottom-0 left-0 right-0 p-4 pb-8 border-t border-border bg-card/80 backdrop-blur-lg lg:relative lg:p-4 lg:border-t-0">
        <div className="flex items-center gap-3 max-w-2xl mx-auto bg-muted/30 p-1 rounded-full border border-border/50">
          <button className="w-10 h-10 rounded-full bg-card shadow-sm flex items-center justify-center text-muted-foreground flex-shrink-0 hover:bg-accent transition-colors">
            <Plus className="w-5 h-5" />
          </button>
          
          <input
            type="text"
            placeholder="Responder aluno..."
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
            className="flex-1 bg-transparent border-none focus:ring-0 text-sm px-2 py-2"
          />

          <button 
            onClick={handleSendMessage}
            disabled={!newMessage.trim()}
            className="w-10 h-10 rounded-full bg-primary flex items-center justify-center shadow-button disabled:opacity-50 transition-all active:scale-95 flex-shrink-0"
          >
            <Send className="w-4 h-4 text-primary-foreground" />
          </button>
        </div>
      </div>
    </div>
  );
}
