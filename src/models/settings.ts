export type WorkingDaysPreset = 'mon-fri' | 'every-day' | 'custom';

export type Settings = {
  apiKey: string;
  start: string;
  end: string;
  workingHoursPerDay: number;
  pto: number;
  workingDaysPreset: WorkingDaysPreset;
  workingDays: number[];
};
