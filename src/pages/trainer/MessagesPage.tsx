import React from 'react';
import { motion } from 'framer-motion';
import { MessageCircle, User, ChevronRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { fetchStudents } from '@/services/strapi';

export default function MessagesPage() {
  const navigate = useNavigate();

  // FETCH: Alunos vinculados ao Treinador
  const { data: students = [], isLoading } = useQuery({
    queryKey: ['students-chat'],
    queryFn: async () => {
      const data = await fetchStudents();
      return data.map((s: any) => ({
        id: s.id,
        name: s.attributes?.name || s.name,
        email: s.attributes?.email || s.email,
        userId: s.attributes?.users_permissions_user?.data?.id || null,
      }));
    },
  });

  return (
    <div className="px-4 py-6 safe-area-top h-screen flex flex-col">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6"
      >
        <h1 className="fitness-page-title">Mensagens</h1>
        <p className="text-muted-foreground text-sm mt-1">Converse com seus alunos em tempo real</p>
      </motion.div>

      {/* Conversations List */}
      <div className="flex-1 overflow-y-auto space-y-3 pb-24">
        {isLoading ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground animate-pulse text-sm">Carregando conversas...</p>
          </div>
        ) : students.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
            <div className="w-20 h-20 rounded-full bg-accent flex items-center justify-center text-primary mb-6">
              <MessageCircle className="w-10 h-10" />
            </div>
            <h2 className="text-xl font-bold text-foreground mb-2">Sua caixa de entrada está vazia</h2>
            <p className="text-muted-foreground mb-8 text-sm">
              Você terá mensagens aqui quando tiver cadastrado alunos.
            </p>
            <button
              onClick={() => navigate('/trainer/students')}
              className="fitness-button-primary w-full max-w-xs"
            >
              Ir para Meus Alunos
            </button>
          </div>
        ) : (
          students.map((student: any, index: number) => (
            <motion.div
              key={student.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.05 }}
              onClick={() => navigate(`/trainer/chat/${student.userId || student.id}`, { state: { studentName: student.name } })}
              className="fitness-card p-4 flex items-center gap-4 active:scale-[0.98] transition-all cursor-pointer border border-border/50"
            >
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary flex-shrink-0">
                <User className="w-6 h-6" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-bold text-foreground truncate">{student.name}</h3>
                <p className="text-xs text-muted-foreground truncate">{student.email}</p>
              </div>
              <ChevronRight className="w-5 h-5 text-muted-foreground opacity-50" />
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
}
