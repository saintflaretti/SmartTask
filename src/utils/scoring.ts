import { SortDirection, SortType, Task } from '../types/task';
import { getHoursLeft } from './dates';

export function getMaxDuration(tasks: Task[]): number {
  const maxDuration = tasks.reduce((max, task) => {
    return task.duration > max ? task.duration : max;
  }, 0);

  return maxDuration > 0 ? maxDuration : 1;
}

export function calculateTaskScore(task: Task, maxDuration: number): number {
  const safeDuration = task.duration > 0 ? task.duration : 1;
  const safeMaxDuration = maxDuration > 0 ? maxDuration : 1;
  const hoursLeft = getHoursLeft(task.deadline);
  const effectiveHoursLeft = Math.max(hoursLeft, 0);
  const urgencyScore = 10 * Math.exp(-effectiveHoursLeft / 12);
  const durationScore = Math.sqrt(safeMaxDuration / safeDuration);
  const overdueBonus = hoursLeft < 0 ? 3 * Math.min(Math.abs(hoursLeft), 24) : 0;

  return task.priority * 5 + urgencyScore + durationScore + overdueBonus;
}

function compareTasks(a: Task, b: Task, sortType: SortType, maxDuration: number): number {
  if (sortType === 'smart') {
    return calculateTaskScore(a, maxDuration) - calculateTaskScore(b, maxDuration);
  }

  if (sortType === 'deadline') {
    return new Date(a.deadline).getTime() - new Date(b.deadline).getTime();
  }

  if (sortType === 'priority') {
    return a.priority - b.priority;
  }

  return a.duration - b.duration;
}

export function sortTasks(
  tasks: Task[],
  sortType: SortType,
  direction: SortDirection,
): Task[] {
  const maxDuration = getMaxDuration(tasks);
  const multiplier = direction === 'asc' ? 1 : -1;

  return [...tasks].sort((a, b) => {
    if (a.completed !== b.completed) {
      return a.completed ? 1 : -1;
    }

    const result = compareTasks(a, b, sortType, maxDuration);
    if (result === 0) {
      return new Date(a.deadline).getTime() - new Date(b.deadline).getTime();
    }

    return result * multiplier;
  });
}

export function roundScore(score: number): number {
  return Math.round(score);
}

export function formatScore(score: number): string {
  return score.toFixed(1);
}
