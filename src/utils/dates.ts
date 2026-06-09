import { Task } from '../types/task';

const DATE_INPUT_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;
const TIME_INPUT_PATTERN = /^([01]\d|2[0-3]):([0-5]\d)$/;

function pad(value: number): string {
  return value.toString().padStart(2, '0');
}

function parseDateInput(value: string): Date | null {
  const match = DATE_INPUT_PATTERN.exec(value);
  if (!match) {
    return null;
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(year, month - 1, day);

  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null;
  }

  return date;
}

function startOfDay(date: Date): Date {
  const result = new Date(date);
  result.setHours(0, 0, 0, 0);
  return result;
}

function endOfDay(date: Date): Date {
  const result = new Date(date);
  result.setHours(23, 59, 59, 999);
  return result;
}

function getStartOfWeek(date: Date): Date {
  const result = startOfDay(date);
  const day = result.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  result.setDate(result.getDate() + diff);
  return result;
}

function isValidIsoDate(isoString: string): boolean {
  const date = new Date(isoString);
  return !Number.isNaN(date.getTime());
}

export function formatDateInput(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function getTodayDateString(): string {
  return formatDateInput(new Date());
}

export function getYesterdayDateString(): string {
  const date = new Date();
  date.setDate(date.getDate() - 1);
  return formatDateInput(date);
}

export function isValidDateInput(value: string): boolean {
  return parseDateInput(value) !== null;
}

export function isValidTimeInput(value: string): boolean {
  return TIME_INPUT_PATTERN.test(value);
}

export function getDateRangeValidationError(startDate: string, endDate: string): string | null {
  const start = startDate.trim();
  const end = endDate.trim();

  if (!start || !end || !isValidDateInput(start) || !isValidDateInput(end)) {
    return 'Введите даты периода в формате YYYY-MM-DD.';
  }

  if (start > end) {
    return 'Дата начала не может быть позже даты окончания.';
  }

  return null;
}

export function parseDeadline(date: string, time: string): string {
  const parsedDate = parseDateInput(date);
  const timeMatch = TIME_INPUT_PATTERN.exec(time);

  if (!parsedDate || !timeMatch) {
    throw new Error('Invalid deadline input');
  }

  const hours = Number(timeMatch[1]);
  const minutes = Number(timeMatch[2]);
  parsedDate.setHours(hours, minutes, 0, 0);

  return parsedDate.toISOString();
}

export function formatDateTime(isoString: string): string {
  if (!isValidIsoDate(isoString)) {
    return 'Некорректная дата';
  }

  const date = new Date(isoString);
  return `${pad(date.getDate())}.${pad(date.getMonth() + 1)}.${date.getFullYear()}, ${pad(
    date.getHours(),
  )}:${pad(date.getMinutes())}`;
}

export function isToday(isoString: string): boolean {
  return isValidIsoDate(isoString) && formatDateInput(new Date(isoString)) === getTodayDateString();
}

export function isYesterday(isoString: string): boolean {
  return (
    isValidIsoDate(isoString) &&
    formatDateInput(new Date(isoString)) === getYesterdayDateString()
  );
}

export function isTomorrow(isoString: string): boolean {
  if (!isValidIsoDate(isoString)) {
    return false;
  }

  const date = new Date();
  date.setDate(date.getDate() + 1);
  return formatDateInput(new Date(isoString)) === formatDateInput(date);
}

export function isThisWeek(isoString: string): boolean {
  if (!isValidIsoDate(isoString)) {
    return false;
  }

  const today = new Date();
  const start = getStartOfWeek(today);
  const end = endOfDay(new Date(start));
  end.setDate(start.getDate() + 6);

  const target = new Date(isoString);
  return target >= start && target <= end;
}

export function isThisMonth(isoString: string): boolean {
  if (!isValidIsoDate(isoString)) {
    return false;
  }

  const today = new Date();
  const target = new Date(isoString);
  return target.getFullYear() === today.getFullYear() && target.getMonth() === today.getMonth();
}

export function isInDateRange(isoString: string, startDate: string, endDate: string): boolean {
  if (!isValidIsoDate(isoString) || !isValidDateInput(startDate) || !isValidDateInput(endDate)) {
    return false;
  }

  const start = startOfDay(parseDateInput(startDate) as Date);
  const end = endOfDay(parseDateInput(endDate) as Date);

  if (start > end) {
    return false;
  }

  const target = new Date(isoString);
  return target >= start && target <= end;
}

export function getHoursLeft(deadlineIso: string): number {
  if (!isValidIsoDate(deadlineIso)) {
    return 0;
  }

  return (new Date(deadlineIso).getTime() - Date.now()) / (1000 * 60 * 60);
}

export function isOverdue(task: Task): boolean {
  return !task.completed && isValidIsoDate(task.deadline) && new Date(task.deadline).getTime() < Date.now();
}
