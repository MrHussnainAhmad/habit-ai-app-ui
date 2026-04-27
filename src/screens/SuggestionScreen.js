import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  Alert,
  Animated,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { getSuggestionAPI } from '../api/ai';
import { getHabitsAPI, getHistoryAPI } from '../api/habits';
import Button from '../components/Button';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, SIZES, FONTS, GRADIENTS, FONT_FAMILY } from '../utils/theme';

const SuggestionScreen = () => {
  const [suggestion, setSuggestion] = useState(null);
  const [source, setSource] = useState(null);
  const [loading, setLoading] = useState(false);
  const [habits, setHabits] = useState([]);
  const [stats, setStats] = useState({ done: 0, skipped: 0, total: 0 });
  const [fadeAnim] = useState(new Animated.Value(0));
  const insets = useSafeAreaInsets();

  const fetchStats = async () => {
    try {
      const [habitsRes, historyRes] = await Promise.all([
        getHabitsAPI(),
        getHistoryAPI(null, 7),
      ]);

      setHabits(habitsRes.data.habits);

      const logs = historyRes.data.logs;
      const done = logs.filter((l) => l.status === 'done').length;
      const skipped = logs.filter((l) => l.status === 'skipped').length;
      setStats({ done, skipped, total: logs.length });
    } catch (err) {
      console.error('Stats fetch error:', err.message);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchStats();
    }, [])
  );

  const animateIn = () => {
    fadeAnim.setValue(0);
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 500,
      useNativeDriver: true,
    }).start();
  };

  const fetchSuggestion = async () => {
    setLoading(true);
    setSuggestion(null);
    try {
      const res = await getSuggestionAPI();
      setSuggestion(res.data.suggestion);
      setSource(res.data.source);
      animateIn();
    } catch (err) {
      Alert.alert('Error', err.message);
    } finally {
      setLoading(false);
    }
  };

  const sourceLabel = {
    ai: 'AI generated',
    fallback: 'Quick tip',
    system: 'System',
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl refreshing={false} onRefresh={fetchStats} />
      }
    >
      <LinearGradient
        colors={GRADIENTS.primary}
        style={[styles.header, { paddingTop: SIZES.xxl + insets.top }]}
      >
        <Text style={styles.title}>AI Coach</Text>
        <Text style={styles.subtitle}>
          Daily guidance tuned to your habits
        </Text>
      </LinearGradient>

      <View style={styles.body}>
        {/* Stats Summary */}
        <View style={styles.statsCard}>
          <Text style={styles.statsTitle}>Last 7 Days</Text>
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>{habits.length}</Text>
              <Text style={styles.statLabel}>Habits</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={[styles.statNumber, { color: COLORS.success }]}>
                {stats.done}
              </Text>
              <Text style={styles.statLabel}>Done</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={[styles.statNumber, { color: COLORS.danger }]}>
                {stats.skipped}
              </Text>
              <Text style={styles.statLabel}>Skipped</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={[styles.statNumber, { color: COLORS.primary }]}>
                {stats.total > 0
                  ? Math.round((stats.done / stats.total) * 100)
                  : 0}
                %
              </Text>
              <Text style={styles.statLabel}>Rate</Text>
            </View>
          </View>
        </View>

        {/* Habit List Summary */}
        {habits.length > 0 && (
          <View style={styles.habitsCard}>
            <Text style={styles.habitsTitle}>Your Habits</Text>
            {habits.map((h) => (
              <View key={h._id} style={styles.habitRow}>
                <Text style={styles.habitName}>{h.habitName}</Text>
                <Text style={styles.habitFreq}>{h.frequency}</Text>
              </View>
            ))}
          </View>
        )}

        {/* Get Suggestion Button */}
        <Button
          title={loading ? 'Thinking...' : 'Get AI Suggestion'}
          onPress={fetchSuggestion}
          loading={loading}
          style={styles.aiButton}
        />

        {/* Suggestion Result */}
        {suggestion && (
          <Animated.View style={[styles.suggestionCard, { opacity: fadeAnim }]}>
            <View style={styles.suggestionHeader}>
              <Text style={styles.sourceTag}>{sourceLabel[source] || source}</Text>
            </View>
            <Text style={styles.suggestionText}>{suggestion}</Text>
            <View style={styles.suggestionFooter}>
              <Text style={styles.footerText}>
                Tap the button again for a new suggestion
              </Text>
            </View>
          </Animated.View>
        )}

        {/* Empty State */}
        {!suggestion && !loading && (
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>
              Tap the button above to get a personalized suggestion from your AI
              coach
            </Text>
          </View>
        )}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { paddingBottom: SIZES.xl },
  header: {
    marginBottom: SIZES.lg,
    paddingTop: SIZES.xxl,
    paddingHorizontal: SIZES.lg,
    paddingBottom: SIZES.lg,
    borderBottomLeftRadius: SIZES.radiusLg,
    borderBottomRightRadius: SIZES.radiusLg,
  },
  body: { paddingHorizontal: SIZES.lg },
  title: { ...FONTS.h1, color: '#fff' },
  subtitle: { ...FONTS.small, color: '#E6ECFF', marginTop: SIZES.xs },

  // Stats
  statsCard: {
    backgroundColor: COLORS.card,
    borderRadius: SIZES.radiusLg,
    padding: SIZES.md,
    marginBottom: SIZES.md,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  statsTitle: {
    ...FONTS.small,
    color: COLORS.textLight,
    marginBottom: SIZES.sm,
    fontFamily: FONT_FAMILY.semibold,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  statItem: { alignItems: 'center' },
  statNumber: { ...FONTS.h2, color: COLORS.text },
  statLabel: { ...FONTS.caption, color: COLORS.textLight, marginTop: 2 },
  statDivider: {
    width: 1,
    height: 30,
    backgroundColor: COLORS.border,
  },

  // Habits summary
  habitsCard: {
    backgroundColor: COLORS.card,
    borderRadius: SIZES.radiusLg,
    padding: SIZES.md,
    marginBottom: SIZES.md,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  habitsTitle: {
    ...FONTS.small,
    color: COLORS.textLight,
    fontFamily: FONT_FAMILY.semibold,
    marginBottom: SIZES.sm,
  },
  habitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SIZES.xs + 2,
  },
  habitName: { ...FONTS.body, color: COLORS.text, flex: 1 },
  habitFreq: { ...FONTS.caption, color: COLORS.textLight },

  // AI Button
  aiButton: {
    marginTop: SIZES.sm,
    backgroundColor: COLORS.secondary,
  },

  // Suggestion
  suggestionCard: {
    backgroundColor: COLORS.card,
    borderRadius: SIZES.radiusLg,
    padding: SIZES.lg,
    marginTop: SIZES.md,
    borderWidth: 2,
    borderColor: COLORS.primary,
  },
  suggestionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SIZES.md,
  },
  sourceTag: {
    ...FONTS.caption,
    color: COLORS.primary,
    backgroundColor: COLORS.inputBg,
    paddingHorizontal: SIZES.sm,
    paddingVertical: SIZES.xs,
    borderRadius: SIZES.radius,
    overflow: 'hidden',
    fontFamily: FONT_FAMILY.semibold,
  },
  suggestionText: {
    ...FONTS.body,
    color: COLORS.text,
    lineHeight: 24,
  },
  suggestionFooter: {
    marginTop: SIZES.md,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingTop: SIZES.sm,
  },
  footerText: {
    ...FONTS.caption,
    color: COLORS.textLight,
    textAlign: 'center',
  },

  // Empty
  emptyState: {
    alignItems: 'center',
    marginTop: SIZES.xl,
    paddingHorizontal: SIZES.lg,
  },
  emptyEmoji: { fontSize: 48, marginBottom: SIZES.md },
  emptyText: {
    ...FONTS.body,
    color: COLORS.textLight,
    textAlign: 'center',
    lineHeight: 22,
  },
});

export default SuggestionScreen;
