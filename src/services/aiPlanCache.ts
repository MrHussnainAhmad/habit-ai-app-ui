import * as SecureStore from 'expo-secure-store';

const CACHE_KEY = 'habit_ai_plan_cache';

export type PlanCacheItem = {
  date: string;
  suggestion: string;
  source?: string;
  updatedBy: 'auto' | 'manual';
};

const loadCache = async (): Promise<Record<string, PlanCacheItem>> => {
  try {
    const raw = await SecureStore.getItemAsync(CACHE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
};

const saveCache = async (cache: Record<string, PlanCacheItem>) => {
  await SecureStore.setItemAsync(CACHE_KEY, JSON.stringify(cache));
};

export const getPlanCache = async (habitId: string) => {
  const cache = await loadCache();
  return cache[habitId] || null;
};

export const setPlanCache = async (habitId: string, item: PlanCacheItem) => {
  const cache = await loadCache();
  cache[habitId] = item;
  await saveCache(cache);
};

export const clearPlanCache = async (habitId: string) => {
  const cache = await loadCache();
  delete cache[habitId];
  await saveCache(cache);
};
