export type Task = {
  id: string;
  title: string;
  description: string;
  deadline: string;
  priority: number;
  duration: number;
  completed: boolean;
  createdAt: string;
  completedAt: string | null;
  pointsAwarded: number;
};

export type UserProgress = {
  totalPoints: number;
  lastDailyBonusDate: string | null;
};

export type SortType = 'smart' | 'deadline' | 'priority' | 'duration';

export type SortDirection = 'asc' | 'desc';

export type DateFilter = 'all' | 'today' | 'tomorrow' | 'week' | 'custom';

export type StatsPeriod = 'today' | 'yesterday' | 'week' | 'month' | 'all' | 'custom';

export type StatisticsSummary = {
  createdCount: number;
  completedCount: number;
  uncompletedCount: number;
  completionPercent: number;
  pointsEarned: number;
  averagePoints: number;
  overdueCount: number;
};
