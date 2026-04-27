import * as SecureStore from 'expo-secure-store';
import { logHabitAPI } from '../api/habits';
import { toLocalDateKey } from '../utils/date';

const QUEUE_KEY = 'habit_offline_queue';
const MAX_QUEUE = 50;

type QueueItem = {
  habitId: string;
  date: string;
  status: 'done' | 'skipped';
  note?: string;
  createdAt: string;
};

const loadQueue = async (): Promise<QueueItem[]> => {
  try {
    const raw = await SecureStore.getItemAsync(QUEUE_KEY);
    if (!raw) return [];
    const data = JSON.parse(raw);
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
};

const saveQueue = async (queue: QueueItem[]) => {
  await SecureStore.setItemAsync(QUEUE_KEY, JSON.stringify(queue));
};

export const enqueueHabitLog = async (payload: {
  habitId: string;
  date: string | Date;
  status: 'done' | 'skipped';
  note?: string;
}) => {
  const queue = await loadQueue();
  const habitId = String(payload.habitId);
  const dateKey = toLocalDateKey(payload.date);

  const nextItem: QueueItem = {
    habitId,
    date: dateKey,
    status: payload.status,
    note: payload.note || '',
    createdAt: new Date().toISOString(),
  };

  const existingIndex = queue.findIndex(
    (item) =>
      String(item.habitId) === habitId &&
      toLocalDateKey(item.date) === dateKey
  );

  if (existingIndex >= 0) {
    queue[existingIndex] = nextItem;
  } else {
    queue.push(nextItem);
  }

  if (queue.length > MAX_QUEUE) {
    queue.splice(0, queue.length - MAX_QUEUE);
  }

  await saveQueue(queue);
  return queue.length;
};

export const getHabitQueueCount = async () => {
  const queue = await loadQueue();
  return queue.length;
};

export const flushHabitQueue = async () => {
  const queue = await loadQueue();
  if (queue.length === 0) return { flushed: 0, remaining: 0 };

  const remaining: QueueItem[] = [];
  let flushed = 0;

  for (const item of queue) {
    try {
      await logHabitAPI({
        habitId: item.habitId,
        date: item.date,
        status: item.status,
        note: item.note,
      });
      flushed += 1;
    } catch (err: any) {
      const payload = err?.response?.data;
      if (payload?.error === 'Already logged for today') {
        flushed += 1;
        continue;
      }
      remaining.push(item);
    }
  }

  await saveQueue(remaining);
  return { flushed, remaining: remaining.length };
};
