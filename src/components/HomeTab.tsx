import React from 'react';
import { 
  Check, X, Camera, Plus, Clock, Sparkles, 
  MoreVertical, Flame, Award, Eye, Trash2, Edit3, Heart, Shield, User
} from 'lucide-react';
import { Habit, HabitStatus, UserStats, AuthUser } from '../types';
import { DogFaceIcon, DogHappyIcon, DogSittingIcon, BoneIcon } from '../icons/DomingoIcons';
import { getDomingoMessage } from '../utils/storage';

interface HomeTabProps {
  habits: Habit[];
  stats: UserStats;
  currentUser?: AuthUser | null;
  onUpdateHabitStatus: (id: string, status: HabitStatus) => void;
  onOpenAddHabit: () => void;
  onOpenEditHabit: (habit: Habit) => void;
  onOpenProofModal: (habit: Habit) => void;
  onOpenQuickTimer?: () => void;
  onOpenAuth?: () => void;
}

export const HomeTab: React.FC<HomeTabProps> = ({
  habits,
  stats,
  currentUser,
  onUpdateHabitStatus,
  onOpenAddHabit,
  onOpenEditHabit,
  onOpenProofModal,
  onOpenQuickTimer,
  onOpenAuth,
}) => {
  const totalCount = habits.length;
  const completedCount = habits.filter((h) => h.status === 'cumplido').length;
  const progressPercent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;
  const domingoMsg = getDomingoMessage(progressPercent, completedCount, totalCount);

  return (
    <div className="min-h-screen bg-[#eafcff] pb-28">
      {/* Sticky Header */}
      <div className="sticky top-0 z-20 bg-[#eafcff]/90 backdrop-blur-md px-4 pt-3 pb-2 border-b border-[#cbf1fb]/50">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-2xl bg-[#ffd984] flex items-center justify-center shadow-xs border border-white/80">
              <DogFaceIcon className="w-7 h-7" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h2 className="font-black text-lg text-[#4a3628] leading-tight">Domingo</h2>
                {currentUser?.role === 'admin' && (
                  <span 
                    onClick={onOpenAuth}
                    className="bg-red-500 text-white text-[9px] font-black px-1.5 py-0.2 rounded-full cursor-pointer hover:bg-red-600 flex items-center gap-0.5"
                  >
                    <Shield className="w-2.5 h-2.5" /> Admin
                  </span>
                )}
              </div>
              <p className="text-[10px] font-bold text-stone-500 uppercase tracking-wider">Tu compañero de hábitos</p>
            </div>
          </div>

          {/* Stats Badges & User Icon */}
          <div className="flex items-center gap-1.5">
            <div 
              className="flex items-center gap-1 bg-amber-100/90 text-amber-900 px-2.5 py-1 rounded-full text-xs font-black shadow-xs border border-amber-200"
              title="Huesitos de recompensa"
            >
              <BoneIcon className="w-3.5 h-3.5 text-[#f39c12]" />
              <span>{stats.bones}</span>
            </div>

            <div 
              className="flex items-center gap-1 bg-orange-100/90 text-orange-900 px-2 py-1 rounded-full text-xs font-black shadow-xs border border-orange-200"
              title="Racha de días"
            >
              <Flame className="w-3.5 h-3.5 text-orange-600 fill-orange-500" />
              <span>{stats.currentStreak}d</span>
            </div>

            {onOpenAuth && (
              <button
                onClick={onOpenAuth}
                className={`p-1.5 rounded-full border shadow-xs transition-transform active:scale-95 cursor-pointer ${
                  currentUser?.role === 'admin' 
                    ? 'bg-red-50 text-red-600 border-red-200 hover:bg-red-100' 
                    : currentUser 
                    ? 'bg-emerald-50 text-emerald-600 border-emerald-200 hover:bg-emerald-100'
                    : 'bg-white text-stone-600 border-stone-200 hover:bg-stone-50'
                }`}
                title={currentUser ? `Cuenta: ${currentUser.email}` : 'Iniciar sesión'}
              >
                {currentUser?.role === 'admin' ? (
                  <Shield className="w-4 h-4 text-red-500" />
                ) : (
                  <User className="w-4 h-4" />
                )}
              </button>
            )}

            <button
              id="header-add-habit-btn"
              onClick={onOpenAddHabit}
              className="bg-[#f39c12] hover:bg-[#e08e0b] text-white px-3 py-1.5 rounded-full font-black text-xs shadow-sm flex items-center gap-1 transition-transform active:scale-95 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5 stroke-[3]" />
              <span>Nuevo</span>
            </button>
          </div>
        </div>
      </div>


      <div className="px-4 pt-3 space-y-4">
        {/* Domingo Motivation Bubble */}
        <div className="bg-white/90 rounded-[28px] p-4 shadow-sm border border-[#cbf1fb] flex items-center gap-3 relative overflow-hidden">
          <div className="w-14 h-14 rounded-2xl bg-[#ffd984] flex items-center justify-center shrink-0 border-2 border-white shadow-xs">
            {domingoMsg.mood === 'excited' ? (
              <DogHappyIcon className="w-12 h-12" />
            ) : (
              <DogSittingIcon className="w-12 h-12" />
            )}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1.5 mb-0.5">
              <span className="text-xs font-black text-[#4a3628]">Domingo dice:</span>
              <span className="text-[10px] bg-[#ffd984]/50 px-2 py-0.2 rounded-full font-bold text-[#4a3628]">
                {progressPercent === 100 ? '¡Feliz! 🦴' : 'Atento 🐾'}
              </span>
            </div>
            <p className="text-xs font-semibold text-[#5a483a] leading-snug">
              {domingoMsg.text}
            </p>
          </div>
        </div>

        {/* Daily Progress Bar */}
        <div className="bg-white rounded-[24px] p-4 shadow-sm border border-stone-100">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-black uppercase tracking-wider text-[#4a3628]">Progreso de Hoy</span>
            <span className="text-xs font-black text-[#f39c12] bg-[#ffd984]/30 px-2.5 py-0.5 rounded-full">
              {completedCount} de {totalCount} ({progressPercent}%)
            </span>
          </div>
          <div className="w-full h-3.5 bg-stone-100 rounded-full overflow-hidden p-0.5 border border-stone-200">
            <div
              className="h-full bg-gradient-to-r from-[#ffd984] via-[#f39c12] to-[#4cd964] rounded-full transition-all duration-500 ease-out"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        {/* Quick Focus Camera Timer Banner */}
        {onOpenQuickTimer && (
          <div 
            onClick={onOpenQuickTimer}
            className="bg-gradient-to-r from-[#4a3628] to-[#2c1f17] rounded-[24px] p-3.5 text-white shadow-sm flex items-center justify-between cursor-pointer hover:shadow-md transition-all active:scale-[0.99] border border-stone-800"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-[#ffd984] text-[#4a3628] flex items-center justify-center font-black shadow-xs">
                <Clock className="w-5 h-5 text-[#4a3628]" />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="font-black text-xs text-white">Temporizador + Cámara</span>
                  <span className="bg-[#ffd984] text-[#4a3628] text-[9px] font-black px-1.5 py-0.2 rounded-full uppercase">5 min</span>
                </div>
                <p className="text-[11px] text-stone-300 font-medium">Enfócate en tu siguiente hábito con Domingo</p>
              </div>
            </div>
            <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-[#ffd984]">
              <Camera className="w-4 h-4" />
            </div>
          </div>
        )}

        {/* Section Header */}
        <div className="flex items-center justify-between pt-1">
          <h3 className="text-xl font-black text-[#4a3628] flex items-center gap-1.5">
            <span>Mis hábitos</span>
            <span className="text-xs font-bold text-stone-400 bg-white px-2 py-0.5 rounded-full border border-stone-100">
              {habits.length}
            </span>
          </h3>
          <span className="text-xs font-bold text-stone-500">
            {new Date().toLocaleDateString('es-ES', { weekday: 'short', day: 'numeric', month: 'short' })}
          </span>
        </div>

        {/* Habits List */}
        {habits.length === 0 ? (
          <div className="bg-white rounded-[32px] p-8 text-center border border-dashed border-stone-200 space-y-3">
            <div className="w-20 h-20 mx-auto rounded-full bg-[#ffd984]/40 flex items-center justify-center">
              <DogSittingIcon className="w-16 h-16" />
            </div>
            <h4 className="font-black text-lg text-[#4a3628]">¡Aún no tienes hábitos!</h4>
            <p className="text-xs text-stone-500 max-w-xs mx-auto">
              Comienza agregando un hábito como beber agua, salir a caminar o meditar.
            </p>
            <button
              onClick={onOpenAddHabit}
              className="bg-[#f39c12] text-white font-black text-sm px-5 py-3 rounded-full shadow-sm inline-flex items-center gap-2"
            >
              <Plus className="w-4 h-4" /> Crear mi primer hábito
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {habits.map((habit) => {
              const isCompleted = habit.status === 'cumplido';
              const isFailed = habit.status === 'no';

              return (
                <div
                  key={habit.id}
                  id={`habit-card-${habit.id}`}
                  className={`bg-white rounded-[32px] p-5 shadow-sm border transition-all duration-200 ${
                    isCompleted
                      ? 'border-[#4cd964]/40 ring-1 ring-[#4cd964]/20'
                      : isFailed
                      ? 'border-[#ff4757]/30'
                      : 'border-stone-100'
                  }`}
                >
                  {/* Card Top */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md bg-[#eafcff] text-[#0a5c6e] border border-[#cbf1fb]">
                          {habit.category || 'General'}
                        </span>
                        {habit.time && (
                          <span className="text-[11px] font-bold text-stone-500 flex items-center gap-1">
                            <Clock className="w-3 h-3 text-stone-400" /> {habit.time}
                          </span>
                        )}
                        {habit.streak > 1 && (
                          <span className="text-[11px] font-black text-orange-600 flex items-center gap-0.5">
                            <Flame className="w-3 h-3 fill-orange-500" /> {habit.streak}d
                          </span>
                        )}
                      </div>

                      <h4 className="font-black text-lg text-[#4a3628] uppercase tracking-tight leading-snug">
                        {habit.title}
                      </h4>
                      <p className="text-stone-500 text-xs font-medium mt-0.5">
                        {habit.desc}
                      </p>
                    </div>

                    <button
                      id={`edit-habit-btn-${habit.id}`}
                      onClick={() => onOpenEditHabit(habit)}
                      className="p-2 text-stone-300 hover:text-stone-600 rounded-full hover:bg-stone-50 transition-colors"
                      title="Editar o eliminar"
                    >
                      <MoreVertical className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Status Toggle Buttons (Sí / No) */}
                  <div className="flex gap-2.5 my-3.5">
                    <button
                      id={`habit-yes-btn-${habit.id}`}
                      type="button"
                      onClick={() => onUpdateHabitStatus(habit.id, isCompleted ? 'pendiente' : 'cumplido')}
                      className={`flex-1 py-3 rounded-full font-black text-sm border-2 flex items-center justify-center gap-1.5 transition-all active:scale-[0.98] cursor-pointer ${
                        isCompleted
                          ? 'bg-[#4cd964] text-white border-[#4cd964] shadow-sm'
                          : 'bg-white text-[#2eb345] border-[#e2f8e5] hover:bg-[#f0fbf2]'
                      }`}
                    >
                      <Check className="w-5 h-5 stroke-[3]" />
                      <span>{isCompleted ? '¡Cumplido!' : 'Sí'}</span>
                    </button>

                    <button
                      id={`habit-no-btn-${habit.id}`}
                      type="button"
                      onClick={() => onUpdateHabitStatus(habit.id, isFailed ? 'pendiente' : 'no')}
                      className={`flex-1 py-3 rounded-full font-black text-sm border-2 flex items-center justify-center gap-1.5 transition-all active:scale-[0.98] cursor-pointer ${
                        isFailed
                          ? 'bg-[#ff4757] text-white border-[#ff4757] shadow-sm'
                          : 'bg-white text-[#ff4757] border-[#fce8e8] hover:bg-[#fff5f5]'
                      }`}
                    >
                      <X className="w-5 h-5 stroke-[3]" />
                      <span>{isFailed ? 'No pude' : 'No'}</span>
                    </button>
                  </div>

                  {/* Proof of Life (Prueba de vida con foto) */}
                  {habit.photo ? (
                    <div className="relative rounded-[24px] overflow-hidden border-2 border-[#cbf2f8] group shadow-xs">
                      <img
                        src={habit.photo}
                        alt="Prueba de vida"
                        className="w-full h-36 object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent flex items-end justify-between p-3">
                        <div className="flex items-center gap-1.5 text-white text-xs font-black">
                          <Sparkles className="w-4 h-4 text-[#ffd984]" />
                          <span>Prueba de vida verificada</span>
                        </div>
                        <button
                          onClick={() => onOpenProofModal(habit)}
                          className="bg-white/90 hover:bg-white text-[#4a3628] text-[11px] font-black px-2.5 py-1 rounded-full shadow-xs flex items-center gap-1 transition-transform active:scale-95"
                        >
                          <Camera className="w-3 h-3" /> Cambiar
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button
                      id={`upload-proof-btn-${habit.id}`}
                      onClick={() => onOpenProofModal(habit)}
                      className="w-full bg-[#cbf2f8] hover:bg-[#b8ebf4] text-[#0a5c6e] font-black py-3.5 rounded-full flex items-center justify-center gap-2 text-xs transition-all active:scale-[0.99] cursor-pointer shadow-xs"
                    >
                      <Camera className="w-4 h-4 text-[#0a5c6e]" />
                      <span>Subir prueba de vida (+10 🦴)</span>
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
