import React, { useState, useEffect } from 'react';
import { Habit, HabitCategory, HabitStatus, Trophy, AuthUser } from './types';
import {
  getStoredHabits,
  saveHabits,
  getStoredTrophies,
  saveTrophies,
  calculateStats,
  getTodayDateString,
  STORAGE_KEY_ONBOARDING,
} from './utils/storage';
import { Onboarding } from './components/Onboarding';
import { HomeTab } from './components/HomeTab';
import { CalendarTab } from './components/CalendarTab';
import { ChatTab } from './components/ChatTab';
import { TrophiesTab } from './components/TrophiesTab';
import { Navbar, AppView } from './components/Navbar';
import { AddHabitModal } from './components/AddHabitModal';
import { EditHabitModal } from './components/EditHabitModal';
import { CameraProofModal } from './components/CameraProofModal';
import AppAuthSystem, { STORAGE_KEY_AUTH, ADMIN_EMAIL } from './components/AppAuthSystem';
import confetti from 'canvas-confetti';

export default function HabitApp() {
  const [currentView, setCurrentView] = useState<AppView>(() => {
    const onboardingDone = localStorage.getItem(STORAGE_KEY_ONBOARDING);
    return onboardingDone === 'true' ? 'home' : 'onboarding';
  });

  const [habits, setHabits] = useState<Habit[]>(() => getStoredHabits());
  const [trophies, setTrophies] = useState<Trophy[]>(() => getStoredTrophies());

  // User Authentication State
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_AUTH);
      if (saved) {
        const parsed = JSON.parse(saved);
        // Ensure admin role if email matches ADMIN_EMAIL
        if (parsed.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase()) {
          return { ...parsed, role: 'admin' };
        }
        return parsed;
      }
      return null;
    } catch {
      return null;
    }
  });

  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [activeCameraFor, setActiveCameraFor] = useState<Habit | null>(null);
  const [isAddingHabit, setIsAddingHabit] = useState(false);
  const [editingHabit, setEditingHabit] = useState<Habit | null>(null);

  // Sync to localStorage
  useEffect(() => {
    saveHabits(habits);
  }, [habits]);

  useEffect(() => {
    saveTrophies(trophies);
  }, [trophies]);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem(STORAGE_KEY_AUTH, JSON.stringify(currentUser));
    } else {
      localStorage.removeItem(STORAGE_KEY_AUTH);
    }
  }, [currentUser]);

  const handleLoginUser = (user: AuthUser) => {
    setCurrentUser(user);
    // If opened as tab, switch to home or keep in admin/profile
  };

  const handleLogoutUser = () => {
    setCurrentUser(null);
    if (currentView === 'auth') {
      setCurrentView('home');
    }
  };

  const stats = calculateStats(habits);

  const handleStartApp = () => {
    localStorage.setItem(STORAGE_KEY_ONBOARDING, 'true');
    setCurrentView('home');
  };

  const handleUpdateHabitStatus = (id: string, newStatus: HabitStatus) => {
    const today = getTodayDateString();

    setHabits((prev) =>
      prev.map((h) => {
        if (h.id === id) {
          const wasCompleted = h.status === 'cumplido';
          const isNowCompleted = newStatus === 'cumplido';
          let newStreak = h.streak;

          if (isNowCompleted && !wasCompleted) {
            newStreak = h.streak + 1;
            // Confetti celebration
            try {
              confetti({
                particleCount: 35,
                spread: 50,
                origin: { y: 0.7 },
                colors: ['#4cd964', '#ffd984', '#f39c12'],
              });
            } catch (e) {
              // ignore
            }
          } else if (newStatus === 'no' && wasCompleted) {
            newStreak = Math.max(0, h.streak - 1);
          }

          const currentHistory = h.history || {};
          const existingDayRecord = currentHistory[today] || {};

          return {
            ...h,
            status: newStatus,
            streak: newStreak,
            bestStreak: Math.max(h.bestStreak || 0, newStreak),
            history: {
              ...currentHistory,
              [today]: {
                ...existingDayRecord,
                status: newStatus,
                photo: existingDayRecord.photo || h.photo || null,
              },
            },
          };
        }
        return h;
      })
    );

    // Update trophies progress
    updateTrophies();
  };

  const handleConfirmProofPhoto = (photoDataUrl: string) => {
    if (!activeCameraFor) return;
    const today = getTodayDateString();

    setHabits((prev) =>
      prev.map((h) => {
        if (h.id === activeCameraFor.id) {
          const currentHistory = h.history || {};
          const existingDayRecord = currentHistory[today] || {};
          const newStreak = h.status === 'cumplido' ? h.streak : h.streak + 1;

          return {
            ...h,
            status: 'cumplido',
            photo: photoDataUrl,
            photoTimestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            streak: newStreak,
            bestStreak: Math.max(h.bestStreak || 0, newStreak),
            history: {
              ...currentHistory,
              [today]: {
                ...existingDayRecord,
                status: 'cumplido',
                photo: photoDataUrl,
                timestamp: new Date().toISOString(),
              },
            },
          };
        }
        return h;
      })
    );

    // Unlock photo trophy
    setTrophies((prev) =>
      prev.map((t) => {
        if (t.id === 'first-photo') {
          return { ...t, unlocked: true, progress: 1 };
        }
        return t;
      })
    );

    setActiveCameraFor(null);
  };

  const handleAddNewHabit = (data: {
    title: string;
    desc: string;
    time: string;
    category: HabitCategory;
    frequency: 'daily' | 'weekdays' | 'weekends';
  }) => {
    const today = getTodayDateString();
    const newHabit: Habit = {
      id: `habit-${Date.now()}`,
      title: data.title,
      desc: data.desc,
      time: data.time,
      category: data.category,
      frequency: data.frequency,
      streak: 0,
      bestStreak: 0,
      status: 'pendiente',
      photo: null,
      history: {
        [today]: { status: 'pendiente' },
      },
      createdAt: new Date().toISOString(),
    };

    setHabits((prev) => [newHabit, ...prev]);
  };

  const handleSaveEditHabit = (data: {
    id: string;
    title: string;
    desc: string;
    time: string;
    category: HabitCategory;
  }) => {
    setHabits((prev) =>
      prev.map((h) =>
        h.id === data.id
          ? {
              ...h,
              title: data.title,
              desc: data.desc,
              time: data.time,
              category: data.category,
            }
          : h
      )
    );
  };

  const handleDeleteHabit = (id: string) => {
    setHabits((prev) => prev.filter((h) => h.id !== id));
  };

  const updateTrophies = () => {
    const today = getTodayDateString();
    const completedToday = habits.filter((h) => h.status === 'cumplido').length;
    const allDone = completedToday === habits.length && habits.length > 0;

    setTrophies((prev) =>
      prev.map((t) => {
        if (t.id === 'first-step' && stats.totalCompletedCount >= 1) {
          return { ...t, unlocked: true, progress: 1 };
        }
        if (t.id === 'perfect-day' && allDone) {
          return { ...t, unlocked: true, progress: 1 };
        }
        if (t.id === 'master-bones') {
          return {
            ...t,
            progress: Math.min(50, stats.bones),
            unlocked: stats.bones >= 50,
          };
        }
        if (t.id === 'streak-7') {
          return {
            ...t,
            progress: Math.min(7, stats.currentStreak),
            unlocked: stats.currentStreak >= 7,
          };
        }
        return t;
      })
    );
  };

  return (
    <div className="font-sans antialiased text-[#4a3628] bg-stone-200 min-h-screen flex justify-center selection:bg-[#ffd984]">
      {/* Mobile-Frame Container */}
      <div className="w-full max-w-md bg-white min-h-screen relative shadow-2xl overflow-x-hidden flex flex-col">
        {currentView === 'onboarding' && <Onboarding onStart={handleStartApp} />}

        {currentView === 'home' && (
          <HomeTab
            habits={habits}
            stats={stats}
            currentUser={currentUser}
            onUpdateHabitStatus={handleUpdateHabitStatus}
            onOpenAddHabit={() => setIsAddingHabit(true)}
            onOpenEditHabit={(h) => setEditingHabit(h)}
            onOpenProofModal={(h) => setActiveCameraFor(h)}
            onOpenAuth={() => setIsAuthModalOpen(true)}
            onOpenQuickTimer={() => {
              const pendingHabit = habits.find((h) => h.status !== 'cumplido') || habits[0];
              if (pendingHabit) {
                setActiveCameraFor(pendingHabit);
              } else if (habits.length > 0) {
                setActiveCameraFor(habits[0]);
              } else {
                setIsAddingHabit(true);
              }
            }}
          />
        )}

        {currentView === 'calendar' && <CalendarTab habits={habits} />}

        {currentView === 'chat' && <ChatTab habits={habits} stats={stats} />}

        {currentView === 'trophies' && <TrophiesTab trophies={trophies} stats={stats} />}

        {currentView === 'auth' && (
          <div className="min-h-screen bg-stone-100 p-4 pb-28 flex items-center justify-center">
            <AppAuthSystem
              currentUser={currentUser}
              onLogin={handleLoginUser}
              onLogout={handleLogoutUser}
              habits={habits}
              stats={stats}
            />
          </div>
        )}

        {/* Global Bottom Navigation */}
        {currentView !== 'onboarding' && (
          <Navbar 
            currentView={currentView} 
            onChangeView={(v) => setCurrentView(v)} 
            currentUser={currentUser}
          />
        )}

        {/* Auth Modal when opened from top bar */}
        {isAuthModalOpen && (
          <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-[110] flex items-center justify-center p-4 overflow-y-auto">
            <AppAuthSystem
              currentUser={currentUser}
              onLogin={(usr) => {
                handleLoginUser(usr);
                setIsAuthModalOpen(false);
              }}
              onLogout={() => {
                handleLogoutUser();
                setIsAuthModalOpen(false);
              }}
              onClose={() => setIsAuthModalOpen(false)}
              habits={habits}
              stats={stats}
            />
          </div>
        )}


        {/* Add Habit Modal */}
        <AddHabitModal
          isOpen={isAddingHabit}
          onClose={() => setIsAddingHabit(false)}
          onAdd={handleAddNewHabit}
        />

        {/* Edit Habit Modal */}
        <EditHabitModal
          isOpen={!!editingHabit}
          habit={editingHabit}
          onClose={() => setEditingHabit(null)}
          onSave={handleSaveEditHabit}
          onDelete={handleDeleteHabit}
        />

        {/* Camera / Photo Proof of Life Modal */}
        <CameraProofModal
          isOpen={!!activeCameraFor}
          habitTitle={activeCameraFor?.title || ''}
          onClose={() => setActiveCameraFor(null)}
          onConfirmPhoto={handleConfirmProofPhoto}
        />
      </div>
    </div>
  );
}
