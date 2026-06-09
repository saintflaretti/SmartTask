import { Task } from '../types/task';

function addHours(date: Date, hours: number): Date {
  const result = new Date(date);
  result.setHours(result.getHours() + hours);
  return result;
}

function addDays(date: Date, days: number): Date {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

function buildDeadline(daysFromToday: number, hour: number, minute = 0): string {
  const date = addDays(new Date(), daysFromToday);
  date.setHours(hour, minute, 0, 0);
  return date.toISOString();
}

function buildCurrentWeekDeadline(): string {
  const now = new Date();
  const day = now.getDay();
  const daysUntilSunday = day === 0 ? 0 : 7 - day;
  const offset = Math.min(3, daysUntilSunday);
  const date = addDays(now, offset);
  date.setHours(18, 0, 0, 0);

  if (date.getTime() <= now.getTime()) {
    date.setHours(23, 59, 0, 0);
  }

  return date.toISOString();
}

export function createDemoTasks(): Task[] {
  const now = new Date();
  const createdAt = now.toISOString();
  const baseId = Date.now();

  return [
    {
      id: `${baseId}-1`,
      title: 'Подготовить презентацию',
      description: 'Собрать финальные слайды и проверить структуру выступления.',
      deadline: addHours(now, 3).toISOString(),
      priority: 5,
      duration: 1.5,
      completed: false,
      createdAt,
      completedAt: null,
      pointsAwarded: 0,
    },
    {
      id: `${baseId}-2`,
      title: 'Проверить список литературы',
      description: 'Сверить оформление источников с требованиями методички.',
      deadline: buildDeadline(2, 16),
      priority: 2,
      duration: 1,
      completed: false,
      createdAt,
      completedAt: null,
      pointsAwarded: 0,
    },
    {
      id: `${baseId}-3`,
      title: 'Написать отчёт',
      description: 'Доработать аналитическую часть и выводы по проекту.',
      deadline: buildDeadline(4, 20),
      priority: 4,
      duration: 6,
      completed: false,
      createdAt,
      completedAt: null,
      pointsAwarded: 0,
    },
    {
      id: `${baseId}-4`,
      title: 'Отправить документ',
      description: 'Передать научному руководителю последнюю версию документа.',
      deadline: addHours(now, -5).toISOString(),
      priority: 4,
      duration: 0.5,
      completed: false,
      createdAt,
      completedAt: null,
      pointsAwarded: 0,
    },
    {
      id: `${baseId}-5`,
      title: 'Повторить теорию',
      description: 'Освежить определения, алгоритм сортировки и расчёт очков.',
      deadline: buildDeadline(1, 11),
      priority: 3,
      duration: 2,
      completed: false,
      createdAt,
      completedAt: null,
      pointsAwarded: 0,
    },
    {
      id: `${baseId}-6`,
      title: 'Сделать финальное тестирование',
      description: 'Проверить CRUD, фильтры, статистику и ежедневный бонус.',
      deadline: buildCurrentWeekDeadline(),
      priority: 5,
      duration: 3,
      completed: false,
      createdAt,
      completedAt: null,
      pointsAwarded: 0,
    },
  ];
}
