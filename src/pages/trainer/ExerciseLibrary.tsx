import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Search, Play, Pencil, Trash2, ChevronDown, X, Video, AlertTriangle } from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchExercises, fetchMuscleGroups, createExercise, updateExercise, deleteExercise, createMuscleGroup } from '@/services/strapi';

const getYoutubeId = (url: string) => {
  if (!url) return null;
  if (url.includes('v=')) return url.split('v=')[1]?.split('&')[0];
  if (url.includes('youtu.be/')) return url.split('youtu.be/')[1]?.split('?')[0];
  if (url.includes('embed/')) return url.split('embed/')[1]?.split('?')[0];
  return null;
};

export default function ExerciseLibrary() {
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedGroup, setSelectedGroup] = useState('Todos os Músculos');
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingExercise, setEditingExercise] = useState<any | null>(null);
  const [exerciseToDelete, setExerciseToDelete] = useState<any | null>(null);
  const [playingVideo, setPlayingVideo] = useState<string | null>(null);

  // FETCH: Muscle Groups
  const { data: rawMuscleGroups = [] } = useQuery({
    queryKey: ['muscleGroups'],
    queryFn: fetchMuscleGroups,
  });

  // Extrai o map para strings para o frontend:
  const muscleGroups = rawMuscleGroups.map((mg: any) => mg.attributes?.Musculo || mg.attributes?.musculo || mg.attributes?.name || mg.name || mg.Musculo || mg.musculo || '');

  // FETCH: Exercises
  const { data: rawExercises = [], isLoading: isLoadingExercises } = useQuery({
    queryKey: ['exercises', selectedGroup, searchTerm],
    queryFn: () => fetchExercises({
      muscleGroup: selectedGroup === 'Todos os Músculos' ? undefined : selectedGroup,
      search: searchTerm
    }),
  });

  const exercises = rawExercises.map((ex: any) => ({
    id: ex.id,
    name: ex.attributes?.Name || ex.attributes?.name || ex.name || ex.Name,
    muscleGroup: ex.attributes?.muscle_group?.data?.attributes?.Musculo
      || ex.attributes?.muscle_group?.data?.attributes?.musculo
      || ex.attributes?.muscle_group?.data?.attributes?.name
      || ex.muscle_group?.Musculo
      || ex.muscle_group?.musculo
      || ex.muscle_group?.name || 'Sem grupo',
    type: 'Isolado',
    description: ex.attributes?.description || ex.description,
    videoUrl: ex.attributes?.videoUrl || ex.videoUrl,
    thumbnail: null
  }));

  // MUTATIONS
  const deleteExerciseMutation = useMutation({
    mutationFn: deleteExercise,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['exercises'] });
      setExerciseToDelete(null);
    }
  });

  const createExerciseMutation = useMutation({
    mutationFn: createExercise,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['exercises'] });
      setIsModalOpen(false);
    }
  });

  const updateExerciseMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: any }) => updateExercise(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['exercises'] });
      setIsModalOpen(false);
    }
  });

  const createMuscleGroupMutation = useMutation({
    mutationFn: createMuscleGroup,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['muscle-groups'] });
    },
    onError: (error: any) => {
      alert(`Falha ao criar Grupamento. Verifique a permissão 'create' em Roles no Strapi. Erro: ${error.message}`);
    }
  });

  // HANDLERS
  const handleDeleteClick = (exercise: any) => {
    setExerciseToDelete(exercise);
  };

  const confirmDelete = () => {
    if (exerciseToDelete) deleteExerciseMutation.mutate(exerciseToDelete.id);
  };

  const allFilterGroups = ['Todos os Músculos', ...muscleGroups];

  const filteredExercises = exercises.filter((exercise: any) => {
    const matchesSearch = exercise.name?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesGroup = selectedGroup === 'Todos os Músculos' || exercise.muscleGroup === selectedGroup;
    return matchesSearch && matchesGroup;
  });

  const handleEdit = (exercise: any) => {
    setEditingExercise(exercise);
    setIsModalOpen(true);
  };

  const handleNewExercise = () => {
    setEditingExercise(null);
    setIsModalOpen(true);
  };

  const handleSaveExercise = async (data: any) => {
    try {
      // Find the muscle group ID for Strapi relationship
      const mgObj = rawMuscleGroups.find((m: any) => {
        const val = m.attributes?.Musculo || m.attributes?.musculo || m.Musculo || m.musculo || m.attributes?.name || m.name;
        return val?.toLowerCase() === data.muscleGroup?.toLowerCase();
      });
      const muscle_group = mgObj?.id || null;

      if (editingExercise) {
        await updateExerciseMutation.mutateAsync({ id: editingExercise.id, data: { ...data, muscle_group } });
      } else {
        await createExerciseMutation.mutateAsync({ ...data, muscle_group });
      }
      setIsModalOpen(false);
      setEditingExercise(null);
    } catch (e: any) {
      alert("Erro ao salvar exercício: " + e.message);
      console.error('Error saving', e);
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
        <h1 className="fitness-page-title">Biblioteca</h1>
        <button
          onClick={handleNewExercise}
          className="fitness-button-primary flex items-center gap-2 py-2.5 px-4"
        >
          <Plus className="w-5 h-5" />
          <span className="font-medium">Novo</span>
        </button>
      </motion.div>

      {/* Search */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="relative mb-4"
      >
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
        <input
          type="text"
          placeholder="Buscar exercício..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="fitness-input pl-12"
        />
      </motion.div>

      {/* Filter */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
        className="mb-6"
      >
        <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2 block">
          Filtrar por Grupo Muscular
        </label>
        <button
          onClick={() => setIsFilterOpen(!isFilterOpen)}
          className="w-full fitness-input flex items-center justify-between"
        >
          <span>{selectedGroup}</span>
          <ChevronDown className={`w-5 h-5 text-muted-foreground transition-transform ${isFilterOpen ? 'rotate-180' : ''}`} />
        </button>

        <AnimatePresence>
          {isFilterOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mt-2 bg-card rounded-xl shadow-[var(--shadow-card)] overflow-hidden"
            >
              <div className="max-h-60 overflow-y-auto">
                {allFilterGroups.map((group) => (
                  <button
                    key={group}
                    onClick={() => {
                      setSelectedGroup(group);
                      setIsFilterOpen(false);
                    }}
                    className={`w-full px-4 py-3 text-left hover:bg-accent transition-colors ${selectedGroup === group ? 'bg-accent text-primary font-medium' : 'text-foreground'}`}
                  >
                    {group}
                  </button>
                ))}
              </div>
              <div className="p-3 border-t border-border bg-muted/30">
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">Novo grupamento</p>
                <div className="flex gap-2">
                  <input
                    type="text"
                    id="new-filter-group-input"
                    placeholder="Nome do músculo..."
                    className="fitness-input flex-1 py-2 text-sm"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        const target = e.currentTarget;
                        if (target.value.trim()) {
                          const newG = target.value.trim();
                          if (!muscleGroups.includes(newG)) createMuscleGroupMutation.mutate(newG);
                          setSelectedGroup(newG);
                          setIsFilterOpen(false);
                          target.value = '';
                        }
                      }
                    }}
                  />
                  <button
                    onClick={() => {
                      const input = document.getElementById('new-filter-group-input') as HTMLInputElement;
                      if (input && input.value.trim()) {
                        const newG = input.value.trim();
                        if (!muscleGroups.includes(newG)) createMuscleGroupMutation.mutate(newG);
                        setSelectedGroup(newG);
                        setIsFilterOpen(false);
                        input.value = '';
                      }
                    }}
                    className="bg-primary text-primary-foreground rounded-xl px-3 font-semibold shadow-sm hover:brightness-110 flex items-center justify-center shrink-0"
                  >
                    <Plus className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Exercise List */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="space-y-3"
      >
        {isLoadingExercises ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground font-medium animate-pulse">Carregando exercícios...</p>
          </div>
        ) : filteredExercises.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground">Nenhum exercício encontrado.</p>
          </div>
        ) : (
          filteredExercises.map((exercise: any, index: number) => (
            <motion.div
              key={exercise.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 + (index % 10) * 0.05 }}
              className="fitness-card flex items-center gap-4"
            >
              {/* Thumbnail */}
              <div
                className="w-32 h-24 bg-muted/50 rounded-xl flex items-center justify-center relative overflow-hidden flex-shrink-0 cursor-pointer group"
                onClick={() => exercise.videoUrl && setPlayingVideo(exercise.videoUrl)}
              >
                {exercise.videoUrl ? (
                  exercise.videoUrl.includes('youtu') ? (
                    <>
                      <img
                        src={`https://img.youtube.com/vi/${getYoutubeId(exercise.videoUrl)}/mqdefault.jpg`}
                        alt="thumbnail"
                        className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity"
                      />
                      <div className="absolute inset-0 flex items-center justify-center bg-black/20 group-hover:bg-black/10 transition-colors pointer-events-none">
                        <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center shadow-lg">
                          <Play className="w-5 h-5 text-primary-foreground ml-1" />
                        </div>
                      </div>
                    </>
                  ) : (
                    <>
                      <video src={exercise.videoUrl} className="w-full h-full object-cover opacity-50 pointer-events-none" preload="metadata" />
                      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                        <div className="w-10 h-10 bg-primary/80 backdrop-blur-sm rounded-full flex items-center justify-center shadow-lg">
                          <Play className="w-5 h-5 text-primary-foreground ml-1" />
                        </div>
                      </div>
                    </>
                  )
                ) : (
                  <Play className="w-8 h-8 text-primary z-10 opacity-70" />
                )}
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-foreground truncate">{exercise.name}</h3>
                <div className="flex items-center gap-2 mt-1">
                  <span className="fitness-badge-primary text-xs">{exercise.muscleGroup?.toUpperCase()}</span>
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleEdit(exercise)}
                  className="w-10 h-10 rounded-xl bg-accent flex items-center justify-center text-primary hover:bg-primary hover:text-primary-foreground transition-colors"
                >
                  <Pencil className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleDeleteClick(exercise)}
                  className="w-10 h-10 rounded-xl bg-destructive/10 flex items-center justify-center text-destructive hover:bg-destructive hover:text-destructive-foreground transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          ))
        )}
      </motion.div>

      {/* Modal Deletar */}
      <AnimatePresence>
        {exerciseToDelete && (
          <ConfirmationModal
            title="Deletar Exercício"
            message={`Tem certeza que deseja deletar o exercício "${exerciseToDelete.name}"? Esta ação não pode ser desfeita.`}
            onConfirm={confirmDelete}
            onCancel={() => setExerciseToDelete(null)}
          />
        )}
      </AnimatePresence>

      {/* Modal Editar/Criar Exercício */}
      <AnimatePresence>
        {isModalOpen && (
          <ExerciseModal
            exercise={editingExercise}
            onClose={() => setIsModalOpen(false)}
            muscleGroups={muscleGroups}
            onAddMuscleGroup={(group) => {
              createMuscleGroupMutation.mutate(group);
            }}
            onSave={handleSaveExercise}
          />
        )}
      </AnimatePresence>
      {/* Video Player Modal */}
      <AnimatePresence>
        {playingVideo && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/90 z-[70] flex flex-col items-center justify-center p-4 backdrop-blur-sm"
          >
            <div className="w-full max-w-4xl flex justify-end mb-4">
              <button
                onClick={() => setPlayingVideo(null)}
                className="w-12 h-12 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="w-full max-w-4xl aspect-video bg-black rounded-2xl overflow-hidden shadow-2xl relative"
            >
              {playingVideo.includes('youtu') ? (
                <iframe
                  className="w-full h-full"
                  src={`https://www.youtube.com/embed/${getYoutubeId(playingVideo)}?autoplay=1&playsinline=1&controls=1&modestbranding=1&color=white&rel=0`}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                ></iframe>
              ) : (
                <video src={playingVideo} className="w-full h-full" controls autoPlay playsInline />
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function ConfirmationModal({ title, message, onConfirm, onCancel }: any) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-background/80 z-[60] flex items-center justify-center p-4 backdrop-blur-sm"
      onClick={onCancel}
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-sm bg-card rounded-2xl p-6 shadow-2xl border border-border/50 text-center"
      >
        <div className="w-16 h-16 rounded-full bg-destructive/10 flex items-center justify-center mx-auto mb-4">
          <AlertTriangle className="w-8 h-8 text-destructive" />
        </div>
        <h2 className="text-xl font-bold text-foreground mb-2">{title}</h2>
        <p className="text-muted-foreground mb-6">{message}</p>
        <div className="flex gap-3">
          <button onClick={onCancel} className="flex-1 fitness-button-secondary">
            Não
          </button>
          <button onClick={onConfirm} className="flex-1 fitness-button-primary bg-destructive text-destructive-foreground shadow-none">
            Sim
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

function ExerciseModal({
  exercise,
  onClose,
  muscleGroups,
  onAddMuscleGroup,
  onSave
}: {
  exercise: any | null;
  onClose: () => void;
  muscleGroups: string[];
  onAddMuscleGroup: (group: string) => void;
  onSave: (data: any) => void;
}) {
  const [formData, setFormData] = useState({
    name: exercise?.name || '',
    videoUrl: exercise?.videoUrl || '',
    muscleGroup: exercise?.muscleGroup || '',
    description: exercise?.description || '',
  });
  const [isNewGroupInputOpen, setIsNewGroupInputOpen] = useState(false);
  const [newGroupName, setNewGroupName] = useState('');

  const handleAddNewGroup = () => {
    if (newGroupName.trim()) {
      onAddMuscleGroup(newGroupName.trim());
      setFormData({ ...formData, muscleGroup: newGroupName.trim() });
      setNewGroupName('');
      setIsNewGroupInputOpen(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-background/80 z-50 flex items-end sm:items-center justify-center backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div
        initial={{ y: '100%' }}
        animate={{ y: 0 }}
        exit={{ y: '100%' }}
        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg bg-card border border-border/50 rounded-t-3xl sm:rounded-3xl max-h-[90vh] overflow-y-auto shadow-2xl"
      >
        <div className="flex justify-center pt-3 sm:hidden">
          <div className="w-12 h-1.5 bg-muted rounded-full" />
        </div>

        <div className="flex items-center justify-between p-6 pb-4">
          <div>
            <h2 className="text-xl font-bold text-foreground">
              {exercise ? 'Editar Exercício' : 'Novo Exercício'}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="w-10 h-10 rounded-full bg-muted flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="h-px bg-border/50" />

        <div className="p-6 space-y-5">
          <div>
            <label className="fitness-label">Nome do Exercício <span className="text-destructive">*</span></label>
            <input
              type="text"
              placeholder="Ex: Supino Reto"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="fitness-input"
            />
          </div>

          <div>
            <label className="fitness-label">URL do Vídeo (YouTube)</label>
            <div className="relative">
              <Video className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <input
                type="url"
                placeholder="https://www.youtube.com/..."
                value={formData.videoUrl}
                onChange={(e) => setFormData({ ...formData, videoUrl: e.target.value })}
                className="fitness-input pl-12"
              />
            </div>
          </div>

          <div>
            <label className="fitness-label">Grupamento Muscular</label>
            <div className="space-y-3">
              <select
                value={formData.muscleGroup}
                onChange={(e) => {
                  if (e.target.value === 'ADD_NEW') {
                    setIsNewGroupInputOpen(true);
                  } else {
                    setFormData({ ...formData, muscleGroup: e.target.value });
                    setIsNewGroupInputOpen(false);
                  }
                }}
                className="fitness-input appearance-none cursor-pointer"
              >
                <option value="">Selecione o grupamento</option>
                {muscleGroups.map((group) => (
                  <option key={group} value={group}>{group}</option>
                ))}
                <option value="ADD_NEW" className="text-primary font-semibold">+ Adicionar novo grupamento</option>
              </select>

              <AnimatePresence>
                {isNewGroupInputOpen && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="flex gap-2"
                  >
                    <input
                      type="text"
                      placeholder="Novo grupamento..."
                      value={newGroupName}
                      onChange={(e) => setNewGroupName(e.target.value)}
                      className="fitness-input flex-1"
                      autoFocus
                    />
                    <button onClick={handleAddNewGroup} className="bg-primary text-primary-foreground rounded-xl px-4 font-semibold hover:brightness-110">
                      Add
                    </button>
                    <button onClick={() => setIsNewGroupInputOpen(false)} className="bg-muted text-foreground rounded-xl px-4 font-medium">
                      Cancelar
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          <div>
            <label className="fitness-label">Descrição / Observações</label>
            <textarea
              placeholder="Instruções, dicas, músculos trabalhados..."
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              rows={4}
              className="fitness-input resize-none"
            />
          </div>
        </div>

        <div className="p-6 pt-0 space-y-3">
          <button
            onClick={() => onSave(formData)}
            className="w-full fitness-button-primary"
            disabled={!formData.name}
          >
            {exercise ? 'Salvar Alterações' : 'Salvar Exercício'}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
