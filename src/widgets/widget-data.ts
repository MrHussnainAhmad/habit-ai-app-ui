import * as SecureStore from 'expo-secure-store';

import type { HabitSummary } from './HabitSummaryWidget';

const WIDGET_DATA_KEY = 'habit_widget_summary';

export const saveWidgetSummary = async (summary: HabitSummary) => {
  const payload: HabitSummary = {
    total: summary.total ?? 0,
    done: summary.done ?? 0,
    skipped: summary.skipped ?? 0,
    updatedAt: new Date().toISOString(),
  };
  await SecureStore.setItemAsync(WIDGET_DATA_KEY, JSON.stringify(payload));
};

export const loadWidgetSummary = async (): Promise<HabitSummary> => {
  try {
    const raw = await SecureStore.getItemAsync(WIDGET_DATA_KEY);
    if (!raw) {
      return { total: 0, done: 0, skipped: 0 };
    }
    const parsed = JSON.parse(raw);
    return {
      total: Number(parsed?.total) || 0,
      done: Number(parsed?.done) || 0,
      skipped: Number(parsed?.skipped) || 0,
      updatedAt: parsed?.updatedAt,
    };
  } catch {
    return { total: 0, done: 0, skipped: 0 };
  }
};
