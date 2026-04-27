import React, { useState, useCallback, useEffect, useMemo, useRef } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  RefreshControl,
  Alert,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { getHistoryAPI } from '../api/habits';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, SIZES, FONTS, GRADIENTS, FONT_FAMILY } from '../utils/theme';
import { buildInsights } from '../utils/insights';

const statusLabel = { done: 'Done', skipped: 'Skipped' };

const HistoryScreen = ({ route }) => {
  const [logs, setLogs] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const insets = useSafeAreaInsets();
  const listRef = useRef(null);
  const insights = buildInsights(logs);

  const fetchHistory = useCallback(async () => {
    try {
      const res = await getHistoryAPI(null, 30);
      setLogs(res.data.logs);
    } catch (err) {
      Alert.alert('Error', err.message);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchHistory();
    }, [fetchHistory])
  );

  useEffect(() => {
    if (route?.params?.focusInsights && listRef.current) {
      listRef.current.scrollToOffset({ offset: 0, animated: true });
    }
  }, [route?.params?.focusInsights]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchHistory();
    setRefreshing(false);
  }, [fetchHistory]);

  const formatDate = useCallback((dateStr) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
    });
  }, []);

  const renderItem = useCallback(
    ({ item }) => {
      const habitName =
        typeof item.habitId === 'object' ? item.habitId.habitName : 'Unknown';

      return (
        <View style={styles.logItem}>
          <View style={styles.logLeft}>
            <View
              style={[
                styles.badge,
                item.status === 'done' ? styles.badgeDone : styles.badgeSkipped,
              ]}
            >
              <Text style={styles.badgeText}>{statusLabel[item.status]}</Text>
            </View>
            <View>
              <Text style={styles.logHabit}>{habitName}</Text>
              <Text style={styles.logDate}>{formatDate(item.date)}</Text>
            </View>
          </View>
          {item.note ? <Text style={styles.logNote}>{item.note}</Text> : null}
        </View>
      );
    },
    [formatDate]
  );

  const keyExtractor = useCallback((item) => item._id, []);

  const listHeader = useMemo(
    () => (
      <View style={styles.insightsCard}>
        <Text style={styles.insightsTitle}>Progress Insights</Text>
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
        <Text style={styles.insightsNote}>Based on the last 30 days</Text>
      </View>
    ),
    [insights.activeDays, insights.completionRate, insights.topHabitName]
  );

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={GRADIENTS.primary}
        style={[styles.header, { paddingTop: SIZES.xxl + insets.top }]}
      >
        <Text style={styles.title}>History</Text>
        <Text style={styles.subtitle}>Last 30 days</Text>
      </LinearGradient>

      <FlatList
        ref={listRef}
        data={logs}
        keyExtractor={keyExtractor}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
        ListHeaderComponent={listHeader}
        initialNumToRender={8}
        maxToRenderPerBatch={6}
        updateCellsBatchingPeriod={50}
        windowSize={8}
        removeClippedSubviews
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyText}>No logs yet</Text>
            <Text style={styles.emptySubtext}>
              Start logging habits from the Home tab
            </Text>
          </View>
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: {
    paddingHorizontal: SIZES.lg,
    paddingTop: SIZES.xxl,
    paddingBottom: SIZES.md,
    borderBottomLeftRadius: SIZES.radiusLg,
    borderBottomRightRadius: SIZES.radiusLg,
  },
  title: { ...FONTS.h2, color: '#fff' },
  subtitle: { ...FONTS.caption, color: '#E6ECFF', marginTop: 2 },
  list: { padding: SIZES.lg },
  logItem: {
    backgroundColor: COLORS.card,
    borderRadius: SIZES.radius,
    padding: SIZES.md,
    marginBottom: SIZES.sm,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  logLeft: { flexDirection: 'row', alignItems: 'center', gap: SIZES.sm },
  badge: {
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 999,
  },
  badgeDone: { backgroundColor: '#ECFDF3' },
  badgeSkipped: { backgroundColor: '#FFF4F4' },
  badgeText: { ...FONTS.caption, color: COLORS.text },
  logHabit: { ...FONTS.body, color: COLORS.text, fontFamily: FONT_FAMILY.semibold },
  logDate: { ...FONTS.caption, color: COLORS.textLight },
  logNote: {
    ...FONTS.caption,
    color: COLORS.textLight,
    marginTop: SIZES.xs,
    fontStyle: 'italic',
    paddingLeft: SIZES.xl + SIZES.sm,
  },
  insightsCard: {
    backgroundColor: COLORS.card,
    borderRadius: SIZES.radiusLg,
    padding: SIZES.md,
    marginBottom: SIZES.md,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  insightsTitle: { ...FONTS.h3, color: COLORS.text, marginBottom: SIZES.sm },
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
  insightsNote: { ...FONTS.caption, color: COLORS.textLight, marginTop: SIZES.sm },
  empty: { alignItems: 'center', marginTop: SIZES.xxl * 2 },
  emptyText: { ...FONTS.h3, color: COLORS.text, marginTop: SIZES.md },
  emptySubtext: { ...FONTS.body, color: COLORS.textLight, marginTop: SIZES.xs },
});

export default HistoryScreen;
