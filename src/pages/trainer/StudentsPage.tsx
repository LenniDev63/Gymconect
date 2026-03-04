import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Plus, User as UserIcon, Pencil, Trash2, TrendingUp, Dumbbell, ListFilter, Mail, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchStudents, createStudent, updateStudent, deleteStudent, createStudentUser } from '@/services/strapi';

export default function StudentsPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<any | null>(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [studentToDelete, setStudentToDelete] = useState<any | null>(null);

  // FETCH: Students
  const { data: rawStudents = [], isLoading } = useQuery({
    queryKey: ['students'],
    queryFn: () => fetchStudents(),
  });

  const students = rawStudents.map((s: any) => ({
    id: s.id,
    name: s.attributes?.name || s.name,
    email: s.attributes?.email || s.email,
    telephone: s.attributes?.telephone || s.telephone,
    birthDate: s.attributes?.birthDate || s.birthDate,
    isActive: s.attributes?.active ?? s.active ?? true,
    userRelation: s.attributes?.users_permissions_user?.data?.id || null,
  }));

  const filteredStudents = students.filter((student: any) =>
    student.name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const activeCount = students.filter((s: any) => s.isActive).length;

  // MUTATIONS
  const deleteStudentMutation = useMutation({
    mutationFn: deleteStudent,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['students'] });
      setIsDeleteModalOpen(false);
      setStudentToDelete(null);
    }
  });

  const createStudentMutation = useMutation({
    mutationFn: createStudent,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['students'] });
      setIsModalOpen(false);
      setEditingStudent(null);
    }
  });

  const updateStudentMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: any }) => updateStudent(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['students'] });
      setIsModalOpen(false);
      setEditingStudent(null);
      // setIsModalOpen(false); // Moved to handleSaveStudent try block
      // setEditingStudent(null); // Moved to handleSaveStudent try block
    }
  });

  const handleSaveStudent = async (studentData: any) => {
    try {
      if (editingStudent) {
        await updateStudentMutation.mutateAsync({
          id: editingStudent.id,
          data: {
            name: studentData.name,
            email: studentData.email,
            telephone: Number(studentData.telephone) || null,
            birthDate: studentData.birthDate,
            active: true
          }
        });
      } else {
        // Formatar nascimento (YYYY-MM-DD -> DDMMYYYY para senha)
        const dateParts = studentData.birthDate.split('-'); // ex: 1995-08-25
        const generatedPassword = `${dateParts[2]}${dateParts[1]}${dateParts[0]}`;

        // 1. Criar o Usuário "Auth"
        let userId = null;
        try {
          // O username pode ser um slug ou proprio email
          const authRes = await createStudentUser(studentData.name.replace(/\s+/g, '').toLowerCase() + Math.floor(Math.random() * 1000), studentData.email, generatedPassword);
          userId = authRes?.user?.id;
        } catch (e) {
          console.warn('Erro ao criar usuário auth', e);
        }

        // 2. Criar a entidade Student linkando com o User (users_permissions_user)
        await createStudentMutation.mutateAsync({
          name: studentData.name,
          email: studentData.email,
          telephone: Number(studentData.telephone) || null,
          birthDate: studentData.birthDate,
          active: true,
          users_permissions_user: userId
        } as any);
      }
      setIsModalOpen(false);
      setEditingStudent(null);
    } catch (err: any) {
      alert("Erro ao salvar aluno: " + err.message);
      console.error(err);
    }
  };

  const handleEdit = (student: any) => {
    setEditingStudent(student);
    setIsModalOpen(true);
  };

  const handleDeleteClick = (student: any) => {
    setStudentToDelete(student);
    setIsDeleteModalOpen(true);
  };

  const handleDeleteConfirm = () => {
    if (studentToDelete) {
      deleteStudentMutation.mutate(studentToDelete.id);
    }
  };

  return (
    <div className="px-4 py-6 safe-area-top">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between mb-6"
      >
        <div className="flex items-center gap-3">
          <button className="w-10 h-10 rounded-full bg-card shadow-card flex items-center justify-center">
            <UserIcon className="w-5 h-5 text-muted-foreground" />
          </button>
          <h1 className="fitness-page-title">Meus Alunos</h1>
        </div>
        <button
          onClick={() => {
            setEditingStudent(null);
            setIsModalOpen(true);
          }}
          className="w-12 h-12 rounded-full bg-primary flex items-center justify-center shadow-[var(--shadow-button)]"
        >
          <Plus className="w-6 h-6 text-primary-foreground" />
        </button>
      </motion.div>

      {/* Search */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="relative mb-6 flex gap-3"
      >
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
          <input
            type="text"
            placeholder="Buscar alunos..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="fitness-input pl-12"
          />
        </div>
        <button className="w-12 h-12 rounded-xl bg-card border border-border flex items-center justify-center text-muted-foreground shadow-sm">
          <ListFilter className="w-5 h-5" />
        </button>
      </motion.div>

      {/* Active Count */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
        className="flex items-center justify-between mb-4"
      >
        <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
          Alunos Ativos ({activeCount})
        </span>
      </motion.div>

      {/* Students List */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="space-y-3"
      >
        {isLoading ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground font-medium animate-pulse">Carregando alunos...</p>
          </div>
        ) : filteredStudents.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground">Nenhum aluno encontrado.</p>
          </div>
        ) : (
          filteredStudents.map((student: any, index: number) => (
            <motion.div
              key={student.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 + (index % 10) * 0.05 }}
              className="fitness-card flex flex-col gap-4 p-5"
            >
              <div className="flex items-center gap-4">
                {/* Avatar */}
                <div className="relative flex-shrink-0">
                  <div className="w-16 h-16 rounded-full overflow-hidden bg-primary/10 flex items-center justify-center">
                    <UserIcon className="w-8 h-8 text-primary opacity-80" />
                  </div>
                  <span className={`absolute bottom-1 right-1 w-4 h-4 rounded-full border-2 border-card ${student.isActive ? 'bg-primary' : 'bg-muted-foreground'
                    }`} />
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <h3 className="text-lg font-bold text-foreground mb-0.5 truncate">{student.name}</h3>
                  <p className="text-sm text-muted-foreground truncate">{student.email}</p>
                </div>
              </div>

              {/* Actions Row */}
              <div className="flex items-center justify-between mt-2 pt-2 border-t border-border/50">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleEdit(student)}
                    className="w-10 h-10 rounded-full bg-accent/30 flex items-center justify-center text-muted-foreground hover:bg-accent/50 transition-colors"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDeleteClick(student)}
                    className="w-10 h-10 rounded-full bg-destructive/10 flex items-center justify-center text-destructive hover:bg-destructive/20 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => navigate(`/trainer/students/${student.id}/workouts`)}
                    className="w-10 h-10 rounded-full bg-primary flex items-center justify-center text-primary-foreground shadow-[var(--shadow-button)] shadow-primary/20 active:scale-95 transition-all"
                  >
                    <Dumbbell className="w-5 h-5" />
                  </button>
                  <button
                    onClick={() => navigate(`/trainer/students/${student.id}/progress`)}
                    className="w-10 h-10 rounded-full bg-accent/30 flex items-center justify-center text-foreground hover:bg-accent/50 transition-colors"
                  >
                    <TrendingUp className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </motion.div>
          ))
        )}
      </motion.div>

      <AnimatePresence>
        {isModalOpen && (
          <NewStudentModal
            student={editingStudent}
            onClose={() => {
              setIsModalOpen(false);
              setEditingStudent(null);
            }}
            onSave={handleSaveStudent}
          />
        )}
        {isDeleteModalOpen && (
          <DeleteConfirmationModal
            studentName={studentToDelete?.name || ''}
            onClose={() => {
              setIsDeleteModalOpen(false);
              setStudentToDelete(null);
            }}
            onConfirm={handleDeleteConfirm}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

function DeleteConfirmationModal({
  studentName,
  onClose,
  onConfirm
}: {
  studentName: string;
  onClose: () => void;
  onConfirm: () => void;
}) {
  const [confirmName, setConfirmName] = useState('');

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-background/80 backdrop-blur-sm z-[60] flex items-center justify-center px-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-sm bg-card rounded-3xl p-6 shadow-2xl border border-border"
      >
        <div className="flex flex-col items-center text-center">
          <div className="w-16 h-16 rounded-full bg-destructive/10 flex items-center justify-center text-destructive mb-4">
            <Trash2 className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-bold text-foreground mb-2">Excluir Aluno?</h2>
          <p className="text-sm text-muted-foreground mb-6">
            Esta ação não pode ser desfeita. Para confirmar, digite <strong>{studentName}</strong> abaixo:
          </p>

          <input
            type="text"
            placeholder="Nome do aluno"
            value={confirmName}
            onChange={(e) => setConfirmName(e.target.value)}
            className="fitness-input mb-6 text-center"
          />

          <div className="flex w-full gap-3">
            <button
              onClick={onClose}
              className="flex-1 py-3 rounded-2xl bg-muted text-muted-foreground font-semibold hover:bg-muted/80 transition-colors"
            >
              Cancelar
            </button>
            <button
              onClick={onConfirm}
              disabled={confirmName !== studentName}
              className="flex-1 py-3 rounded-2xl bg-destructive text-white font-semibold disabled:opacity-50 disabled:cursor-not-allowed hover:bg-destructive/90 transition-colors shadow-lg shadow-destructive/20"
            >
              Excluir
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

function NewStudentModal({
  student,
  onClose,
  onSave
}: {
  student?: any | null;
  onClose: () => void;
  onSave: (data: any) => void
}) {
  const [formData, setFormData] = useState({
    name: student?.name || '',
    email: student?.email || '',
    telephone: student?.telephone || '',
    birthDate: student?.birthDate || '',
  });

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center"
      onClick={onClose}
    >
      <motion.div
        initial={{ y: '100%' }}
        animate={{ y: 0 }}
        exit={{ y: '100%' }}
        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg bg-card rounded-t-3xl sm:rounded-3xl max-h-[90vh] overflow-y-auto border border-border/50 shadow-2xl"
      >
        {/* Handle */}
        <div className="flex justify-center pt-3 sm:hidden">
          <div className="w-12 h-1.5 bg-muted rounded-full" />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between p-6 pb-4">
          <div>
            <h2 className="text-xl font-bold text-foreground">
              {student ? 'Editar Aluno' : 'Novo Aluno'}
            </h2>
            <p className="text-sm text-muted-foreground mt-1">
              {student ? 'Atualize as informações do aluno.' : 'Cadastre e defina a senha para o aluno.'}
            </p>
          </div>
          <button
            onClick={onClose}
            className="w-10 h-10 rounded-full bg-muted flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="h-px bg-border/50" />

        {/* Form */}
        <div className="p-6 space-y-5">
          <div>
            <label className="fitness-label">
              Nome Completo <span className="text-destructive">*</span>
            </label>
            <input
              type="text"
              placeholder="Nome do aluno"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="fitness-input"
            />
          </div>

          <div>
            <label className="fitness-label">
              Email <span className="text-destructive">*</span>
            </label>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <input
                type="email"
                placeholder="email@exemplo.com"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="fitness-input pl-12"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="fitness-label">Data de Nascimento <span className="text-destructive">*</span></label>
              <input
                type="date"
                value={formData.birthDate}
                onChange={(e) => setFormData({ ...formData, birthDate: e.target.value })}
                className="fitness-input"
              />
            </div>
            <div>
              <label className="fitness-label">Telefone (Número)</label>
              <input
                type="text"
                placeholder="Ex: 11999999999"
                value={formData.telephone}
                onChange={(e) => setFormData({ ...formData, telephone: e.target.value })}
                className="fitness-input"
              />
            </div>
          </div>

          {!student && (
            <div className="bg-primary/10 border border-primary/20 rounded-2xl p-4 mt-2">
              <p className="text-sm text-primary font-medium flex gap-2">
                ℹ️ <strong>Senha Inicial:</strong> Será baseada na data de nascimento (`DDMMAAAA`).
              </p>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="p-6 pt-0">
          <button
            onClick={() => onSave(formData)}
            disabled={!formData.name || !formData.email || !formData.birthDate}
            className="w-full fitness-button-primary flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <span>{student ? 'Salvar Alterações' : 'Cadastrar Aluno'}</span>
            <UserIcon className="w-5 h-5" />
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
