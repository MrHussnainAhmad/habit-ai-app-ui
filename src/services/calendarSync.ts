import { Platform } from 'react-native';
import * as Calendar from 'expo-calendar';
import * as SecureStore from 'expo-secure-store';

const CALENDAR_ID_KEY = 'habit_calendar_id';
const EVENT_MAP_KEY = 'habit_calendar_events';

const toLocalDate = (value: any) => {
  if (!value) return null;
  if (value instanceof Date) return value;
  if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
    const [y, m, d] = value.split('-').map(Number);
    return new Date(y, m - 1, d);
  }
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
};

const getDefaultSource = async () => {
  if (Platform.OS === 'ios') {
    const defaultCalendar = await Calendar.getDefaultCalendarAsync();
    return defaultCalendar.source;
  }
  return { isLocalAccount: true, name: 'AI Habit Tracker' };
};

const getCalendarId = async (): Promise<string> => {
  const stored = await SecureStore.getItemAsync(CALENDAR_ID_KEY);
  if (stored) {
    const calendars = await Calendar.getCalendarsAsync(Calendar.EntityTypes.EVENT);
    const match = calendars.find((cal) => cal.id === stored);
    if (match) return stored;
  }

  const source = await getDefaultSource();
  const newId = await Calendar.createCalendarAsync({
    title: 'AI Habit Tracker',
    color: '#4C6EF5',
    entityType: Calendar.EntityTypes.EVENT,
    sourceId: source.id,
    source,
    name: 'ai-habit-tracker',
    ownerAccount: 'personal',
    accessLevel: Calendar.CalendarAccessLevel.OWNER,
  });
  await SecureStore.setItemAsync(CALENDAR_ID_KEY, newId);
  return newId;
};

const loadEventMap = async (): Promise<Record<string, string>> => {
  const raw = await SecureStore.getItemAsync(EVENT_MAP_KEY);
  if (!raw) return {};
  try {
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
};

const saveEventMap = async (map: Record<string, string>) => {
  await SecureStore.setItemAsync(EVENT_MAP_KEY, JSON.stringify(map));
};

export const getHabitCalendarStatus = async (habitId: string) => {
  const map = await loadEventMap();
  return Boolean(map[habitId]);
};

export const syncHabitToCalendar = async (habit: any) => {
  const { status } = await Calendar.requestCalendarPermissionsAsync();
  if (status !== 'granted') {
    throw new Error('Calendar permission not granted');
  }

  const calendarId = await getCalendarId();
  const eventMap = await loadEventMap();
  const existing = eventMap[habit._id];
  if (existing) return existing;

  const startDate = toLocalDate(new Date());
  startDate.setHours(0, 0, 0, 0);
  const endDate = new Date(startDate);
  endDate.setDate(endDate.getDate() + 1);

  const habitEndDate = toLocalDate(habit.endDate);
  const recurrenceRule = {
    frequency:
      habit.frequency === 'weekly'
        ? Calendar.Frequency.WEEKLY
        : Calendar.Frequency.DAILY,
    endDate: habitEndDate || undefined,
  };

  const eventId = await Calendar.createEventAsync(calendarId, {
    title: habit.habitName,
    notes: `Goal: ${habit.goal}\nFrequency: ${habit.frequency}\nDifficulty: ${habit.difficulty}`,
    startDate,
    endDate,
    allDay: true,
    recurrenceRule,
  });

  eventMap[habit._id] = eventId;
  await saveEventMap(eventMap);
  return eventId;
};

export const removeHabitCalendarSync = async (habitId: string) => {
  const { status } = await Calendar.requestCalendarPermissionsAsync();
  if (status !== 'granted') {
    throw new Error('Calendar permission not granted');
  }

  const eventMap = await loadEventMap();
  const eventId = eventMap[habitId];
  if (!eventId) return;

  try {
    await Calendar.deleteEventAsync(eventId, { futureEvents: true });
  } catch {
    // ignore if already removed
  }

  delete eventMap[habitId];
  await saveEventMap(eventMap);
};
