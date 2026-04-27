import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

const RANDOM_MESSAGES = [
  'Small steps today build momentum for tomorrow.',
  'Try the AI Coach for a quick, personalized nudge.',
  'One habit completed today is a win. Keep it simple.',
  'Consistency beats intensity. Show up for 5 minutes.',
  "Your future self will thank you for today's progress.",
  'Pick the easiest version and just start.',
];

const DAILY_RANDOM_TIME = { hour: 9, minute: 0 };
const HABIT_REMINDER_TIME = { hour: 20, minute: 0 };

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

const getNextTriggerDate = (hour: number, minute: number) => {
  const now = new Date();
  const trigger = new Date();
  trigger.setHours(hour, minute, 0, 0);
  if (trigger <= now) {
    trigger.setDate(trigger.getDate() + 1);
  }
  return trigger;
};

const ensurePermissions = async () => {
  const { status } = await Notifications.getPermissionsAsync();
  if (status !== 'granted') {
    await Notifications.requestPermissionsAsync();
  }
};

const ensureAndroidChannel = async () => {
  if (Platform.OS !== 'android') return;
  await Notifications.setNotificationChannelAsync('default', {
    name: 'Default',
    importance: Notifications.AndroidImportance.DEFAULT,
  });
};

const cancelByType = async (type: string) => {
  const scheduled = await Notifications.getAllScheduledNotificationsAsync();
  await Promise.all(
    scheduled
      .filter((n) => n.content?.data?.type === type)
      .map((n) => Notifications.cancelScheduledNotificationAsync(n.identifier))
  );
};

export const initNotifications = async () => {
  await ensurePermissions();
  await ensureAndroidChannel();
};

export const scheduleDailyRandomNotification = async () => {
  await ensurePermissions();
  await ensureAndroidChannel();
  await cancelByType('random_daily');

  const message =
    RANDOM_MESSAGES[Math.floor(Math.random() * RANDOM_MESSAGES.length)];
  const trigger = getNextTriggerDate(
    DAILY_RANDOM_TIME.hour,
    DAILY_RANDOM_TIME.minute
  );

  await Notifications.scheduleNotificationAsync({
    content: {
      title: 'Daily boost',
      body: message,
      data: { type: 'random_daily' },
    },
    trigger,
  });
};

const getStartOfWeek = (date: Date) => {
  const day = date.getDay(); // 0 = Sun
  const diff = day === 0 ? 6 : day - 1; // Monday start
  const start = new Date(date);
  start.setDate(date.getDate() - diff);
  start.setHours(0, 0, 0, 0);
  return start;
};

const isSameDay = (a: Date, b: Date) => {
  return a.toDateString() === b.toDateString();
};

const toHabitId = (log: any) => {
  return typeof log.habitId === 'object' ? log.habitId._id : log.habitId;
};

export const scheduleHabitReminder = async (habits: any[], logs: any[]) => {
  await ensurePermissions();
  await ensureAndroidChannel();
  await cancelByType('habit_reminder');

  if (!habits || habits.length === 0) return;

  const now = new Date();
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const weekStart = getStartOfWeek(now);

  const doneToday = new Set<string>();
  const doneThisWeek = new Set<string>();

  logs.forEach((log) => {
    if (log.status !== 'done') return;
    const logDate = new Date(log.date);
    const habitId = String(toHabitId(log));
    if (isSameDay(logDate, today)) {
      doneToday.add(habitId);
    }
    if (logDate >= weekStart) {
      doneThisWeek.add(habitId);
    }
  });

  const pending = habits.filter((h) => {
    const id = String(h._id);
    if (h.frequency === 'weekly') {
      return !doneThisWeek.has(id);
    }
    return !doneToday.has(id);
  });

  if (pending.length === 0) return;

  const title = 'Habit reminder';
  const body =
    pending.length === 1
      ? `Your "${pending[0].habitName}" habit is waiting.`
      : "Your habits are waiting. Tap to log today's progress.";

  const trigger = getNextTriggerDate(
    HABIT_REMINDER_TIME.hour,
    HABIT_REMINDER_TIME.minute
  );

  await Notifications.scheduleNotificationAsync({
    content: {
      title,
      body,
      data: { type: 'habit_reminder' },
    },
    trigger,
  });
};
