export type TimeInterval = {
  start: string;
  end?: string;
  duration?: string;
};

export type TimeEntry = {
  id: string;
  description: string;
  projectId: string;
  timeInterval: TimeInterval;
};
