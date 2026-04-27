import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
  TouchableOpacity,
} from 'react-native';
import { useAuth } from '../context/AuthContext';
import Input from '../components/Input';
import PasswordInput from '../components/PasswordInput';
import Button from '../components/Button';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, SIZES, FONTS, GRADIENTS, FONT_FAMILY } from '../utils/theme';

const SignupScreen = ({ navigation }) => {
  const { signup } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const insets = useSafeAreaInsets();

  const validate = () => {
    const e = {};
    if (!email.trim()) e.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(email)) e.email = 'Invalid email';
    if (!password) e.password = 'Password is required';
    else if (password.length < 6) e.password = 'Minimum 6 characters';
    if (password !== confirmPassword) e.confirmPassword = 'Passwords do not match';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSignup = async () => {
    if (!validate()) return;
    setLoading(true);
    try {
      await signup(email.trim().toLowerCase(), password);
    } catch (err) {
      Alert.alert('Signup Failed', err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <LinearGradient colors={GRADIENTS.subtle} style={styles.background}>
        <ScrollView
          contentContainerStyle={[styles.scroll, { paddingTop: SIZES.xxl + insets.top }]}
          keyboardShouldPersistTaps="handled"
        >
          <LinearGradient colors={GRADIENTS.primary} style={styles.hero}>
            <Text style={styles.brand}>Habit AI</Text>
            <Text style={styles.heading}>Create your account</Text>
            <Text style={styles.subheading}>
              Start building a simple plan and track your daily progress.
            </Text>
            <View style={styles.pillsRow}>
              <View style={styles.pill}>
                <Text style={styles.pillText}>Personalized plan</Text>
              </View>
              <View style={styles.pill}>
                <Text style={styles.pillText}>Habit tracking</Text>
              </View>
              <View style={styles.pill}>
                <Text style={styles.pillText}>AI support</Text>
              </View>
            </View>
          </LinearGradient>

          <View style={styles.formCard}>
            <Text style={styles.formTitle}>Sign up</Text>
            <Text style={styles.formSubtitle}>Create your account below.</Text>
            <Input
              label="Email"
              placeholder="you@example.com"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              error={errors.email}
            />
            <PasswordInput
              label="Password"
              placeholder="Min 6 characters"
              value={password}
              onChangeText={setPassword}
              error={errors.password}
            />
            <PasswordInput
              label="Confirm Password"
              placeholder="Repeat password"
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              error={errors.confirmPassword}
            />
            <Button title="Create Account" onPress={handleSignup} loading={loading} />
            <TouchableOpacity onPress={() => navigation.navigate('Login')}>
              <Text style={styles.linkInline}>Already have an account? Log In</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </LinearGradient>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  background: { flex: 1 },
  scroll: { flexGrow: 1, padding: SIZES.lg },
  hero: {
    padding: SIZES.lg,
    borderRadius: SIZES.radiusLg,
    marginBottom: SIZES.lg,
  },
  brand: { ...FONTS.caption, color: '#E6ECFF', letterSpacing: 1 },
  heading: { ...FONTS.h2, color: '#fff', marginTop: SIZES.xs },
  subheading: { ...FONTS.body, color: '#E6ECFF', marginTop: SIZES.xs },
  pillsRow: {
    flexDirection: 'row',
    gap: SIZES.sm,
    marginTop: SIZES.md,
    flexWrap: 'wrap',
  },
  pill: {
    backgroundColor: 'rgba(255,255,255,0.16)',
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 999,
  },
  pillText: { ...FONTS.caption, color: '#fff' },
  formCard: {
    backgroundColor: COLORS.card,
    borderRadius: SIZES.radiusLg,
    padding: SIZES.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 8 },
    elevation: 4,
  },
  formTitle: { ...FONTS.h3, color: COLORS.text },
  formSubtitle: { ...FONTS.caption, color: COLORS.textLight, marginTop: 4, marginBottom: SIZES.md },
  linkInline: {
    ...FONTS.caption,
    color: COLORS.primary,
    textAlign: 'center',
    marginTop: SIZES.xs,
    fontFamily: FONT_FAMILY.semibold,
  },
});

export default SignupScreen;
