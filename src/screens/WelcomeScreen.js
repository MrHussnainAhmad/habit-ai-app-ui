import React from 'react';
import { Modal, View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, SIZES, FONTS, GRADIENTS } from '../utils/theme';

const WelcomeScreen = ({ visible, onClose }) => {
  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.overlay}>
        <SafeAreaView style={styles.card} edges={['top', 'bottom']}>
          <LinearGradient colors={GRADIENTS.primary} style={styles.hero}>
            <Text style={styles.title}>Welcome to AI Habit Tracker</Text>
            <Text style={styles.subtitle}>
              You're all set. Create habits, stay consistent, and let your AI coach
              guide your daily plan.
            </Text>
          </LinearGradient>

          <View style={styles.body}>
            <View style={styles.tipRow}>
              <Text style={styles.tipTitle}>1. Build your first habit</Text>
              <Text style={styles.tipText}>
                Start small and focus on consistency.
              </Text>
            </View>
            <View style={styles.tipRow}>
              <Text style={styles.tipTitle}>2. Log daily progress</Text>
              <Text style={styles.tipText}>
                One tap to keep your streaks alive.
              </Text>
            </View>
            <View style={styles.tipRow}>
              <Text style={styles.tipTitle}>3. Use AI Coach</Text>
              <Text style={styles.tipText}>
                Get a plan for today and quick answers.
              </Text>
            </View>

            <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
              <Text style={styles.closeText}>Get Started</Text>
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.5)',
    justifyContent: 'center',
    padding: SIZES.lg,
  },
  card: {
    backgroundColor: COLORS.card,
    borderRadius: SIZES.radiusLg,
    overflow: 'hidden',
  },
  hero: {
    padding: SIZES.lg,
  },
  title: { ...FONTS.h2, color: '#fff' },
  subtitle: { ...FONTS.body, color: '#E6ECFF', marginTop: SIZES.xs },
  body: { padding: SIZES.lg },
  tipRow: { marginBottom: SIZES.md },
  tipTitle: { ...FONTS.h3, color: COLORS.text },
  tipText: { ...FONTS.body, color: COLORS.textLight, marginTop: 4 },
  closeBtn: {
    marginTop: SIZES.md,
    backgroundColor: COLORS.primary,
    paddingVertical: SIZES.sm + 2,
    borderRadius: 999,
    alignItems: 'center',
  },
  closeText: { ...FONTS.body, color: '#fff' },
});

export default WelcomeScreen;
