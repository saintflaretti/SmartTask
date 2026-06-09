import { StatisticsSummary, StatsPeriod, Task } from '../types/task';
import {
  isInDateRange,
  isThisMonth,
  isThisWeek,
  isToday,
  isYesterday,
  isOverdue,
} from './dates';

function isInPeriod(
  isoString: string,
  period: StatsPeriod,
  customStart?: string,
  customEnd?: string,
): boolean {
  if (period === 'all') {
    return true;
  }

  if (period === 'today') {
    return isToday(isoString);
  }

  if (period === 'yesterday') {
    return isYesterday(isoString);
  }

  if (period === 'week') {
    return isThisWeek(isoString);
  }

  if (period === 'month') {
    return isThisMonth(isoString);
  }

  if (!customStart || !customEnd) {
    return false;
  }

  return isInDateRange(isoString, customStart, customEnd);
}

export function getTasksByCreatedPeriod(
  tasks: Task[],
  period: StatsPeriod,
  customStart?: string,
  customEnd?: string,
): Task[] {
  return tasks.filter((task) => isInPeriod(task.createdAt, period, customStart, customEnd));
}

export function getTasksByCompletedPeriod(
  tasks: Task[],
  period: StatsPeriod,
  customStart?: string,
  customEnd?: string,
): Task[] {
  return tasks.filter((task) => {
    return (
      task.completed &&
      task.completedAt !== null &&
      isInPeriod(task.completedAt, period, customStart, customEnd)
    );
  });
}

export function calculateCompletionPercent(total: number, completed: number): number {
  if (total === 0) {
    return 0;
  }

  return Math.round((completed / total) * 100);
}

export function calculatePointsForCompletedTasks(tasks: Task[]): number {
  return tasks.reduce((sum, task) => sum + (task.completed ? task.pointsAwarded : 0), 0);
}

export function calculateAveragePoints(tasks: Task[]): number {
  const completedTasks = tasks.filter((task) => task.completed);
  if (completedTasks.length === 0) {
    return 0;
  }

  return Math.round(calculatePointsForCompletedTasks(completedTasks) / completedTasks.length);
}

export function calculateOverdueTasks(tasks: Task[]): number {
  return tasks.filter(isOverdue).length;
}

export function buildStatistics(
  tasks: Task[],
  period: StatsPeriod,
  customStart?: string,
  customEnd?: string,
): StatisticsSummary {
  const createdTasks = getTasksByCreatedPeriod(tasks, period, customStart, customEnd);
  const completedTasks = getTasksByCompletedPeriod(tasks, period, customStart, customEnd);
  const completedFromCreated = createdTasks.filter((task) => task.completed).length;

  return {
    createdCount: createdTasks.length,
    completedCount: completedTasks.length,
    uncompletedCount: createdTasks.filter((task) => !task.completed).length,
    completionPercent: calculateCompletionPercent(createdTasks.length, completedFromCreated),
    pointsEarned: calculatePointsForCompletedTasks(completedTasks),
    averagePoints: calculateAveragePoints(completedTasks),
    overdueCount: calculateOverdueTasks(createdTasks),
  };
}
