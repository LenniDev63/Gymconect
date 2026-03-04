import React from 'react';
import { motion } from 'framer-motion';
import { Bell, Users, TrendingUp, Inbox } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { fetchStudents } from '@/services/strapi';

export default function TrainerDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();

  // Fetch true students to count active ones
  const { data: rawStudents = [] } = useQuery({
    queryKey: ['students'],
    queryFn: () => fetchStudents(),
  });
  const activeCount = rawStudents.filter((s: any) => s.attributes?.active ?? s.active ?? true).length;

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 }
  };

  return (
    <div className="px-4 py-6 safe-area-top">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between mb-6"
      >
        <div
          onClick={() => navigate('/trainer/profile')}
          className="flex items-center gap-3 cursor-pointer active:scale-95 transition-transform"
        >
          <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center overflow-hidden">
            {user?.avatar ? (
              <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
            ) : (
              <span className="text-primary font-bold text-lg">
                {user?.name?.charAt(0) || 'C'}
              </span>
            )}
          </div>
          <div>
            <p className="font-bold text-foreground">{user?.name || 'Carregando...'}</p>
          </div>
        </div>
        <button
          onClick={() => navigate('/notifications')}
          className="w-10 h-10 rounded-full bg-card shadow-card flex items-center justify-center relative active:scale-90 transition-transform"
        >
          <Bell className="w-5 h-5 text-muted-foreground" />
        </button>
      </motion.div>

      {/* Welcome */}
      <motion.h1
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="fitness-page-title mb-6"
      >
        Bem-vindo de volta, {user?.name?.split(' ')[0] || 'Coach'}!
      </motion.h1>

      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="space-y-6"
      >
        {/* Stats Cards */}
        <motion.div variants={item} className="grid grid-cols-2 gap-4">
          <div className="fitness-stat-card">
            <div className="flex items-center gap-2 text-muted-foreground">
              <Users className="w-4 h-4 text-primary" />
              <span className="text-sm">Alunos Ativos</span>
            </div>
            <div className="flex items-end justify-between">
              <span className="text-3xl font-bold text-foreground">{activeCount}</span>
            </div>
          </div>

          <div
            className="fitness-stat-card cursor-pointer hover:shadow-card-hover transition-all"
            onClick={() => navigate('/trainer/messages')}
          >
            <div className="flex items-center gap-2 text-muted-foreground">
              <Inbox className="w-4 h-4 text-primary" />
              <span className="text-sm">Mensagens</span>
            </div>
            <div className="flex items-end justify-between">
              <span className="text-xs text-muted-foreground mt-4">Caixa de entrada</span>
            </div>
          </div>
        </motion.div>

        {/* Empty state messages */}
        <motion.section variants={item}>
          <div className="flex items-center justify-between mb-4">
            <h2 className="fitness-section-title">Avisos e Novidades</h2>
          </div>
          <div className="fitness-card flex flex-col items-center justify-center py-10 text-center gap-3 bg-muted/20">
            <div className="w-12 h-12 rounded-full bg-accent flex items-center justify-center text-primary mb-2">
              <TrendingUp className="w-6 h-6" />
            </div>
            <p className="text-foreground font-semibold">Tudo pronto para começar!</p>
            <p className="text-sm text-muted-foreground px-4">
              Comece adicionando novos exercícios na biblioteca e crie seus primeiros alunos.
            </p>
          </div>
        </motion.section>
      </motion.div>
    </div>
  );
}
