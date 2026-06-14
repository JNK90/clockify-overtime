import type { Settings, WorkingDaysPreset } from '../models/settings';

const STORAGE_KEYS = {
  API_KEY: 'api-key',
  START: 'start',
  END: 'end',
  WORKING_HOURS: 'workingHoursPerDay',
  PTO: 'pto',
  PRESET: 'workingDaysPreset',
  WORKING_DAYS: 'workingDays',
} as const;

export const loadSettings = (): Partial<Settings> => ({
  start: localStorage.getItem(STORAGE_KEYS.START) ?? undefined,
  end: localStorage.getItem(STORAGE_KEYS.END) ?? undefined,
  workingHoursPerDay: localStorage.getItem(STORAGE_KEYS.WORKING_HOURS)
    ? Number(localStorage.getItem(STORAGE_KEYS.WORKING_HOURS))
    : undefined,
  pto: localStorage.getItem(STORAGE_KEYS.PTO)
    ? Number(localStorage.getItem(STORAGE_KEYS.PTO))
    : undefined,
  workingDaysPreset: (localStorage.getItem(STORAGE_KEYS.PRESET) as WorkingDaysPreset | null) ?? undefined,
  workingDays: localStorage.getItem(STORAGE_KEYS.WORKING_DAYS)
    ? JSON.parse(localStorage.getItem(STORAGE_KEYS.WORKING_DAYS)!)
    : undefined,
});

export const saveSettings = (settings: Partial<Settings>): void => {
  if (settings.start !== undefined) localStorage.setItem(STORAGE_KEYS.START, settings.start);
  if (settings.end !== undefined) localStorage.setItem(STORAGE_KEYS.END, settings.end);
  if (settings.workingHoursPerDay !== undefined)
    localStorage.setItem(STORAGE_KEYS.WORKING_HOURS, String(settings.workingHoursPerDay));
  if (settings.pto !== undefined)
    localStorage.setItem(STORAGE_KEYS.PTO, String(settings.pto));
  if (settings.workingDaysPreset !== undefined)
    localStorage.setItem(STORAGE_KEYS.PRESET, settings.workingDaysPreset);
  if (settings.workingDays !== undefined)
    localStorage.setItem(STORAGE_KEYS.WORKING_DAYS, JSON.stringify(settings.workingDays));
};
