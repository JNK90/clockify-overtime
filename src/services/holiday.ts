import dayjs from 'dayjs';
import type { TimeEntry } from '../models/time-entry';
import type { HolidayResult } from '../models/calculations';
import { calculateHours } from './overtime';

const HOLIDAY_PROJECT_ID = '63dcf27783d3c529999f1304';

export const calculateHoliday = (
  timeEntries: TimeEntry[],
  workingHoursPerDay: number,
  ptoPerYear: number,
): HolidayResult => {
  const usedHoliday = timeEntries.filter((t) => t.projectId === HOLIDAY_PROJECT_ID);
  const usedHolidayHours = usedHoliday
    .map((t) => (t.timeInterval.duration ? calculateHours(t.timeInterval.duration) : 0))
    .reduce((a, b) => a + b, 0);
  const usedPto = usedHolidayHours / workingHoursPerDay;

  const details = usedHoliday.map((t) => ({
    date: t.timeInterval.start ? dayjs(t.timeInterval.start).format('DD.MM.YY') : 'Unknown',
    hours: t.timeInterval.duration ? calculateHours(t.timeInterval.duration) : 0,
  }));

  return {
    totalDays: ptoPerYear,
    usedDays: usedPto,
    remainingDays: ptoPerYear - usedPto,
    details,
  };
};
