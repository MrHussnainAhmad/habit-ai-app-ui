import React, { useState, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  RefreshControl,
  Alert,
  Platform,
  NativeModules,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useAuth } from '../context/AuthContext';
import { getHabitsAPI, logHabitAPI, getHistoryAPI } from '../api/habits';
import HabitCard from '../components/HabitCard';
import LogModal from '../components/LogModal';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, SIZES, FONTS, GRADIENTS } from '../utils/theme';
import { scheduleHabitReminder } from '../services/notifications';
import { buildInsights } from '../utils/insights';
import { getTodayKey, toLocalDateKey } from '../utils/date';
import {
  enqueueHabitLog,
  flushHabitQueue,
  getHabitQueueCount,
} from '../services/offlineQueue';
import { requestWidgetUpdate } from 'react-native-android-widget';
import { HabitSummaryWidget } from '../widgets/HabitSummaryWidget';
import { saveWidgetSummary } from '../widgets/widget-data';

const HomeScreen = ({ navigation }) => {
  const { user } = useAuth();
  const insets = useSafeAreaInsets();
  const [habits, setHabits] = useState([]);
  const [todayLogs, setTodayLogs] = useState({});
  const [refreshing, setRefreshing] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedHabit, setSelectedHabit] = useState(null);
  const [selectedStatus, setSelectedStatus] = useState(null);
  const [pendingCount, setPendingCount] = useState(0);
  const [syncing, setSyncing] = useState(false);
  const [insights, setInsights] = useState({
    completionRate: 0,
    activeDays: 0,
    topHabitName: '-',
  });

  const today = getTodayKey();

  const getLogCounts = useCallback((logsMap) => {
    const values = Object.values(logsMap);
    const done = values.filter((l) => l.status === 'done').length;
    const skipped = values.filter((l) => l.status === 'skipped').length;
    return { done, skipped };
  }, []);

  const updateWidgetSummary = useCallback(
    async ({ total, done, skipped }) => {
      if (Platform.OS !== 'android' || !NativeModules?.AndroidWidget) return;
      try {
        const summary = { total, done, skipped };
        await saveWidgetSummary(summary);
        await requestWidgetUpdate({
          widgetName: 'HabitSummary',
          renderWidget: () => <HabitSummaryWidget summary={summary} />,
        });
      } catch (err) {
        console.warn('Widget update failed:', err?.message || err);
      }
    },
    []
  );

  const refreshPending = useCallback(async () => {
    const count = await getHabitQueueCount();
    setPendingCount(count);
  }, []);

  const fetchData = useCallback(async () => {
    try {
      const [habitsRes, historyRes] = await Promise.all([
        getHabitsAPI(),
        getHistoryAPI(null, 7),
      ]);

      setHabits(habitsRes.data.habits);

      const logsMap = {};
      const logs = historyRes.data.logs || [];
      logs.forEach((log) => {
        const logDate = toLocalDateKey(log.date);
        if (logDate === today) {
          const key = String(log.habitId?._id || log.habitId);
          logsMap[key] = log;
        }
      });
      setTodayLogs(logsMap);
      const { done, skipped } = getLogCounts(logsMap);
      updateWidgetSummary({
        total: habitsRes.data.habits.length,
        done,
        skipped,
      });

      const summary = buildInsights(logs);
      setInsights({
        completionRate: summary.completionRate,
        activeDays: summary.activeDays,
        topHabitName: summary.topHabitName,
      });

      scheduleHabitReminder(habitsRes.data.habits, logs).catch(() => null);
    } catch (err) {
      Alert.alert('Error', err.message);
    }
  }, [getLogCounts, today, updateWidgetSummary]);

  useFocusEffect(
    useCallback(() => {
      const run = async () => {
        await flushHabitQueue();
        await refreshPending();
        await fetchData();
      };
      run();
    }, [fetchData, refreshPending])
  );

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await flushHabitQueue();
    await refreshPending();
    await fetchData();
    setRefreshing(false);
  }, [fetchData, refreshPending]);

  const handleLog = useCallback((habitId, status) => {
    setSelectedHabit(habitId);
    setSelectedStatus(status);
    setModalVisible(true);
  }, []);

  const openDetail = useCallback(
    (habit) => {
      navigation.navigate('HabitDetail', { habit });
    },
    [navigation]
  );

  const submitLog = useCallback(async (habitId, status, note) => {
    try {
      const res = await logHabitAPI({ habitId, date: today, status, note });
      const log = res?.data?.log;
      if (log) {
        setTodayLogs((prev) => ({
          ...prev,
          [String(habitId)]: log,
        }));
      }
      await fetchData();
      return true;
    } catch (err) {
      const payload = err?.response?.data;
      if (payload?.error === 'Already logged for today') {
        const next = payload.nextAvailableDate
          ? new Date(payload.nextAvailableDate).toLocaleDateString('en-US', {
              month: 'short',
              day: 'numeric',
              year: 'numeric',
            })
          : 'tomorrow';
        Alert.alert(
          'Already logged',
          `You can log again after 12:00 AM. Next available: ${next}.`
        );
        return false;
      }

      if (err?.isNetworkError) {
        await enqueueHabitLog({
          habitId,
          date: today,
          status,
          note,
        });
        setTodayLogs((prev) => {
          const next = {
            ...prev,
            [String(habitId)]: {
              habitId,
              date: today,
              status,
              note: note || '',
            },
          };
          const { done, skipped } = getLogCounts(next);
          updateWidgetSummary({
            total: habits.length,
            done,
            skipped,
          });
          return next;
        });
        await refreshPending();
        Alert.alert('Saved offline', 'We will sync this log when you are online.');
        return true;
      }

      Alert.alert('Error', err.message);
      return false;
    }
  }, [fetchData, getLogCounts, habits.length, refreshPending, today, updateWidgetSummary]);

  const completedCount = Object.values(todayLogs).filter(
    (l) => l.status === 'done'
  ).length;

  const renderItem = useCallback(
    ({ item }) => (
      <HabitCard
        habit={item}
        todayLog={todayLogs[String(item._id)]}
        onLog={handleLog}
        onPress={openDetail}
      />
    ),
    [todayLogs, handleLog, openDetail]
  );

  const keyExtractor = useCallback((item) => item._id, []);

  const listEmpty = useMemo(
    () => (
      <View style={styles.empty}>
        <Text style={styles.emptyText}>No habits yet</Text>
        <Text style={styles.emptySubtext}>
          Create your first habit to get started
        </Text>
      </View>
    ),
    []
  );

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={GRADIENTS.primary}
        style={[styles.hero, { paddingTop: SIZES.xxl + insets.top }]}
      >
        <View style={styles.heroRow}>
          <View>
            <Text style={styles.greeting}>Welcome back</Text>
            <Text style={styles.email}>{user?.name || user?.email}</Text>
          </View>
          <TouchableOpacity
            onPress={() => navigation.navigate('Profile')}
            style={styles.profileBtn}
          >
            <Ionicons name="person-circle-outline" size={24} color="#fff" />
          </TouchableOpacity>
        </View>
        <View style={styles.heroCard}>
          <Text style={styles.heroLabel}>Today's progress</Text>
          <Text style={styles.heroValue}>
            {completedCount}/{habits.length} habits completed
          </Text>
        </View>
      </LinearGradient>

      <View style={styles.insightsWrap}>
        <TouchableOpacity
          style={styles.insightsCard}
          onPress={() => navigation.navigate('History', { focusInsights: true })}
        >
          <View style={styles.insightsHeader}>
            <Text style={styles.insightsTitle}>Progress Insights</Text>
            <View style={styles.insightsLink}>
              <Text style={styles.insightsLinkText}>View</Text>
              <Ionicons name="chevron-forward" size={16} color={COLORS.primary} />
            </View>
          </View>
          <View style={styles.insightsRow}>
            <View style={styles.insightsItem}>
              <Text style={styles.insightsValue}>{insights.completionRate}%</Text>
              <Text style={styles.insightsLabel}>Completion</Text>
            </View>
            <View style={styles.insightsDivider} />
            <View style={styles.insightsItem}>
              <Text style={styles.insightsValue}>{insights.activeDays}</Text>
              <Text style={styles.insightsLabel}>Active days</Text>
            </View>
            <View style={styles.insightsDivider} />
            <View style={styles.insightsItem}>
              <Text style={styles.insightsValue} numberOfLines={1}>
                {insights.topHabitName}
              </Text>
              <Text style={styles.insightsLabel}>Top habit</Text>
            </View>
          </View>
        </TouchableOpacity>
      </View>

      {pendingCount > 0 && (
        <TouchableOpacity
          style={styles.pendingBanner}
          onPress={async () => {
            setSyncing(true);
            await flushHabitQueue();
            await refreshPending();
            await fetchData();
            setSyncing(false);
          }}
        >
          <View style={styles.pendingLeft}>
            <Ionicons name="cloud-offline-outline" size={18} color={COLORS.primary} />
            <Text style={styles.pendingText}>
              {pendingCount} update{pendingCount > 1 ? 's' : ''} pending
            </Text>
          </View>
          <Text style={styles.pendingLink}>{syncing ? 'Syncing...' : 'Sync now'}</Text>
        </TouchableOpacity>
      )}

      <FlatList
        data={habits}
        keyExtractor={keyExtractor}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
        initialNumToRender={6}
        maxToRenderPerBatch={6}
        updateCellsBatchingPeriod={50}
        windowSize={7}
        removeClippedSubviews
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={listEmpty}
      />

      <TouchableOpacity
        style={[styles.fab, { bottom: 20 + insets.bottom }]}
        onPress={() => navigation.navigate('CreateHabit')}
      >
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>

      <LogModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        onSubmit={submitLog}
        habitId={selectedHabit}
        status={selectedStatus}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  hero: {
    paddingTop: SIZES.xxl,
    paddingHorizontal: SIZES.lg,
    paddingBottom: SIZES.lg,
    borderBottomLeftRadius: SIZES.radiusLg,
    borderBottomRightRadius: SIZES.radiusLg,
  },
  heroRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  greeting: { ...FONTS.h2, color: '#fff' },
  email: { ...FONTS.caption, color: '#E6ECFF', marginTop: 2 },
  profileBtn: {
    paddingVertical: SIZES.xs,
    paddingHorizontal: SIZES.sm,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.35)',
  },
  heroCard: {
    marginTop: SIZES.md,
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: SIZES.radiusLg,
    padding: SIZES.md,
  },
  heroLabel: { ...FONTS.caption, color: '#E6ECFF' },
  heroValue: { ...FONTS.h3, color: '#fff', marginTop: 2 },
  insightsWrap: {
    paddingHorizontal: SIZES.lg,
    marginTop: SIZES.md,
  },
  insightsCard: {
    backgroundColor: COLORS.card,
    borderRadius: SIZES.radiusLg,
    padding: SIZES.md,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  insightsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SIZES.sm,
  },
  insightsTitle: { ...FONTS.h3, color: COLORS.text },
  insightsLink: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  insightsLinkText: { ...FONTS.caption, color: COLORS.primary },
  insightsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  insightsItem: { flex: 1, alignItems: 'center' },
  insightsValue: { ...FONTS.h3, color: COLORS.text },
  insightsLabel: { ...FONTS.caption, color: COLORS.textLight, marginTop: 2 },
  insightsDivider: {
    width: 1,
    height: 28,
    backgroundColor: COLORS.border,
  },
  list: { padding: SIZES.lg, paddingBottom: 100 },
  empty: { alignItems: 'center', marginTop: SIZES.xxl * 2 },
  emptyText: { ...FONTS.h3, color: COLORS.text, marginTop: SIZES.md },
  emptySubtext: { ...FONTS.body, color: COLORS.textLight, marginTop: SIZES.xs },
  fab: {
    position: 'absolute',
    bottom: 20,
    right: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },
  fabText: { fontSize: 28, color: '#fff', marginTop: -2 },
  pendingBanner: {
    marginTop: SIZES.sm,
    marginHorizontal: SIZES.lg,
    paddingVertical: SIZES.sm,
    paddingHorizontal: SIZES.md,
    borderRadius: SIZES.radiusLg,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.card,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  pendingLeft: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  pendingText: { ...FONTS.caption, color: COLORS.text },
  pendingLink: {
    ...FONTS.caption,
    color: COLORS.primary,
  },
});

export default HomeScreen;
