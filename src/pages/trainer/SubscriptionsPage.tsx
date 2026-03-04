import React from 'react';
import { motion } from 'framer-motion';
import { AlertCircle, CheckCircle, Clock } from 'lucide-react';

const mockSubscriptions = [
  { id: 1, name: 'Lucas Silva', startDate: '01/12/2025', endDate: '01/01/2026', status: 'expiring', daysLeft: 3 },
  { id: 2, name: 'Maria Santos', startDate: '15/11/2025', endDate: '15/01/2026', status: 'active', daysLeft: 26 },
  { id: 3, name: 'João Pereira', startDate: '01/11/2025', endDate: '01/12/2025', status: 'expired', daysLeft: -19 },
  { id: 4, name: 'Ana Costa', startDate: '20/12/2025', endDate: '20/02/2026', status: 'active', daysLeft: 62 },
  { id: 5, name: 'Pedro Oliveira', startDate: '05/12/2025', endDate: '05/01/2026', status: 'expiring', daysLeft: 7 },
];

export default function SubscriptionsPage() {
  const getStatusBadge = (status: string, daysLeft: number) => {
    switch (status) {
      case 'active':
        return (
          <span className="fitness-badge-success flex items-center gap-1">
            <CheckCircle className="w-3 h-3" />
            Ativa
          </span>
        );
      case 'expiring':
        return (
          <span className="fitness-badge-warning flex items-center gap-1">
            <Clock className="w-3 h-3" />
            Vence em {daysLeft} dias
          </span>
        );
      case 'expired':
        return (
          <span className="fitness-badge-destructive flex items-center gap-1">
            <AlertCircle className="w-3 h-3" />
            Vencida
          </span>
        );
      default:
        return null;
    }
  };

  return (
    <div className="px-4 py-6 safe-area-top">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6"
      >
        <h1 className="fitness-page-title">Assinaturas</h1>
        <p className="text-muted-foreground text-sm mt-1">Gerencie as assinaturas dos seus alunos</p>
      </motion.div>

      {/* Stats */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="grid grid-cols-3 gap-3 mb-6"
      >
        <div className="fitness-card text-center">
          <p className="text-2xl font-bold text-foreground">
            {mockSubscriptions.filter(s => s.status === 'active').length}
          </p>
          <p className="text-xs text-muted-foreground">Ativas</p>
        </div>
        <div className="fitness-card text-center">
          <p className="text-2xl font-bold text-warning">
            {mockSubscriptions.filter(s => s.status === 'expiring').length}
          </p>
          <p className="text-xs text-muted-foreground">Vencendo</p>
        </div>
        <div className="fitness-card text-center">
          <p className="text-2xl font-bold text-destructive">
            {mockSubscriptions.filter(s => s.status === 'expired').length}
          </p>
          <p className="text-xs text-muted-foreground">Vencidas</p>
        </div>
      </motion.div>

      {/* Subscriptions List */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="space-y-3"
      >
        {mockSubscriptions.map((subscription, index) => (
          <motion.div
            key={subscription.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 + index * 0.05 }}
            className="fitness-card"
          >
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-accent flex items-center justify-center">
                  <span className="text-primary font-semibold">
                    {subscription.name.charAt(0)}
                  </span>
                </div>
                <h3 className="font-semibold text-foreground">{subscription.name}</h3>
              </div>
              {getStatusBadge(subscription.status, subscription.daysLeft)}
            </div>

            <div className="flex items-center justify-between text-sm">
              <div>
                <p className="text-muted-foreground">
                  Início: <span className="text-foreground">{subscription.startDate}</span>
                </p>
              </div>
              <div>
                <p className="text-muted-foreground">
                  Vencimento: <span className="text-foreground">{subscription.endDate}</span>
                </p>
              </div>
            </div>

            {(subscription.status === 'expiring' || subscription.status === 'expired') && (
              <button className="w-full fitness-button-primary mt-4 py-2.5">
                {subscription.status === 'expired' ? 'Renovar Assinatura' : 'Enviar Lembrete'}
              </button>
            )}
          </motion.div>
        ))}
      </motion.div>
    </div>
  );
}
