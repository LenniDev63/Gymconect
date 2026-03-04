import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mail, Lock, Eye, EyeOff, ArrowLeft, User, GraduationCap } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth, UserRole } from '@/contexts/AuthContext';

const logo = '/logo.png';

type AuthMode = 'select-role' | 'login' | 'register';

export default function LoginPage() {
  const navigate = useNavigate();
  const { login, register } = useAuth();
  const [mode, setMode] = useState<AuthMode>('select-role');
  const [role, setRole] = useState<UserRole>('student');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMsg(null);

    try {
      if (mode === 'login') {
        await login(formData.email, formData.password, role);
      } else {
        await register(formData.name, formData.email, formData.password, role);
      }
      navigate(role === 'trainer' ? '/trainer' : '/student');
    } catch (error: any) {
      console.error('Auth error:', error);
      setErrorMsg(error.message || 'Erro ao autenticar. Verifique suas credenciais.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRoleSelect = (selectedRole: UserRole) => {
    setRole(selectedRole);
    setMode('login');
  };

  const handleBack = () => {
    if (mode === 'login' || mode === 'register') {
      setMode('select-role');
    } else {
      navigate('/');
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col px-6 py-8 safe-area-top safe-area-bottom">
      {/* Header */}
      <motion.button
        initial={{ opacity: 0, x: -10 }}
        animate={{ opacity: 1, x: 0 }}
        onClick={handleBack}
        className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors w-fit mb-8"
      >
        <ArrowLeft className="w-5 h-5" />
        <span>Voltar</span>
      </motion.button>

      <div className="flex-1 flex flex-col justify-center max-w-sm mx-auto w-full">
        {/* Logo */}
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="flex justify-center mb-8"
        >
          <img
            src={logo}
            alt="Gymconnect"
            className="h-14 w-auto object-contain"
          />
        </motion.div>

        <AnimatePresence mode="wait">
          {mode === 'select-role' && (
            <motion.div
              key="select-role"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-6"
            >
              <div className="text-center mb-8">
                <h1 className="text-2xl font-bold text-foreground mb-2">Como você quer usar?</h1>
                <p className="text-muted-foreground">Selecione seu tipo de conta</p>
              </div>

              <button
                onClick={() => handleRoleSelect('trainer')}
                className="w-full fitness-card p-6 flex items-center gap-4 hover:shadow-card-hover transition-all group"
              >
                <div className="w-14 h-14 bg-primary/10 rounded-xl flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                  <User className="w-7 h-7 text-primary" />
                </div>
                <div className="text-left flex-1">
                  <h3 className="font-semibold text-foreground text-lg">Personal Trainer</h3>
                  <p className="text-muted-foreground text-sm">Gerencie alunos e treinos</p>
                </div>
              </button>

              <button
                onClick={() => handleRoleSelect('student')}
                className="w-full fitness-card p-6 flex items-center gap-4 hover:shadow-card-hover transition-all group"
              >
                <div className="w-14 h-14 bg-accent rounded-xl flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                  <GraduationCap className="w-7 h-7 text-primary" />
                </div>
                <div className="text-left flex-1">
                  <h3 className="font-semibold text-foreground text-lg">Aluno</h3>
                  <p className="text-muted-foreground text-sm">Acesse seus treinos e progresso</p>
                </div>
              </button>
            </motion.div>
          )}

          {(mode === 'login' || mode === 'register') && (
            <motion.div
              key="auth-form"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-6"
            >
              <div className="text-center mb-6">
                <div className="fitness-badge-primary mb-3 mx-auto w-fit">
                  {role === 'trainer' ? 'Personal Trainer' : 'Aluno'}
                </div>
                <h1 className="text-2xl font-bold text-foreground mb-2">
                  {mode === 'login' ? 'Bem-vindo de volta!' : 'Criar sua conta'}
                </h1>
                <p className="text-muted-foreground">
                  {mode === 'login' ? 'Entre com suas credenciais' : 'Preencha seus dados abaixo'}
                </p>
              </div>

              {errorMsg && (
                <div className="bg-destructive/10 border border-destructive/20 text-destructive text-sm p-3 rounded-lg text-center animate-shake">
                  {errorMsg}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                {mode === 'register' && (
                  <div>
                    <label className="fitness-label">Nome completo</label>
                    <input
                      type="text"
                      placeholder="Seu nome"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="fitness-input"
                      required
                    />
                  </div>
                )}

                <div>
                  <label className="fitness-label">E-mail</label>
                  <div className="relative">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                    <input
                      type="email"
                      placeholder="seu@email.com"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="fitness-input pl-12"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="fitness-label">Senha</label>
                  <div className="relative">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      placeholder="••••••••"
                      value={formData.password}
                      onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                      className="fitness-input pl-12 pr-12"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                    >
                      {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                </div>

                {mode === 'login' && (
                  <button type="button" className="text-primary text-sm font-medium hover:underline">
                    Esqueceu sua senha?
                  </button>
                )}

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full fitness-button-primary mt-6 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isLoading ? (
                    <span className="flex items-center justify-center gap-2">
                      <span className="w-5 h-5 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                      Aguarde...
                    </span>
                  ) : (
                    mode === 'login' ? 'Entrar' : 'Criar conta'
                  )}
                </button>
              </form>

              {/* Removed Social Login */}

              <p className="text-center text-muted-foreground mt-6">
                {mode === 'login' ? 'Não tem uma conta?' : 'Já tem uma conta?'}{' '}
                <button
                  type="button"
                  onClick={() => {
                    setMode(mode === 'login' ? 'register' : 'login');
                    if (mode === 'login') setRole('student'); // Sempre aluno ao registrar
                  }}
                  className="text-primary font-semibold hover:underline"
                >
                  {mode === 'login' ? 'Criar conta' : 'Entrar'}
                </button>
              </p>

              {mode === 'register' && (
                <p className="text-[10px] text-center text-muted-foreground/60 uppercase tracking-widest mt-4">
                  * Novas contas são criadas com perfil de Aluno
                </p>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
