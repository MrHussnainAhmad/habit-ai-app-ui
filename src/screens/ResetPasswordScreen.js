import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Input from '../components/Input';
import PasswordInput from '../components/PasswordInput';
import Button from '../components/Button';
import { requestPasswordResetAPI, resetPasswordAPI } from '../api/auth';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, SIZES, FONTS, GRADIENTS } from '../utils/theme';

const ResetPasswordScreen = ({ navigation }) => {
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [codeSent, setCodeSent] = useState(false);
  const insets = useSafeAreaInsets();

  const sendCode = async () => {
    if (!email.trim()) {
      return Alert.alert('Error', 'Email is required');
    }
    setLoading(true);
    try {
      await requestPasswordResetAPI(email.trim().toLowerCase());
      setCodeSent(true);
      Alert.alert('Check your email', 'A verification code has been sent.');
    } catch (err) {
      Alert.alert('Error', err.message);
    } finally {
      setLoading(false);
    }
  };

  const resetPassword = async () => {
    if (!code.trim()) return Alert.alert('Error', 'Verification code is required');
    if (!newPassword) return Alert.alert('Error', 'New password is required');
    if (newPassword.length < 6) {
      return Alert.alert('Error', 'Password must be at least 6 characters');
    }
    if (newPassword !== confirmPassword) {
      return Alert.alert('Error', 'Passwords do not match');
    }

    setLoading(true);
    try {
      await resetPasswordAPI(email.trim().toLowerCase(), code.trim(), newPassword);
      Alert.alert('Success', 'Password reset successfully', [
        { text: 'OK', onPress: () => navigation.navigate('Login') },
      ]);
    } catch (err) {
      Alert.alert('Error', err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.scroll}>
        <LinearGradient
          colors={GRADIENTS.primary}
          style={[styles.header, { paddingTop: SIZES.xxl + insets.top }]}
        >
          <Text style={styles.title}>Reset password</Text>
          <Text style={styles.subtitle}>
            Enter your email to receive a verification code
          </Text>
        </LinearGradient>

        <View style={styles.formCard}>
          <Input
            label="Email"
            placeholder="you@example.com"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
          />
          <Button
            title={loading ? 'Sending...' : 'Send Verification Code'}
            onPress={sendCode}
            loading={loading}
          />

          <Text style={styles.sectionTitle}>Verification</Text>
          <Input
            label="Verification Code"
            placeholder="6-digit code"
            value={code}
            onChangeText={setCode}
            keyboardType="number-pad"
          />
          <PasswordInput
            label="New Password"
            placeholder="New password"
            value={newPassword}
            onChangeText={setNewPassword}
          />
          <PasswordInput
            label="Confirm Password"
            placeholder="Repeat new password"
            value={confirmPassword}
            onChangeText={setConfirmPassword}
          />
          <Button
            title={loading ? 'Updating...' : 'Reset Password'}
            onPress={resetPassword}
            loading={loading}
            style={styles.resetBtn}
          />

          {codeSent ? (
            <Text style={styles.helperText}>
              Code sent. Check your inbox and spam folder.
            </Text>
          ) : null}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  scroll: { flexGrow: 1, padding: SIZES.lg },
  header: {
    padding: SIZES.lg,
    borderRadius: SIZES.radiusLg,
    marginBottom: SIZES.lg,
  },
  title: { ...FONTS.h1, color: '#fff' },
  subtitle: { ...FONTS.body, color: '#E6ECFF', marginTop: SIZES.xs },
  formCard: {
    backgroundColor: COLORS.card,
    borderRadius: SIZES.radiusLg,
    padding: SIZES.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  sectionTitle: {
    ...FONTS.small,
    color: COLORS.textLight,
    marginTop: SIZES.md,
    marginBottom: SIZES.sm,
  },
  resetBtn: { backgroundColor: COLORS.secondary },
  helperText: { ...FONTS.caption, color: COLORS.textLight, marginTop: SIZES.sm },
});

export default ResetPasswordScreen;
