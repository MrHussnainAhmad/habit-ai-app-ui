import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  Alert,
  TouchableOpacity,
  Platform,
} from 'react-native';
import { getHabitSuggestionAPI } from '../api/ai';
import {
  getHistoryAPI,
  deleteHabitAPI,
  useInsuranceAPI,
  renewInsuranceAPI,
} from '../api/habits';
import Button from '../components/Button';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SIZES, FONTS, GRADIENTS, FONT_FAMILY } from '../utils/theme';
import Input from '../components/Input';
import { askHabitQuestionAPI } from '../api/ai';
import { getTodayKey } from '../utils/date';
import {
  getHabitCalendarStatus,
  syncHabitToCalendar,
  removeHabitCalendarSync,
} from '../services/calendarSync';
import { getPlanCache, setPlanCache } from '../services/aiPlanCache';

const HabitDetailScreen = ({ route, navigation }) => {
  const habit = route.params?.habit;
  const initialSuggestion = route.params?.suggestion || null;
  const initialSource = route.params?.source || null;

  const [suggestion, setSuggestion] = useState(initialSuggestion);
  const [source, setSource] = useState(initialSource);
  const [loading, setLoading] = useState(false);
  const [planDate, setPlanDate] = useState(null);
  const [planUpdatedBy, setPlanUpdatedBy] = useState(null);
  const [stats, setStats] = useState({ done: 0, skipped: 0, total: 0 });
  const insets = useSafeAreaInsets();
  const [question, setQuestion] = useState('');
  const [qaList, setQaList] = useState([]);
  const [asking, setAsking] = useState(false);
  const [insuranceUsedAt, setInsuranceUsedAt] = useState(
    habit?.insuranceLastUsedAt || null
  );
  const [insuranceLoading, setInsuranceLoading] = useState(false);
  const [calendarLinked, setCalendarLinked] = useState(false);
  const [calendarLoading, setCalendarLoading] = useState(false);

  const fetchStats = useCallback(async () => {
    if (!habit?._id) return;
    try {
      const res = await getHistoryAPI(habit._id, 7);
      const logs = res.data.logs || [];
      const done = logs.filter((l) => l.status === 'done').length;
      const skipped = logs.filter((l) => l.status === 'skipped').length;
      setStats({ done, skipped, total: logs.length });
    } catch (err) {
      console.error('Habit stats error:', err.message);
    }
  }, [habit?._id]);

  const handleDelete = async () => {
    if (!habit?._id) return;
    Alert.alert(
      'Delete Habit',
      'This will delete the habit and all related logs. This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              if (calendarLinked) {
                await removeHabitCalendarSync(habit._id);
              }
              await deleteHabitAPI(habit._id);
              Alert.alert('Deleted', 'Habit removed.');
              navigation.popToTop();
            } catch (err) {
              Alert.alert('Error', err.message);
            }
          },
        },
      ]
    );
  };

  const fetchSuggestion = useCallback(
    async (mode = 'manual') => {
    if (!habit?._id) return;
    setLoading(true);
    try {
      const res = await getHabitSuggestionAPI(habit._id);
      setSuggestion(res.data.suggestion);
      setSource(res.data.source);
      const todayKey = getTodayKey();
      setPlanDate(todayKey);
      setPlanUpdatedBy(mode);
      await setPlanCache(habit._id, {
        date: todayKey,
        suggestion: res.data.suggestion,
        source: res.data.source,
        updatedBy: mode,
      });
    } catch (err) {
      Alert.alert('Error', err.message);
    } finally {
      setLoading(false);
    }
  }, [habit?._id]);

  useEffect(() => {
    if (!habit?._id) return;
    fetchStats();

    const hydratePlan = async () => {
      const todayKey = getTodayKey();
      const cached = await getPlanCache(habit._id);

      if (cached && cached.date === todayKey) {
        setSuggestion(cached.suggestion);
        setSource(cached.source);
        setPlanDate(cached.date);
        setPlanUpdatedBy(cached.updatedBy);
        return;
      }

      if (suggestion) {
        setPlanDate(todayKey);
        setPlanUpdatedBy('auto');
        await setPlanCache(habit._id, {
          date: todayKey,
          suggestion,
          source: source || 'ai',
          updatedBy: 'auto',
        });
        return;
      }

      await fetchSuggestion('auto');
    };

    hydratePlan();
  }, [habit?._id, fetchStats, fetchSuggestion, suggestion, source]);

  useEffect(() => {
    if (!habit?._id) return;
    if (Platform.OS === 'android' || Platform.OS === 'ios') {
      getHabitCalendarStatus(habit._id).then(setCalendarLinked).catch(() => null);
    }
  }, [habit?._id]);

  if (!habit) {
    return (
      <View style={styles.center}>
        <Text style={styles.emptyText}>Habit not found</Text>
      </View>
    );
  }

  const completionRate =
    stats.total > 0 ? Math.round((stats.done / stats.total) * 100) : 0;

  const progressionTip = (() => {
    if (stats.total === 0) {
      return 'Start with the smallest version today. Consistency beats intensity.';
    }
    if (completionRate >= 80) {
      return 'You are consistent. Add 1 set or 1-2 reps to keep progressing.';
    }
    if (completionRate >= 50) {
      return 'Keep it steady. Focus on perfect form and time-box the session.';
    }
    return 'Make it easier today: cut the session in half to rebuild momentum.';
  })();

  const isExpired = (() => {
    if (!habit?.endDate) return false;
    const end = new Date(habit.endDate);
    end.setHours(0, 0, 0, 0);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return today > end;
  })();

  const insuranceAvailable = (() => {
    if (!insuranceUsedAt) return true;
    const last = new Date(insuranceUsedAt);
    const now = new Date();
    return (
      last.getFullYear() !== now.getFullYear() ||
      last.getMonth() !== now.getMonth()
    );
  })();

  const formatRenewDate = (iso) => {
    if (!iso) return 'next month';
    const d = new Date(iso);
    return d.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const applyInsuranceResult = async (res, successMessage) => {
    setInsuranceUsedAt(res.data.habit?.insuranceLastUsedAt || new Date().toISOString());
    await fetchStats();
    Alert.alert('Applied', successMessage);
  };

  const useInsurance = async () => {
    if (isExpired) {
      return Alert.alert('Not available', 'This habit has ended.');
    }
    setInsuranceLoading(true);
    try {
      const res = await useInsuranceAPI(habit._id);
      await applyInsuranceResult(res, 'Streak insurance applied for this habit.');
    } catch (err) {
      const payload = err?.response?.data;
      if (payload?.code === 'INSURANCE_USED') {
        const renewDate = formatRenewDate(payload.nextRenewDate);
        const buttons = [{ text: 'Ok', style: 'cancel' }];
        if (payload.canRenewNow) {
          buttons.push({
            text: 'Renew now?',
            onPress: async () => {
              setInsuranceLoading(true);
              try {
                const res = await renewInsuranceAPI(habit._id);
                await applyInsuranceResult(
                  res,
                  'Streak insurance renewed for this habit.'
                );
              } catch (renewErr) {
                Alert.alert('Error', renewErr.message);
              } finally {
                setInsuranceLoading(false);
              }
            },
          });
        }
        Alert.alert(
          'Ops!',
          `Streak insurance already used this month for this habit, will renew on ${renewDate}.`,
          buttons
        );
      } else {
        Alert.alert('Error', err.message);
      }
    } finally {
      setInsuranceLoading(false);
    }
  };

  const sourceLabel = {
    ai: 'AI plan',
    fallback: 'Quick plan',
    system: 'System',
  };

  const askQuestion = async () => {
    if (!question.trim()) {
      return Alert.alert('Error', 'Please enter a question.');
    }
    await submitQuestion(question.trim(), true);
  };

  const submitQuestion = async (text, clearInput = false) => {
    if (qaList.length >= 4) {
      return Alert.alert('Limit reached', 'You can ask up to 4 questions here.');
    }
    setAsking(true);
    try {
      const res = await askHabitQuestionAPI(habit._id, text);
      setQaList((prev) => [...prev, { q: text, a: res.data.answer, source: res.data.source }]);
      if (clearInput) setQuestion('');
    } catch (err) {
      Alert.alert('Error', err.message);
    } finally {
      setAsking(false);
    }
  };

  const quickQuestions = [
    'Suggest a home alternative for today.',
    'Give me the shortest version I can do today.',
    'What form tips should I focus on today?',
  ];

  const handleCalendarSync = async () => {
    if (Platform.OS !== 'android' && Platform.OS !== 'ios') {
      return Alert.alert('Not supported', 'Calendar sync is not available here.');
    }

    setCalendarLoading(true);
    try {
      if (calendarLinked) {
        await removeHabitCalendarSync(habit._id);
        setCalendarLinked(false);
        Alert.alert('Removed', 'This habit was removed from your calendar.');
      } else {
        await syncHabitToCalendar(habit);
        setCalendarLinked(true);
        Alert.alert('Synced', 'This habit is now in your calendar.');
      }
    } catch (err) {
      Alert.alert('Error', err.message || 'Calendar sync failed');
    } finally {
      setCalendarLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.headerBar}>
        <TouchableOpacity
          onPress={() => navigation.popToTop()}
          style={styles.backBtn}
        >
          <Ionicons name="chevron-back" size={22} color={COLORS.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Habit Details</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={false}
            onRefresh={async () => {
              await fetchStats();
              await fetchSuggestion();
            }}
          />
        }
      >
        <LinearGradient
          colors={GRADIENTS.primary}
          style={[styles.header, { paddingTop: SIZES.xxl + insets.top }]}
        >
          <Text style={styles.title}>{habit.habitName}</Text>
          <Text style={styles.goal}>{habit.goal}</Text>
          <Text style={styles.meta}>
            {habit.frequency} - {habit.difficulty}
          </Text>
        </LinearGradient>

        <View style={styles.statsCard}>
          <Text style={styles.statsTitle}>Last 7 Days</Text>
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>{stats.done}</Text>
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
                {completionRate}%
              </Text>
              <Text style={styles.statLabel}>Rate</Text>
            </View>
          </View>
        </View>

        <View style={styles.progressCard}>
          <Text style={styles.statsTitle}>Next Step</Text>
          <Text style={styles.progressText}>{progressionTip}</Text>
        </View>

        <View style={styles.aiCard}>
          <View style={styles.aiHeader}>
            <Text style={styles.aiTitle}>Today's AI Plan</Text>
            <Text style={styles.aiTag}>{sourceLabel[source] || source}</Text>
          </View>

          {suggestion ? (
            <Text style={styles.aiText}>{suggestion}</Text>
          ) : (
            <Text style={styles.aiTextMuted}>
              Tap below to generate a plan for today.
            </Text>
          )}

          <Button
            title={loading ? 'Thinking...' : "Get Today's Plan"}
            onPress={() => {
              const todayKey = getTodayKey();
              if (planDate === todayKey && planUpdatedBy === 'auto') {
                Alert.alert('Already Auto Updated!', "Today's plan was already updated at 12:00 AM.");
                return;
              }
              fetchSuggestion('manual');
            }}
            loading={loading}
            style={styles.aiButton}
          />
        </View>

        <View style={styles.qaCard}>
          <View style={styles.qaHeader}>
            <Text style={styles.qaTitle}>Ask a question</Text>
            <Text style={styles.qaCount}>{qaList.length}/4</Text>
          </View>
          <View style={styles.quickRow}>
            {quickQuestions.map((text) => (
              <TouchableOpacity
                key={text}
                style={styles.quickChip}
                onPress={() => submitQuestion(text)}
                disabled={asking}
              >
                <Text style={styles.quickText}>{text}</Text>
              </TouchableOpacity>
            ))}
          </View>
          <Input
            label="Your question"
            placeholder="e.g. How can I make this habit easier to start?"
            value={question}
            onChangeText={setQuestion}
            multiline
          />
          <Button
            title={asking ? 'Asking...' : 'Ask AI Coach'}
            onPress={askQuestion}
            loading={asking}
            style={styles.aiButton}
          />

          {qaList.map((item, idx) => (
            <View key={`qa-${idx}`} style={styles.qaItem}>
              <Text style={styles.qaQ}>Q: {item.q}</Text>
              <Text style={styles.qaA}>A: {item.a}</Text>
            </View>
          ))}
        </View>

        <View style={styles.insuranceCard}>
          <View style={styles.insuranceHeader}>
            <Text style={styles.insuranceTitle}>Streak Insurance</Text>
            <Text style={styles.insuranceMeta}>
              {insuranceAvailable ? 'Available' : 'Used this month'}
            </Text>
          </View>
          <Text style={styles.insuranceText}>
            Use once per month to protect this habit's streak when you miss a day.
          </Text>
          <Button
            title={insuranceLoading ? 'Applying...' : 'Use Insurance'}
            onPress={useInsurance}
            loading={insuranceLoading}
            style={styles.secondaryBtn}
          />
        </View>

        <View style={styles.calendarCard}>
          <View style={styles.insuranceHeader}>
            <Text style={styles.insuranceTitle}>Calendar Sync</Text>
            <Text style={styles.insuranceMeta}>
              {calendarLinked ? 'Active' : 'Not linked'}
            </Text>
          </View>
          <Text style={styles.insuranceText}>
            Add this habit to your device calendar. It will repeat until the habit ends.
          </Text>
          <Button
            title={
              calendarLoading
                ? 'Working...'
                : calendarLinked
                ? 'Remove from Calendar'
                : 'Add to Calendar'
            }
            onPress={handleCalendarSync}
            loading={calendarLoading}
            style={styles.secondaryBtn}
          />
        </View>

        <View style={styles.dangerZone}>
          <Button
            title="Delete Habit"
            onPress={handleDelete}
            style={styles.deleteButton}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: SIZES.lg, paddingTop: SIZES.md },
  headerBar: {
    height: 56,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SIZES.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    backgroundColor: COLORS.background,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.inputBg,
  },
  headerTitle: { ...FONTS.h3, color: COLORS.text },
  headerSpacer: { width: 36 },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.background,
  },
  emptyText: { ...FONTS.body, color: COLORS.textLight },
  header: {
    marginBottom: SIZES.lg,
    paddingTop: SIZES.xxl,
    paddingHorizontal: SIZES.lg,
    paddingBottom: SIZES.lg,
    borderBottomLeftRadius: SIZES.radiusLg,
    borderBottomRightRadius: SIZES.radiusLg,
  },
  title: { ...FONTS.h1, color: '#fff' },
  goal: { ...FONTS.body, color: '#E6ECFF', marginTop: SIZES.xs },
  meta: { ...FONTS.caption, color: '#E6ECFF', marginTop: SIZES.xs },

  statsCard: {
    backgroundColor: COLORS.card,
    borderRadius: SIZES.radiusLg,
    padding: SIZES.md,
    marginBottom: SIZES.md,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  progressCard: {
    backgroundColor: COLORS.card,
    borderRadius: SIZES.radiusLg,
    padding: SIZES.md,
    marginBottom: SIZES.md,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  progressText: { ...FONTS.body, color: COLORS.textLight, lineHeight: 22 },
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

  aiCard: {
    backgroundColor: COLORS.card,
    borderRadius: SIZES.radiusLg,
    padding: SIZES.lg,
    borderWidth: 2,
    borderColor: COLORS.primary,
  },
  aiHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SIZES.md,
  },
  aiTitle: { ...FONTS.h3, color: COLORS.text },
  aiTag: {
    ...FONTS.caption,
    color: COLORS.primary,
    backgroundColor: COLORS.inputBg,
    paddingHorizontal: SIZES.sm,
    paddingVertical: SIZES.xs,
    borderRadius: SIZES.radius,
    overflow: 'hidden',
    fontFamily: FONT_FAMILY.semibold,
  },
  aiText: { ...FONTS.body, color: COLORS.text, lineHeight: 24 },
  aiTextMuted: { ...FONTS.body, color: COLORS.textLight, lineHeight: 24 },
  aiButton: {
    marginTop: SIZES.md,
    backgroundColor: COLORS.secondary,
  },
  qaCard: {
    backgroundColor: COLORS.card,
    borderRadius: SIZES.radiusLg,
    padding: SIZES.lg,
    marginTop: SIZES.md,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  qaHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SIZES.sm,
  },
  qaTitle: { ...FONTS.h3, color: COLORS.text },
  qaCount: { ...FONTS.caption, color: COLORS.textLight },
  quickRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SIZES.xs,
    marginBottom: SIZES.sm,
  },
  quickChip: {
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 999,
    backgroundColor: COLORS.inputBg,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  quickText: { ...FONTS.caption, color: COLORS.text },
  qaItem: {
    marginTop: SIZES.sm,
    paddingTop: SIZES.sm,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  qaQ: { ...FONTS.caption, color: COLORS.textLight },
  qaA: { ...FONTS.body, color: COLORS.text, marginTop: 4 },
  insuranceCard: {
    backgroundColor: COLORS.card,
    borderRadius: SIZES.radiusLg,
    padding: SIZES.lg,
    marginTop: SIZES.md,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  calendarCard: {
    backgroundColor: COLORS.card,
    borderRadius: SIZES.radiusLg,
    padding: SIZES.lg,
    marginTop: SIZES.md,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  insuranceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SIZES.sm,
  },
  insuranceTitle: { ...FONTS.h3, color: COLORS.text },
  insuranceMeta: { ...FONTS.caption, color: COLORS.textLight },
  insuranceText: { ...FONTS.body, color: COLORS.textLight, marginBottom: SIZES.sm },
  secondaryBtn: { backgroundColor: COLORS.secondary },
  dangerZone: {
    marginTop: SIZES.lg,
  },
  deleteButton: {
    backgroundColor: COLORS.danger,
  },
});

export default HabitDetailScreen;
