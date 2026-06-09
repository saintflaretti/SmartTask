import React, { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useState } from 'react';

import { defaultUserProgress, loadTasks, loadUserProgress, saveTasks, saveUserProgress, clearAllData } from '../storage/storage';
import { Task, UserProgress } from '../types/task';
import { getTodayDateString, isToday } from '../utils/dates';
import { createDemoTasks } from '../utils/demoData';
import { calculateTaskScore, getMaxDuration, roundScore } from '../utils/scoring';

const DAILY_BONUS_POINTS = 25;

export type DailyBonusStatus = 'no-tasks' | 'incomplete' | 'available' | 'received';

export type DailyBonusClaimResult = {
  status: DailyBonusStatus | 'claimed';
  pointsAwarded: number;
};

type AppContextValue = {
  tasks: Task[];
  progress: UserProgress;
  isLoading: boolean;
  addTask: (task: Task) => Promise<void>;
  updateTask: (task: Task) => Promise<void>;
  deleteTask: (taskId: string) => Promise<void>;
  completeTask: (taskId: string) => Promise<number>;
  addDemoTasks: () => Promise<void>;
  resetAllData: () => Promise<void>;
  addPoints: (points: number) => Promise<void>;
  canClaimDailyBonus: () => boolean;
  getDailyBonusStatus: () => DailyBonusStatus;
  claimDailyBonus: () => Promise<DailyBonusClaimResult>;
};

const AppContext = createContext<AppContextValue | undefined>(undefined);

type AppProviderProps = {
  children: ReactNode;
};

export function AppProvider({ children }: AppProviderProps) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [progress, setProgress] = useState<UserProgress>(defaultUserProgress);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    async function initialize() {
      try {
        const [loadedTasks, loadedProgress] = await Promise.all([loadTasks(), loadUserProgress()]);
        if (isMounted) {
          setTasks(loadedTasks);
          setProgress(loadedProgress);
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    initialize();

    return () => {
      isMounted = false;
    };
  }, []);

  const persistTasks = useCallback(async (nextTasks: Task[]) => {
    setTasks(nextTasks);
    await saveTasks(nextTasks);
  }, []);

  const persistProgress = useCallback(async (nextProgress: UserProgress) => {
    setProgress(nextProgress);
    await saveUserProgress(nextProgress);
  }, []);

  const addTask = useCallback(
    async (task: Task) => {
      await persistTasks([task, ...tasks]);
    },
    [persistTasks, tasks],
  );

  const updateTask = useCallback(
    async (updatedTask: Task) => {
      const nextTasks = tasks.map((task) => (task.id === updatedTask.id ? updatedTask : task));
      await persistTasks(nextTasks);
    },
    [persistTasks, tasks],
  );

  const deleteTask = useCallback(
    async (taskId: string) => {
      const nextTasks = tasks.filter((task) => task.id !== taskId);
      await persistTasks(nextTasks);
    },
    [persistTasks, tasks],
  );

  const addPoints = useCallback(
    async (points: number) => {
      if (points <= 0) {
        return;
      }

      await persistProgress({
        ...progress,
        totalPoints: progress.totalPoints + points,
      });
    },
    [persistProgress, progress],
  );

  const completeTask = useCallback(
    async (taskId: string): Promise<number> => {
      const targetTask = tasks.find((task) => task.id === taskId);
      if (!targetTask || targetTask.completed) {
        return 0;
      }

      // Points are calculated against all currently active tasks, not the current UI filter.
      // This keeps awarded points stable and reflects the user's real task pool at completion time.
      const activeTasks = tasks.filter((task) => !task.completed);
      const maxDuration = getMaxDuration(activeTasks);
      const points = roundScore(calculateTaskScore(targetTask, maxDuration));
      const completedAt = new Date().toISOString();
      const nextTasks = tasks.map((task) =>
        task.id === taskId
          ? {
              ...task,
              completed: true,
              completedAt,
              pointsAwarded: points,
            }
          : task,
      );
      const nextProgress = {
        ...progress,
        totalPoints: progress.totalPoints + points,
      };

      setTasks(nextTasks);
      setProgress(nextProgress);
      await Promise.all([saveTasks(nextTasks), saveUserProgress(nextProgress)]);

      return points;
    },
    [progress, tasks],
  );

  const addDemoTasks = useCallback(async () => {
    await persistTasks([...createDemoTasks(), ...tasks]);
  }, [persistTasks, tasks]);

  const resetAllData = useCallback(async () => {
    await clearAllData();
    setTasks([]);
    setProgress(defaultUserProgress);
  }, []);

  const getDailyBonusStatus = useCallback((): DailyBonusStatus => {
    const today = getTodayDateString();
    const todayTasks = tasks.filter((task) => isToday(task.deadline));

    if (todayTasks.length === 0) {
      return 'no-tasks';
    }

    if (progress.lastDailyBonusDate === today) {
      return 'received';
    }

    if (todayTasks.some((task) => !task.completed)) {
      return 'incomplete';
    }

    return 'available';
  }, [progress.lastDailyBonusDate, tasks]);

  const canClaimDailyBonus = useCallback((): boolean => {
    return getDailyBonusStatus() === 'available';
  }, [getDailyBonusStatus]);

  const claimDailyBonus = useCallback(async (): Promise<DailyBonusClaimResult> => {
    const status = getDailyBonusStatus();

    if (status !== 'available') {
      return {
        status,
        pointsAwarded: 0,
      };
    }

    const today = getTodayDateString();
    const nextProgress = {
      totalPoints: progress.totalPoints + DAILY_BONUS_POINTS,
      lastDailyBonusDate: today,
    };

    await persistProgress(nextProgress);
    return {
      status: 'claimed',
      pointsAwarded: DAILY_BONUS_POINTS,
    };
  }, [getDailyBonusStatus, persistProgress, progress.totalPoints]);

  const value = useMemo<AppContextValue>(
    () => ({
      tasks,
      progress,
      isLoading,
      addTask,
      updateTask,
      deleteTask,
      completeTask,
      addDemoTasks,
      resetAllData,
      addPoints,
      canClaimDailyBonus,
      getDailyBonusStatus,
      claimDailyBonus,
    }),
    [
      tasks,
      progress,
      isLoading,
      addTask,
      updateTask,
      deleteTask,
      completeTask,
      addDemoTasks,
      resetAllData,
      addPoints,
      canClaimDailyBonus,
      getDailyBonusStatus,
      claimDailyBonus,
    ],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useAppContext(): AppContextValue {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useAppContext must be used inside AppProvider');
  }

  return context;
}
