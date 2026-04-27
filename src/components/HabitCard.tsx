import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { COLORS, SIZES, FONTS, FONT_FAMILY } from '../utils/theme';

const difficultyLabel = { easy: 'Easy', medium: 'Medium', hard: 'Hard' };
const frequencyLabel = { daily: 'Every day', weekly: 'Every week' };

const HabitCard = ({ habit, onLog, todayLog, onPress }) => {
  const isDone = todayLog?.status === 'done';
  const isSkipped = todayLog?.status === 'skipped';
  const endDate = habit.endDate ? new Date(habit.endDate) : null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  let isExpired = false;
  if (endDate) {
    const endMidnight = new Date(endDate);
    endMidnight.setHours(0, 0, 0, 0);
    isExpired = today > endMidnight;
  }

  const statusLabel = isExpired
    ? 'Ended'
    : isDone
    ? 'Done'
    : isSkipped
    ? 'Skipped'
    : null;

  const topContent = (
    <View style={styles.top}>
      <View style={styles.info}>
        <Text style={styles.name}>{habit.habitName}</Text>
        <Text style={styles.goal}>{habit.goal}</Text>
        <Text style={styles.meta}>
          {difficultyLabel[habit.difficulty]} - {frequencyLabel[habit.frequency]}
        </Text>
      </View>
      {statusLabel ? (
        <View
          style={[
            styles.statusPill,
            isExpired
              ? styles.statusEnded
              : isDone
              ? styles.statusDone
              : styles.statusSkipped,
          ]}
        >
          <Text style={styles.statusText}>{statusLabel}</Text>
        </View>
      ) : null}
    </View>
  );

  return (
    <View style={[styles.card, isDone && styles.cardDone]}>
      {onPress ? (
        <TouchableOpacity activeOpacity={0.8} onPress={() => onPress(habit)}>
          {topContent}
        </TouchableOpacity>
      ) : (
        topContent
      )}

      {!todayLog && !isExpired && (
        <View style={styles.actions}>
          <TouchableOpacity
            style={[styles.actionBtn, styles.doneBtn]}
            onPress={() => onLog(habit._id, 'done')}
          >
            <Text style={styles.actionText}>Done</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionBtn, styles.skipBtn]}
            onPress={() => onLog(habit._id, 'skipped')}
          >
            <Text style={[styles.actionText, styles.skipText]}>Skip</Text>
          </TouchableOpacity>
        </View>
      )}

      {todayLog?.note ? (
        <Text style={styles.note}>Note: {todayLog.note}</Text>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.card,
    borderRadius: SIZES.radiusLg,
    padding: SIZES.md,
    marginBottom: SIZES.md,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  cardDone: {
    borderColor: COLORS.success,
    backgroundColor: '#F4FFFA',
  },
  top: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  info: { flex: 1 },
  name: { ...FONTS.h3, color: COLORS.text },
  goal: { ...FONTS.small, color: COLORS.textLight, marginTop: 2 },
  meta: { ...FONTS.caption, color: COLORS.textLight, marginTop: SIZES.xs },
  statusPill: {
    alignSelf: 'flex-start',
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 999,
    marginLeft: SIZES.sm,
  },
  statusDone: { backgroundColor: '#ECFDF3' },
  statusSkipped: { backgroundColor: '#FFF4F4' },
  statusEnded: { backgroundColor: '#F2F4F7' },
  statusText: { ...FONTS.caption, color: COLORS.text },
  actions: {
    flexDirection: 'row',
    marginTop: SIZES.md,
    gap: SIZES.sm,
  },
  actionBtn: {
    flex: 1,
    paddingVertical: SIZES.sm + 2,
    borderRadius: SIZES.radius,
    alignItems: 'center',
  },
  doneBtn: { backgroundColor: COLORS.success },
  skipBtn: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  actionText: { ...FONTS.small, fontFamily: FONT_FAMILY.semibold, color: '#fff' },
  skipText: { color: COLORS.textLight },
  note: {
    ...FONTS.caption,
    color: COLORS.textLight,
    marginTop: SIZES.sm,
    fontStyle: 'italic',
  },
});

export default React.memo(HabitCard);
