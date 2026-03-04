import React from 'react';
import { motion } from 'framer-motion';
import { MessageCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function MessagesPage() {
  const navigate = useNavigate();

  return (
    <div className="px-4 py-6 safe-area-top h-screen flex flex-col">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6"
      >
        <h1 className="fitness-page-title">Mensagens</h1>
        <p className="text-muted-foreground text-sm mt-1">Converse com seus alunos</p>
      </motion.div>

      {/* Conversations - Empty State */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.1 }}
        className="flex-1 flex flex-col items-center justify-center p-6 text-center"
      >
        <div className="w-20 h-20 rounded-full bg-accent flex items-center justify-center text-primary mb-6">
          <MessageCircle className="w-10 h-10" />
        </div>
        <h2 className="text-xl font-bold text-foreground mb-2">Sua caixa de entrada está vazia</h2>
        <p className="text-muted-foreground mb-8 text-balance">
          Você terá mensagens aqui quando tiver cadastrado alunos e eles começarem a interagir com os treinos.
        </p>

        <button
          onClick={() => navigate('/trainer/students')}
          className="fitness-button-primary w-full max-w-xs"
        >
          Ir para Meus Alunos
        </button>
      </motion.div>
    </div>
  );
}
