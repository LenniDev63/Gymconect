import React, { useState } from 'react';
import { motion, Reorder, AnimatePresence, useDragControls } from 'framer-motion';
import { ArrowLeft, Plus, Clock, Repeat, Play, GripVertical, X, Check, Moon, Sparkles, Search, Trash2, AlertTriangle } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchStudent, fetchWorkouts, fetchExercises, createWorkout, createWorkoutItem, updateWorkoutItem, deleteWorkoutItem } from '@/services/strapi';

const weekDays = [
  { short: 'SEG', full: 'Segunda-feira' },
  { short: 'TER', full: 'Terça-feira' },
  { short: 'QUA', full: 'Quarta-feira' },
  { short: 'QUI', full: 'Quinta-feira' },
  { short: 'SEX', full: 'Sexta-feira' },
  { short: 'SAB', full: 'Sábado' },
  { short: 'DOM', full: 'Domingo' },
];

export default function StudentWorkoutsPage() {
  const navigate = useNavigate();
  const { studentId } = useParams();
  const queryClient = useQueryClient();
  const [selectedDayIndex, setSelectedDayIndex] = useState(0);

  // Queries
  const { data: student } = useQuery({
    queryKey: ['student', studentId],
    queryFn: () => fetchStudent(Number(studentId)),
    enabled: !!studentId,
  });

  const { data: rawWorkouts = [] } = useQuery({
    queryKey: ['workouts', studentId],
    queryFn: () => fetchWorkouts({ studentId: Number(studentId) }),
    enabled: !!studentId,
  });

  const { data: rawExercises = [] } = useQuery({
    queryKey: ['exercises'],
    queryFn: () => fetchExercises(),
  });

  // Mapeia treinos do banco por dia da semana
  const currentDayString = weekDays[selectedDayIndex].full;
  const currentWorkout = rawWorkouts.find((w: any) => {
    const dayVal = w.attributes?.day_of_week || w.day_of_week;
    return dayVal === currentDayString;
  });

  // Extrair workout_items do treino atual
  const rawItems = currentWorkout?.attributes?.workout_items?.data
    || currentWorkout?.workout_items?.data
    || currentWorkout?.attributes?.workout_items
    || currentWorkout?.workout_items
    || [];

  const currentExercises = (Array.isArray(rawItems) ? rawItems : []).map((item: any) => {
    const attrs = item.attributes || item;
    const ex = attrs.exercise?.data?.attributes || attrs.exercise?.data || attrs.exercise?.attributes || attrs.exercise || {};
    const exId = attrs.exercise?.data?.id || attrs.exercise?.id || null;
    const mg = ex.muscle_group?.data?.attributes?.Musculo
      || ex.muscle_group?.data?.attributes?.musculo
      || ex.muscle_group?.Musculo
      || ex.muscle_group?.musculo
      || 'Sem Grupo';

    return {
      workoutItemId: item.id,
      exerciseId: exId,
      name: ex.Name || ex.name || 'Exercício',
      muscleGroup: mg,
      videoUrl: ex.videoUrl || null,
      sets: attrs.series || 3,
      reps: attrs.repeticoes || '12',
      rest: attrs.descanso || 60,
    };
  });

  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingExercise, setEditingExercise] = useState<any>(null);
  const [exerciseToDelete, setExerciseToDelete] = useState<any>(null);

  // Mutation: Criar o Workout (caso não exista para o dia)
  const createWorkoutMutation = useMutation({
    mutationFn: async () => {
      return createWorkout({
        name: `Treino de ${currentDayString}`,
        day_of_week: currentDayString,
        level: 'Intermediário',
        student: Number(studentId),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['workouts', studentId] });
    },
    onError: (error: any) => {
      alert(`Erro ao criar treino: ${error.message}`);
    }
  });

  // Mutation: Adicionar exercício ao treino (criar workout_item)
  const addExerciseMutation = useMutation({
    mutationFn: async ({ workoutId, exerciseId }: { workoutId: number; exerciseId: number }) => {
      return createWorkoutItem({
        series: 3,
        repeticoes: '12',
        descanso: 60,
        workout: workoutId,
        exercise: exerciseId,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['workouts', studentId] });
    },
    onError: (error: any) => {
      alert(`Erro ao adicionar exercício: ${error.message}`);
      console.error(error);
    }
  });

  // Mutation: Atualizar workout_item (séries, reps, descanso)
  const updateItemMutation = useMutation({
    mutationFn: async ({ itemId, data }: { itemId: number; data: any }) => {
      return updateWorkoutItem(itemId, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['workouts', studentId] });
    },
    onError: (error: any) => {
      alert(`Erro ao atualizar exercício: ${error.message}`);
    }
  });

  // Mutation: Deletar workout_item
  const deleteItemMutation = useMutation({
    mutationFn: async (itemId: number) => {
      return deleteWorkoutItem(itemId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['workouts', studentId] });
    },
    onError: (error: any) => {
      alert(`Erro ao remover exercício: ${error.message}`);
    }
  });

  const handleEditExercise = (exercise: any) => {
    setEditingExercise(exercise);
    setIsEditModalOpen(true);
  };

  const handleDeleteClick = (e: React.MouseEvent, exercise: any) => {
    e.stopPropagation();
    setExerciseToDelete(exercise);
  };

  const confirmDelete = () => {
    if (exerciseToDelete?.workoutItemId) {
      deleteItemMutation.mutate(exerciseToDelete.workoutItemId);
      setExerciseToDelete(null);
    }
  };

  const handleAddExercise = async (exerciseFromLibrary: any) => {
    // Se o workout do dia ainda não existe, criamos primeiro
    let workoutId = currentWorkout?.id;

    if (!workoutId) {
      try {
        const newWorkout = await createWorkoutMutation.mutateAsync();
        workoutId = newWorkout?.id || newWorkout?.data?.id;
      } catch {
        return;
      }
    }

    if (workoutId) {
      addExerciseMutation.mutate({
        workoutId,
        exerciseId: exerciseFromLibrary.id,
      });
    }
    setIsAddModalOpen(false);
  };

  const handleSaveExercise = (updatedData: any) => {
    if (editingExercise?.workoutItemId) {
      updateItemMutation.mutate({
        itemId: editingExercise.workoutItemId,
        data: {
          series: updatedData.sets,
          repeticoes: String(updatedData.reps),
          descanso: updatedData.rest,
        }
      });
    }
    setIsEditModalOpen(false);
  };

  const studentName = student?.attributes?.name || student?.name || 'Carregando...';

  return (
    <div className="px-4 py-6 safe-area-top">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between mb-6"
      >
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/trainer/students')}
            className="w-10 h-10 rounded-full bg-card shadow-card flex items-center justify-center p-0"
          >
            <ArrowLeft className="w-5 h-5 text-muted-foreground" />
          </button>
          <div>
            <h1 className="font-bold text-foreground">Planilha de Treino</h1>
            <p className="text-sm text-muted-foreground">Aluno: {studentName}</p>
          </div>
        </div>
        <div className="w-12 h-12 rounded-full bg-accent flex items-center justify-center">
          <span className="text-primary font-bold text-lg">{studentName.charAt(0)}</span>
        </div>
      </motion.div>

      {/* Week Days */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="flex gap-2 overflow-x-auto scrollbar-hide mb-6 -mx-4 px-4"
      >
        {weekDays.map((day, index) => (
          <button
            key={day.short}
            onClick={() => setSelectedDayIndex(index)}
            className={`flex-shrink-0 min-w-[5rem] px-3 py-3 rounded-xl transition-all ${selectedDayIndex === index
              ? 'bg-primary text-primary-foreground shadow-button'
              : 'bg-card text-muted-foreground'
              }`}
          >
            <div className="text-sm font-bold uppercase">{day.short}</div>
          </button>
        ))}
      </motion.div>

      {/* Workout Info */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
        className="mb-6"
      >
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-xl font-bold text-foreground">{currentWorkout?.name || currentWorkout?.attributes?.name || `Treino de ${currentDayString}`}</h2>
          {currentWorkout && <span className="fitness-badge-primary">{currentWorkout.level || currentWorkout.attributes?.level}</span>}
        </div>
        <p className="text-muted-foreground text-sm mb-4">
          {currentWorkout?.notes || currentWorkout?.attributes?.notes || 'Nenhuma descrição adicionada.'}
        </p>

        <div className="grid grid-cols-2 gap-4">
          <div className="fitness-card flex items-center gap-3">
            <Repeat className="w-5 h-5 text-primary" />
            <div>
              <p className="text-xs text-muted-foreground">EXERCÍCIOS</p>
              <p className="font-bold text-foreground">{currentExercises.length}</p>
            </div>
          </div>
          <div className="fitness-card flex items-center gap-3">
            <Clock className="w-5 h-5 text-primary" />
            <div>
              <p className="text-xs text-muted-foreground">ESTIMATIVA</p>
              <p className="font-bold text-foreground">~{currentExercises.length * 8} min</p>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Exercises */}
      {currentExercises.length > 0 ? (
        <div className="space-y-3 mb-24">
          {currentExercises.map((exercise: any) => (
            <ExerciseCard
              key={exercise.workoutItemId}
              exercise={exercise}
              onEdit={() => handleEditExercise(exercise)}
              onDelete={(e: any) => handleDeleteClick(e, exercise)}
            />
          ))}
        </div>
      ) : (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="fitness-card flex flex-col items-center justify-center py-16 text-center mb-24"
        >
          <div className="w-20 h-20 rounded-full bg-primary/5 flex items-center justify-center mb-4 relative">
            <Moon className="w-10 h-10 text-primary" />
            <motion.div
              animate={{ scale: [1, 1.2, 1], rotate: [0, 15, 0] }}
              transition={{ repeat: Infinity, duration: 3 }}
              className="absolute -top-1 -right-1"
            >
              <Sparkles className="w-6 h-6 text-primary" />
            </motion.div>
          </div>
          <h3 className="text-xl font-bold text-foreground mb-1">Dia de Descanso</h3>
          <p className="text-muted-foreground text-sm max-w-[200px]">
            adicione exercícios selecionando no botão abaixo
          </p>
        </motion.div>
      )}

      {/* Edit Exercise Modal */}
      <AnimatePresence>
        {isEditModalOpen && (
          <EditExerciseModal
            exercise={editingExercise}
            onClose={() => setIsEditModalOpen(false)}
            onSave={handleSaveExercise}
          />
        )}
      </AnimatePresence>

      {/* Add Exercise Modal */}
      <AnimatePresence>
        {isAddModalOpen && (
          <SelectExerciseModal
            onClose={() => setIsAddModalOpen(false)}
            onSelect={handleAddExercise}
            rawExercises={rawExercises}
          />
        )}
      </AnimatePresence>

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {exerciseToDelete && (
          <ConfirmationModal
            title="Excluir Exercício"
            message={`Tem certeza que deseja excluir "${exerciseToDelete.name}" deste treino?`}
            onConfirm={confirmDelete}
            onCancel={() => setExerciseToDelete(null)}
          />
        )}
      </AnimatePresence>

      {/* Add Exercise Button */}
      <div className="fixed bottom-24 left-4 right-4">
        <motion.button
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          onClick={() => setIsAddModalOpen(true)}
          className="w-full fitness-button-primary flex items-center justify-center gap-2 py-4 shadow-xl shadow-primary/30"
        >
          <Plus className="w-6 h-6" />
          <span className="font-bold">Adicionar Exercício</span>
        </motion.button>
      </div>
    </div>
  );
}

function ExerciseCard({ exercise, onEdit, onDelete }: any) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      className="fitness-card flex items-center gap-4 cursor-pointer active:scale-[0.98] transition-transform"
      onClick={onEdit}
    >
      {/* Thumbnail */}
      <div className="w-16 h-16 bg-foreground/10 rounded-xl flex items-center justify-center relative overflow-hidden flex-shrink-0">
        <div className="absolute inset-0 bg-gradient-to-br from-foreground/20 to-foreground/5" />
        <Play className="w-6 h-6 text-card z-10" />
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <h3 className="font-semibold text-foreground">{exercise.name}</h3>
        <div className="flex items-center gap-3 mt-1 text-sm">
          <span className="text-primary font-bold flex items-center gap-1">
            <Repeat className="w-3.5 h-3.5" />
            {exercise.sets} × {exercise.reps}
          </span>
          <span className="text-muted-foreground flex items-center gap-1">
            <Clock className="w-3.5 h-3.5" />
            {exercise.rest}s desc
          </span>
        </div>
      </div>

      <div className="flex items-center gap-2">
        {/* Delete Button */}
        <button
          onClick={onDelete}
          className="p-2 text-destructive/40 hover:text-destructive transition-colors"
        >
          <Trash2 className="w-5 h-5" />
        </button>
      </div>
    </motion.div>
  );
}

function ConfirmationModal({ title, message, onConfirm, onCancel }: any) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-foreground/50 z-[60] flex items-center justify-center p-4 backdrop-blur-sm"
      onClick={onCancel}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-sm bg-card rounded-2xl p-6 shadow-2xl text-center"
      >
        <div className="w-16 h-16 rounded-full bg-destructive/10 flex items-center justify-center mx-auto mb-4">
          <AlertTriangle className="w-8 h-8 text-destructive" />
        </div>
        <h2 className="text-xl font-bold text-foreground mb-2">{title}</h2>
        <p className="text-muted-foreground mb-6">{message}</p>
        <div className="flex gap-3">
          <button
            onClick={onCancel}
            className="flex-1 fitness-button-secondary"
          >
            Não
          </button>
          <button
            onClick={onConfirm}
            className="flex-1 fitness-button-primary bg-destructive shadow-none"
          >
            Sim
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

function SelectExerciseModal({ onClose, onSelect, rawExercises }: any) {
  const [searchTerm, setSearchTerm] = useState('');

  const exercises = rawExercises.map((ex: any) => ({
    id: ex.id,
    name: ex.attributes?.Name || ex.attributes?.name || ex.name || ex.Name,
    muscleGroup: ex.attributes?.muscle_group?.data?.attributes?.Musculo
      || ex.attributes?.muscle_group?.data?.attributes?.musculo
      || ex.muscle_group?.Musculo
      || ex.muscle_group?.musculo
      || 'Sem Grupo',
  }));

  const filteredExercises = exercises.filter((ex: any) =>
    ex.name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-foreground/50 z-50 flex items-end sm:items-center justify-center backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div
        initial={{ y: '100%' }}
        animate={{ y: 0 }}
        exit={{ y: '100%' }}
        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg bg-card rounded-t-3xl sm:rounded-3xl shadow-2xl p-6 max-h-[80vh] flex flex-col"
      >
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-foreground">Selecionar Exercício</h2>
          <button onClick={onClose} className="p-2 rounded-full bg-muted text-muted-foreground hover:text-foreground">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="relative mb-6">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
          <input
            type="text"
            placeholder="Buscar exercício..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="fitness-input pl-12"
            autoFocus
          />
        </div>

        <div className="flex-1 overflow-y-auto space-y-3 min-h-0 pb-4">
          {filteredExercises.map((exercise: any) => (
            <button
              key={exercise.id}
              onClick={() => onSelect(exercise)}
              className="w-full fitness-card flex items-center gap-4 text-left active:scale-[0.98] transition-all"
            >
              <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center flex-shrink-0">
                <Play className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold text-foreground">{exercise.name}</h3>
                <p className="text-xs text-muted-foreground uppercase">{exercise.muscleGroup}</p>
              </div>
              <Plus className="w-5 h-5 text-primary ml-auto" />
            </button>
          ))}
          {filteredExercises.length === 0 && (
            <div className="text-center py-8">
              <p className="text-muted-foreground">Nenhum exercício encontrado.</p>
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}

function EditExerciseModal({ exercise, onClose, onSave }: any) {
  const [formData, setFormData] = useState({
    sets: exercise.sets || 3,
    reps: exercise.reps || '12',
    rest: exercise.rest || 60,
  });

  // Converte reps para número para os botões -/+
  const numericReps = parseInt(String(formData.reps)) || 12;

  const restOptions = [30, 45, 60, 90, 120];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-foreground/50 z-50 flex items-center justify-center backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ y: 50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 50, opacity: 0 }}
        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg bg-card rounded-3xl shadow-2xl p-6 overflow-hidden"
      >
        <div className="flex flex-col max-h-[80vh]">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-foreground truncate mr-2">{exercise.name}</h2>
            <button onClick={onClose} className="p-2 rounded-full bg-muted text-muted-foreground hover:text-foreground">
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto pb-4 scrollbar-hide">
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                {/* Séries */}
                <div>
                  <label className="fitness-label">Séries</label>
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => setFormData(p => ({ ...p, sets: Math.max(1, p.sets - 1) }))}
                      className="w-10 h-10 rounded-xl bg-accent flex items-center justify-center text-primary font-bold active:scale-95 transition-transform"
                    >
                      -
                    </button>
                    <div className="flex-1 bg-muted rounded-xl h-10 flex items-center justify-center font-bold text-lg">
                      {formData.sets}
                    </div>
                    <button
                      onClick={() => setFormData(p => ({ ...p, sets: p.sets + 1 }))}
                      className="w-10 h-10 rounded-xl bg-accent flex items-center justify-center text-primary font-bold active:scale-95 transition-transform"
                    >
                      +
                    </button>
                  </div>
                </div>

                {/* Repetições */}
                <div>
                  <label className="fitness-label">Repetições</label>
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => setFormData(p => ({ ...p, reps: String(Math.max(1, numericReps - 1)) }))}
                      className="w-10 h-10 rounded-xl bg-accent flex items-center justify-center text-primary font-bold active:scale-95 transition-transform"
                    >
                      -
                    </button>
                    <input
                      type="text"
                      value={formData.reps}
                      onChange={(e) => setFormData(p => ({ ...p, reps: e.target.value }))}
                      className="flex-1 bg-muted rounded-xl h-10 text-center font-bold text-lg border-none outline-none"
                    />
                    <button
                      onClick={() => setFormData(p => ({ ...p, reps: String(numericReps + 1) }))}
                      className="w-10 h-10 rounded-xl bg-accent flex items-center justify-center text-primary font-bold active:scale-95 transition-transform"
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>

              {/* Tempo de Descanso */}
              <div>
                <label className="fitness-label">Tempo de Descanso (segundos)</label>
                <div className="grid grid-cols-5 gap-2">
                  {restOptions.map((time) => (
                    <button
                      key={time}
                      onClick={() => setFormData(p => ({ ...p, rest: time }))}
                      className={`py-3 rounded-xl font-bold transition-all active:scale-95 ${formData.rest === time
                        ? 'bg-primary text-primary-foreground shadow-button'
                        : 'bg-muted text-muted-foreground hover:bg-accent'
                        }`}
                    >
                      {time}s
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t bg-card mt-auto">
            <button
              onClick={() => onSave(formData)}
              className="w-full fitness-button-primary flex items-center justify-center gap-2"
            >
              <Check className="w-5 h-5" />
              <span>Confirmar Mudanças</span>
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
