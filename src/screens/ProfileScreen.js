import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Alert,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Linking from 'expo-linking';
import { Ionicons } from '@expo/vector-icons';
import Constants from 'expo-constants';
import Input from '../components/Input';
import PasswordInput from '../components/PasswordInput';
import Button from '../components/Button';
import { useAuth } from '../context/AuthContext';
import {
  getProfileAPI,
  updateNameAPI,
  updateCoachPersonaAPI,
  deleteAccountAPI,
} from '../api/users';
import { changePasswordAPI, requestPasswordResetAPI, resetPasswordAPI } from '../api/auth';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, SIZES, FONTS, GRADIENTS, FONT_FAMILY } from '../utils/theme';

const ProfileScreen = ({ navigation }) => {
  const { user, logout, updateUser } = useAuth();
  const appVersion = Constants.expoConfig?.version || '1.0.0';
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [saving, setSaving] = useState(false);
  const [coachPersona, setCoachPersona] = useState(user?.coachPersona || 'calm');
  const [savingPersona, setSavingPersona] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [changing, setChanging] = useState(false);

  const [resetCode, setResetCode] = useState('');
  const [resetNewPassword, setResetNewPassword] = useState('');
  const [resetConfirmPassword, setResetConfirmPassword] = useState('');
  const [sendingCode, setSendingCode] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [showChangePassword, setShowChangePassword] = useState(false);
  const [showResetPassword, setShowResetPassword] = useState(false);
  const insets = useSafeAreaInsets();

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const res = await getProfileAPI();
        setName(res.data.user.name || '');
        setEmail(res.data.user.email || '');
        setCoachPersona(res.data.user.coachPersona || 'calm');
      } catch (err) {
        console.error('Profile load error:', err.message);
      }
    };
    loadProfile();
  }, []);

  const saveName = async () => {
    if (!name.trim()) {
      return Alert.alert('Error', 'Name is required');
    }
    setSaving(true);
    try {
      const res = await updateNameAPI(name.trim());
      updateUser({ name: res.data.user.name, email: res.data.user.email });
      Alert.alert('Saved', 'Profile updated');
    } catch (err) {
      Alert.alert('Error', err.message);
    } finally {
      setSaving(false);
    }
  };

  const savePersona = async (value) => {
    setCoachPersona(value);
    setSavingPersona(true);
    try {
      const res = await updateCoachPersonaAPI(value);
      updateUser({
        coachPersona: res.data.user.coachPersona,
        name: res.data.user.name,
        email: res.data.user.email,
      });
    } catch (err) {
      Alert.alert('Error', err.message);
    } finally {
      setSavingPersona(false);
    }
  };
  const changePassword = async () => {
    if (!currentPassword || !newPassword) {
      return Alert.alert('Error', 'Current and new password are required');
    }
    if (newPassword.length < 6) {
      return Alert.alert('Error', 'Password must be at least 6 characters');
    }
    if (newPassword !== confirmPassword) {
      return Alert.alert('Error', 'Passwords do not match');
    }
    setChanging(true);
    try {
      await changePasswordAPI(currentPassword, newPassword);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      Alert.alert('Success', 'Password updated');
    } catch (err) {
      Alert.alert('Error', err.message);
    } finally {
      setChanging(false);
    }
  };

  const sendResetCode = async () => {
    if (!email) return;
    setSendingCode(true);
    try {
      await requestPasswordResetAPI(email);
      Alert.alert('Check your email', 'A verification code has been sent.');
    } catch (err) {
      Alert.alert('Error', err.message);
    } finally {
      setSendingCode(false);
    }
  };

  const resetPassword = async () => {
    if (!resetCode.trim()) {
      return Alert.alert('Error', 'Verification code is required');
    }
    if (!resetNewPassword) {
      return Alert.alert('Error', 'New password is required');
    }
    if (resetNewPassword.length < 6) {
      return Alert.alert('Error', 'Password must be at least 6 characters');
    }
    if (resetNewPassword !== resetConfirmPassword) {
      return Alert.alert('Error', 'Passwords do not match');
    }
    setResetting(true);
    try {
      await resetPasswordAPI(email, resetCode.trim(), resetNewPassword);
      setResetCode('');
      setResetNewPassword('');
      setResetConfirmPassword('');
      Alert.alert('Success', 'Password reset successfully');
    } catch (err) {
      Alert.alert('Error', err.message);
    } finally {
      setResetting(false);
    }
  };

  const handleDeleteAccount = () => {
    Alert.alert(
      'Delete Account',
      'This will permanently delete your account and all data. This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteAccountAPI();
              await logout();
            } catch (err) {
              Alert.alert('Error', err.message);
            }
          },
        },
      ]
    );
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.content}>
        <LinearGradient
          colors={GRADIENTS.primary}
          style={[styles.header, { paddingTop: SIZES.xxl + insets.top }]}
        >
          <Text style={styles.title}>Profile</Text>
          <Text style={styles.subtitle}>Manage your account</Text>
        </LinearGradient>

        <View style={styles.body}>
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Personal Info</Text>
          <Input
            label="Name"
            placeholder="Your name"
            value={name}
            onChangeText={setName}
          />
          <Input
            label="Email"
            placeholder="Email"
            value={email}
            editable={false}
          />
          <Button
            title={saving ? 'Saving...' : 'Save Changes'}
            onPress={saveName}
            loading={saving}
          />
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Personal Coach</Text>
          <Text style={styles.helper}>
            Choose the tone you want from your coach.
          </Text>
          <View style={styles.personaRow}>
            {['calm', 'direct', 'motivator'].map((p) => (
              <TouchableOpacity
                key={p}
                style={[
                  styles.personaChip,
                  coachPersona === p && styles.personaChipActive,
                ]}
                onPress={() => savePersona(p)}
                disabled={savingPersona}
              >
                <Text
                  style={[
                    styles.personaText,
                    coachPersona === p && styles.personaTextActive,
                  ]}
                >
                  {p}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
          {savingPersona ? (
            <Text style={styles.helper}>Saving coach preference...</Text>
          ) : null}
        </View>

          <View style={styles.card}>
            <TouchableOpacity
              style={styles.sectionHeaderRow}
              onPress={() => setShowChangePassword((prev) => !prev)}
            >
              <Text style={styles.sectionTitle}>Change Password</Text>
              <Ionicons
                name={showChangePassword ? 'chevron-up' : 'chevron-down'}
                size={20}
                color={COLORS.primary}
              />
            </TouchableOpacity>
            {showChangePassword ? (
              <View style={styles.sectionBody}>
                <PasswordInput
                  label="Current Password"
                  placeholder="Current password"
                  value={currentPassword}
                  onChangeText={setCurrentPassword}
                />
                <PasswordInput
                  label="New Password"
                  placeholder="New password"
                  value={newPassword}
                  onChangeText={setNewPassword}
                />
                <PasswordInput
                  label="Confirm New Password"
                  placeholder="Repeat new password"
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                />
                <Button
                  title={changing ? 'Updating...' : 'Update Password'}
                  onPress={changePassword}
                  loading={changing}
                />
              </View>
            ) : null}
          </View>

          <View style={styles.card}>
            <TouchableOpacity
              style={styles.sectionHeaderRow}
              onPress={() => setShowResetPassword((prev) => !prev)}
            >
              <Text style={styles.sectionTitle}>Reset Password</Text>
              <Ionicons
                name={showResetPassword ? 'chevron-up' : 'chevron-down'}
                size={20}
                color={COLORS.primary}
              />
            </TouchableOpacity>
            {showResetPassword ? (
              <View style={styles.sectionBody}>
                <Text style={styles.helper}>
                  Get a verification code and reset your password.
                </Text>
                <View style={styles.inlineRow}>
                  <Text style={styles.inlineText}>Need a verification code?</Text>
                  <Text
                    style={styles.inlineLink}
                    onPress={sendResetCode}
                  >
                    {sendingCode ? 'Sending...' : 'Send code'}
                  </Text>
                </View>
                <Input
                  label="Verification Code"
                  placeholder="6-digit code"
                  value={resetCode}
                  onChangeText={setResetCode}
                  keyboardType="number-pad"
                />
                <PasswordInput
                  label="New Password"
                  placeholder="New password"
                  value={resetNewPassword}
                  onChangeText={setResetNewPassword}
                />
                <PasswordInput
                  label="Confirm New Password"
                  placeholder="Repeat new password"
                  value={resetConfirmPassword}
                  onChangeText={setResetConfirmPassword}
                />
                <Button
                  title={resetting ? 'Resetting...' : 'Reset Password'}
                  onPress={resetPassword}
                  loading={resetting}
                  style={styles.secondaryBtn}
                />
              </View>
            ) : null}
          </View>

          <View style={styles.card}>
            <Button
              title="Sign Out"
              onPress={() => logout()}
              style={styles.signOutBtn}
            />
            <Button
              title="Delete Account"
              onPress={handleDeleteAccount}
              style={styles.deleteAccountBtn}
            />
          </View>

          <View style={styles.linkRow}>
            <TouchableOpacity
              onPress={async () => {
                const url = 'https://appsbyhussnain.vercel.app/privacy/ai-habit-tracker';
                const canOpen = await Linking.canOpenURL(url);
                if (!canOpen) {
                  Alert.alert('Error', 'Cannot open privacy policy right now.');
                  return;
                }
                Linking.openURL(url);
              }}
            >
              <Text style={styles.linkText}>Privacy Policy</Text>
            </TouchableOpacity>
            <Text style={styles.versionText}>v{appVersion}</Text>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { paddingBottom: SIZES.xl },
  header: {
    paddingTop: SIZES.xxl,
    paddingHorizontal: SIZES.lg,
    paddingBottom: SIZES.lg,
    borderBottomLeftRadius: SIZES.radiusLg,
    borderBottomRightRadius: SIZES.radiusLg,
    marginBottom: SIZES.lg,
  },
  body: { paddingHorizontal: SIZES.lg },
  title: { ...FONTS.h1, color: '#fff' },
  subtitle: { ...FONTS.body, color: '#E6ECFF', marginTop: SIZES.xs },
  card: {
    backgroundColor: COLORS.card,
    borderRadius: SIZES.radiusLg,
    padding: SIZES.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SIZES.md,
  },
  sectionTitle: { ...FONTS.h3, color: COLORS.text, marginBottom: SIZES.sm },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionToggle: {
    ...FONTS.caption,
    color: COLORS.primary,
    fontFamily: FONT_FAMILY.semibold,
  },
  sectionBody: { marginTop: SIZES.sm },
  helper: { ...FONTS.caption, color: COLORS.textLight, marginBottom: SIZES.sm },
  secondaryBtn: { backgroundColor: COLORS.secondary },
  signOutBtn: { backgroundColor: COLORS.danger },
  deleteAccountBtn: {
    marginTop: SIZES.sm,
    backgroundColor: '#7F1D1D',
  },
  linkRow: {
    alignItems: 'center',
    marginBottom: SIZES.lg,
  },
  linkText: {
    ...FONTS.caption,
    color: COLORS.primary,
    fontFamily: FONT_FAMILY.semibold,
  },
  versionText: {
    ...FONTS.caption,
    color: COLORS.textLight,
    marginTop: 6,
  },
  personaRow: { flexDirection: 'row', gap: SIZES.sm, marginTop: SIZES.sm },
  personaChip: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.card,
  },
  personaChipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  personaText: { ...FONTS.caption, color: COLORS.textLight, textTransform: 'capitalize' },
  personaTextActive: { color: '#fff' },
  inlineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SIZES.md,
  },
  inlineText: { ...FONTS.caption, color: COLORS.textLight },
  inlineLink: { ...FONTS.caption, color: COLORS.primary, fontFamily: FONT_FAMILY.semibold },
});

export default ProfileScreen;
