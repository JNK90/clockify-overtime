import dayjs from 'dayjs';
import weekday from 'dayjs/plugin/weekday';
import isSameOrBefore from 'dayjs/plugin/isSameOrBefore';
import type { TimeEntry } from '../models/time-entry';
import type { OvertimeResult, WeekSummary } from '../models/calculations';

dayjs.extend(weekday);
dayjs.extend(isSameOrBefore);

const temporalRe = /PT(\d{1,2}H)?(\d{1,2}M)?(\d{1,2}S)?/;

export const calculateHours = (duration: string): number => {
  const [h, m, s] = duration.match(temporalRe)!.slice(1).map((x) => Number.parseInt(x, 10) || 0);
  return h + m / 60 + s / 3600;
};

export const getTotalWorkingDays = (start: dayjs.Dayjs, end: dayjs.Dayjs, daysOfWeek: number[]): number => {
  const totalDays = end.diff(start, 'days') + 1;
  let numberOfWorkDays = 0;
  for (let i = 0; i < totalDays; i++) {
    const day = start.add(i, 'days');
    if (daysOfWeek.includes(day.weekday())) numberOfWorkDays++;
  }
  return numberOfWorkDays;
};

export const getIsoWeekNumber = (date: dayjs.Dayjs): number => {
  const d = new Date(Date.UTC(date.year(), date.month(), date.date()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  return Math.ceil(((d.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
};

export const decimalToTime = (decimal: number): string => {
  const sign = decimal < 0 ? '-' : '';
  const absVal = Math.abs(decimal);
  const seconds = absVal * 3600;
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  return `${sign}${h}h ${m}m`;
};

export const calculateOvertime = (
  start: dayjs.Dayjs,
  end: dayjs.Dayjs,
  workingDays: number[],
  workingHoursPerDay: number,
  timeEntries: TimeEntry[],
): OvertimeResult => {
  const totalWorkDays = getTotalWorkingDays(start, end, workingDays);
  const totalTimeToWork = totalWorkDays * workingHoursPerDay;

  const workingHours = timeEntries.map((t) =>
    t.timeInterval.duration ? calculateHours(t.timeInterval.duration) : 0,
  );
  const totalHoursWorked = workingHours.reduce((a, b) => a + b, 0);

  const weekMap: Record<string, Omit<WeekSummary, 'targetHours' | 'overtime'>> = {};

  for (let d = dayjs(start); d.isSameOrBefore(end, 'day'); d = d.add(1, 'day')) {
    const weekNo = getIsoWeekNumber(d);
    const weekKey = `${d.year()}-${String(weekNo).padStart(2, '0')}`;
    if (!weekMap[weekKey]) {
      weekMap[weekKey] = {
        year: d.year(),
        weekNo,
        worked: 0,
        targetDays: 0,
      };
    }
    if (workingDays.includes(d.weekday())) {
      weekMap[weekKey].targetDays++;
    }
  }

  timeEntries.forEach((t) => {
    if (!t.timeInterval?.start || !t.timeInterval?.duration) return;
    const entryDate = dayjs(t.timeInterval.start);
    if (entryDate.isBefore(start, 'day') || entryDate.isAfter(end, 'day')) return;
    const weekNo = getIsoWeekNumber(entryDate);
    const weekKey = `${entryDate.year()}-${String(weekNo).padStart(2, '0')}`;
    if (!weekMap[weekKey]) {
      weekMap[weekKey] = { year: entryDate.year(), weekNo, worked: 0, targetDays: 0 };
    }
    weekMap[weekKey].worked += calculateHours(t.timeInterval.duration);
  });

  const weeklySummary = Object.values(weekMap)
    .sort((a, b) => a.year - b.year || a.weekNo - b.weekNo)
    .map((w) => ({
      ...w,
      targetHours: w.targetDays * workingHoursPerDay,
      overtime: w.worked - w.targetDays * workingHoursPerDay,
    }));

  return {
    totalWorkDays,
    totalTimeToWork,
    totalHoursWorked,
    overtime: totalHoursWorked - totalTimeToWork,
    weeklySummary,
  };
};
