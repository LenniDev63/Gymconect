import React from 'react';
import { motion } from 'framer-motion';
import { Camera, ChevronRight, LogOut, Bell, HelpCircle, FileText, Users, UserCheck, Moon, Sun } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

import AvatarUpload from '@/components/AvatarUpload';

const menuItems = [
  { icon: Camera, label: 'Editar Perfil', path: '/trainer/profile/edit' },
  { icon: Bell, label: 'Notificações', path: '/trainer/profile/notifications' },
  { icon: HelpCircle, label: 'Ajuda & Suporte', path: '/trainer/profile/help' },
  { icon: FileText, label: 'Termos de Uso', path: '/trainer/profile/terms' },
];

export default function TrainerProfilePage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };
  const [isDarkMode, setIsDarkMode] = React.useState(
    document.documentElement.classList.contains('dark')
  );

  const toggleTheme = () => {
    if (isDarkMode) {
      document.documentElement.classList.remove('dark');
      setIsDarkMode(false);
    } else {
      document.documentElement.classList.add('dark');
      setIsDarkMode(true);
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
        <h1 className="fitness-page-title">Perfil</h1>
      </motion.div>

      {/* Profile Card */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="fitness-card flex flex-col items-center py-8 mb-4"
      >
        <AvatarUpload />

        <h2 className="text-xl font-bold text-foreground mb-1">
          {user?.name || 'João Silva'}
        </h2>
        <p className="text-muted-foreground text-sm">{user?.email || 'joao@email.com'}</p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="grid grid-cols-2 gap-3 mb-6"
      >
        <div className="fitness-card text-center py-4 px-1">
          <div className="flex items-center justify-center mb-2">
            <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
              <Users className="w-4 h-4 text-primary" />
            </div>
          </div>
          <p className="text-xl font-bold text-foreground">64</p>
          <p className="text-[10px] uppercase font-bold text-muted-foreground tracking-tight">Total Alunos</p>
        </div>

        <div className="fitness-card text-center py-4 px-1">
          <div className="flex items-center justify-center mb-2">
            <div className="w-8 h-8 rounded-lg bg-green-500/10 flex items-center justify-center">
              <UserCheck className="w-4 h-4 text-green-500" />
            </div>
          </div>
          <p className="text-xl font-bold text-foreground">52</p>
          <p className="text-[10px] uppercase font-bold text-muted-foreground tracking-tight">Ativos</p>
        </div>
      </motion.div>

      {/* Menu Items */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.25 }}
        className="fitness-card divide-y divide-border mb-6"
      >
        <div className="w-full flex items-center justify-between py-4 first:pt-2 last:pb-2">
          <div className="flex items-center gap-3">
            {isDarkMode ? (
              <Moon className="w-5 h-5 text-muted-foreground" />
            ) : (
              <Sun className="w-5 h-5 text-muted-foreground" />
            )}
            <span className="font-medium text-foreground">Modo Escuro</span>
          </div>
          <button
            onClick={toggleTheme}
            className={`w-12 h-6 rounded-full transition-colors relative ${isDarkMode ? 'bg-primary' : 'bg-muted'}`}
          >
            <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all duration-300 ${isDarkMode ? 'left-[26px]' : 'left-1'}`} />
          </button>
        </div>
        {menuItems.map((item) => (
          <button
            key={item.path}
            onClick={() => navigate(item.path)}
            className="w-full flex items-center justify-between py-4 first:pt-2 last:pb-2"
          >
            <div className="flex items-center gap-3">
              <item.icon className="w-5 h-5 text-muted-foreground" />
              <span className="font-medium text-foreground">{item.label}</span>
            </div>
            <ChevronRight className="w-5 h-5 text-muted-foreground" />
          </button>
        ))}
      </motion.div>

      {/* Logout */}
      <motion.button
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        onClick={handleLogout}
        className="w-full fitness-button-danger-outline flex items-center justify-center gap-3"
      >
        <LogOut className="w-5 h-5" />
        <span className="font-medium">Sair da Conta</span>
      </motion.button>
    </div>
  );
}
