type HabitLog = {
  status: 'done' | 'skipped';
  date: string;
  habitId: any;
};

const getHabitName = (log: HabitLog) => {
  if (log?.habitId && typeof log.habitId === 'object') {
    return log.habitId.habitName || 'Habit';
  }
  return 'Habit';
};

const getDateKey = (dateStr: string) => {
  const d = new Date(dateStr);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export const buildInsights = (logs: HabitLog[]) => {
  const safeLogs = logs || [];
  const done = safeLogs.filter((l) => l.status === 'done').length;
  const skipped = safeLogs.filter((l) => l.status === 'skipped').length;
  const total = done + skipped;
  const completionRate = total > 0 ? Math.round((done / total) * 100) : 0;

  const doneByHabit: Record<string, number> = {};
  safeLogs.forEach((log) => {
    if (log.status !== 'done') return;
    const name = getHabitName(log);
    doneByHabit[name] = (doneByHabit[name] || 0) + 1;
  });

  const topHabit = Object.entries(doneByHabit).sort((a, b) => b[1] - a[1])[0];

  const activeDays = new Set<string>();
  safeLogs.forEach((log) => {
    activeDays.add(getDateKey(log.date));
  });

  return {
    done,
    skipped,
    total,
    completionRate,
    topHabitName: topHabit ? topHabit[0] : '-',
    activeDays: activeDays.size,
  };
};
