import dayjs from 'dayjs';
import weekday from 'dayjs/plugin/weekday';
import isSameOrBefore from 'dayjs/plugin/isSameOrBefore';
import type { TimeEntry } from '../models/time-entry';

dayjs.extend(weekday);
dayjs.extend(isSameOrBefore);

const API_URL = 'https://api.clockify.me/api/v1';

export const getUserAndWorkspaceId = async (apiKey: string): Promise<{ userId: string; workspaceId: string }> => {
  const response = await fetch(`${API_URL}/user`, {
    method: 'GET',
    headers: { 'x-api-key': apiKey },
  });
  const result = await response.json();
  return { userId: result.id, workspaceId: result.defaultWorkspace };
};

export const getClockifyEntries = async (
  start: dayjs.Dayjs,
  end: dayjs.Dayjs,
  workspaceId: string,
  userId: string,
  apiKey: string,
): Promise<TimeEntry[]> => {
  const times: TimeEntry[] = [];
  let page = 1;

  while (true) {
    const params = new URLSearchParams();
    params.append('start', start.add(-1, 'day').format('YYYY-MM-DDThh:mm:ssZ'));
    params.append('end', end.add(1, 'day').format('YYYY-MM-DDThh:mm:ssZ'));
    params.append('page', String(page));
    params.append('page-size', '200');

    const response = await fetch(
      `${API_URL}/workspaces/${workspaceId}/user/${userId}/time-entries?${params}`,
      { headers: { 'x-api-key': apiKey } },
    );
    const pagedTimes: TimeEntry[] = await response.json();
    if (pagedTimes.length === 0) break;
    times.push(...pagedTimes);
    page++;
  }
  return times;
};
