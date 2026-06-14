export type WeekSummary = {
  year: number;
  weekNo: number;
  worked: number;
  targetDays: number;
  targetHours: number;
  overtime: number;
};

export type HolidayDetail = {
  date: string;
  hours: number;
};

export type HolidayResult = {
  totalDays: number;
  usedDays: number;
  remainingDays: number;
  details: HolidayDetail[];
};

export type OvertimeResult = {
  totalWorkDays: number;
  totalTimeToWork: number;
  totalHoursWorked: number;
  overtime: number;
  weeklySummary: WeekSummary[];
};
