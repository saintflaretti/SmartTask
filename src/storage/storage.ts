import AsyncStorage from '@react-native-async-storage/async-storage';

import { Task, UserProgress } from '../types/task';

export const TASKS_STORAGE_KEY = 'SMART_TASK_TASKS';
export const PROGRESS_STORAGE_KEY = 'SMART_TASK_PROGRESS';

export const defaultUserProgress: UserProgress = {
  totalPoints: 0,
  lastDailyBonusDate: null,
};

export async function loadTasks(): Promise<Task[]> {
  try {
    const rawValue = await AsyncStorage.getItem(TASKS_STORAGE_KEY);
    if (!rawValue) {
      return [];
    }

    const parsed = JSON.parse(rawValue);
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    console.warn('Failed to load tasks', error);
    return [];
  }
}

export async function saveTasks(tasks: Task[]): Promise<void> {
  try {
    await AsyncStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(tasks));
  } catch (error) {
    console.warn('Failed to save tasks', error);
  }
}

export async function loadUserProgress(): Promise<UserProgress> {
  try {
    const rawValue = await AsyncStorage.getItem(PROGRESS_STORAGE_KEY);
    if (!rawValue) {
      return defaultUserProgress;
    }

    const parsed = JSON.parse(rawValue);
    return {
      totalPoints: typeof parsed.totalPoints === 'number' ? parsed.totalPoints : 0,
      lastDailyBonusDate:
        typeof parsed.lastDailyBonusDate === 'string' ? parsed.lastDailyBonusDate : null,
    };
  } catch (error) {
    console.warn('Failed to load user progress', error);
    return defaultUserProgress;
  }
}

export async function saveUserProgress(progress: UserProgress): Promise<void> {
  try {
    await AsyncStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(progress));
  } catch (error) {
    console.warn('Failed to save user progress', error);
  }
}

export async function clearAllData(): Promise<void> {
  try {
    await AsyncStorage.multiRemove([TASKS_STORAGE_KEY, PROGRESS_STORAGE_KEY]);
  } catch (error) {
    console.warn('Failed to clear SmartTask data', error);
  }
}
