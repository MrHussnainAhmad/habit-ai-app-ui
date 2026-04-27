import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import Input from '../components/Input';
import Button from '../components/Button';
import { createHabitAPI } from '../api/habits';
import { getHabitSuggestionAPI } from '../api/ai';
import { COLORS, SIZES, FONTS } from '../utils/theme';

const FREQUENCIES = ['daily', 'weekly'];
const DIFFICULTIES = ['easy', 'medium', 'hard'];

const Chip = ({ label, selected, onPress }) => (
  <TouchableOpacity
    style={[styles.chip, selected && styles.chipSelected]}
    onPress={onPress}
  >
    <Text style={[styles.chipText, selected && styles.chipTextSelected]}>
      {label}
    </Text>
  </TouchableOpacity>
);

const CreateHabitScreen = ({ navigation }) => {
  const [habitName, setHabitName] = useState('');
  const [goal, setGoal] = useState('');
  const [frequency, setFrequency] = useState('daily');
  const [difficulty, setDifficulty] = useState('medium');
  const [endDate, setEndDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 30);
    return d;
  });
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const e = {};
    if (!habitName.trim()) e.habitName = 'Habit name is required';
    if (!goal.trim()) e.goal = 'Goal is required';
    if (!endDate) e.endDate = 'End date is required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleCreate = async () => {
    if (!validate()) return;
    setLoading(true);
    try {
      const res = await createHabitAPI({
        habitName: habitName.trim(),
        goal: goal.trim(),
        frequency,
        difficulty,
        endDate: `${endDate.getFullYear()}-${String(endDate.getMonth() + 1).padStart(2, '0')}-${String(endDate.getDate()).padStart(2, '0')}`,
      });
      const habit = res.data.habit;
      let suggestionData = null;

      try {
        const suggestionRes = await getHabitSuggestionAPI(habit._id);
        suggestionData = suggestionRes.data;
      } catch (err) {
        console.error('AI suggestion error:', err.message);
      }

      navigation.replace('HabitDetail', {
        habit,
        suggestion: suggestionData?.suggestion,
        source: suggestionData?.source,
      });
    } catch (err) {
      Alert.alert('Error', err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backBtn}
        >
          <Ionicons name="chevron-back" size={22} color={COLORS.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>New Habit</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <Input
          label="Habit Name"
          placeholder="e.g. Exercise, Read, Meditate"
          value={habitName}
          onChangeText={setHabitName}
          error={errors.habitName}
        />

        <Input
          label="Goal"
          placeholder="e.g. Stay fit and healthy"
          value={goal}
          onChangeText={setGoal}
          error={errors.goal}
          multiline
        />

        <Text style={styles.label}>End Date</Text>
        <TouchableOpacity
          style={styles.dateRow}
          onPress={() => setShowDatePicker(true)}
        >
          <Text style={styles.dateText}>
            {endDate.toLocaleDateString('en-US', {
              month: 'short',
              day: 'numeric',
              year: 'numeric',
            })}
          </Text>
          <Ionicons name="calendar-outline" size={18} color={COLORS.textLight} />
        </TouchableOpacity>
        {errors.endDate ? (
          <Text style={styles.errorText}>{errors.endDate}</Text>
        ) : null}

        {showDatePicker && (
          <DateTimePicker
            value={endDate}
            mode="date"
            display="default"
            minimumDate={new Date()}
            onChange={(event, selectedDate) => {
              setShowDatePicker(false);
              if (selectedDate) setEndDate(selectedDate);
            }}
          />
        )}

        <Text style={styles.label}>Frequency</Text>
        <View style={styles.chipRow}>
          {FREQUENCIES.map((f) => (
            <Chip
              key={f}
              label={f}
              selected={frequency === f}
              onPress={() => setFrequency(f)}
            />
          ))}
        </View>

        <Text style={styles.label}>Difficulty</Text>
        <View style={styles.chipRow}>
          {DIFFICULTIES.map((d) => (
            <Chip
              key={d}
              label={d}
              selected={difficulty === d}
              onPress={() => setDifficulty(d)}
            />
          ))}
        </View>

        <View style={styles.btnWrap}>
          <Button title="Create Habit" onPress={handleCreate} loading={loading} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: SIZES.lg },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.inputBg,
    borderRadius: 14,
    paddingVertical: SIZES.sm + 6,
    paddingHorizontal: SIZES.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SIZES.xs,
  },
  dateText: { ...FONTS.body, color: COLORS.text },
  errorText: { ...FONTS.caption, color: COLORS.danger, marginBottom: SIZES.sm },
  header: {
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
  label: {
    ...FONTS.small,
    color: COLORS.text,
    marginBottom: SIZES.sm,
    marginTop: SIZES.xs,
  },
  chipRow: {
    flexDirection: 'row',
    gap: SIZES.sm,
    marginBottom: SIZES.md,
  },
  chip: {
    paddingVertical: SIZES.sm,
    paddingHorizontal: SIZES.md,
    borderRadius: SIZES.radius,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.card,
  },
  chipSelected: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  chipText: { ...FONTS.small, color: COLORS.text },
  chipTextSelected: { color: '#fff' },
  btnWrap: { marginTop: SIZES.lg },
});

export default CreateHabitScreen;
