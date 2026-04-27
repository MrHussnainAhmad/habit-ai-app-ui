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

const LoginScreen = ({ navigation }) => {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const insets = useSafeAreaInsets();

  const validate = () => {
    const e = {};
    if (!email.trim()) e.email = 'Email is required';
    if (!password) e.password = 'Password is required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleLogin = async () => {
    if (!validate()) return;
    setLoading(true);
    try {
      await login(email.trim().toLowerCase(), password);
    } catch (err) {
      Alert.alert('Login Failed', err.message);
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
            <Text style={styles.heading}>Welcome back</Text>
            <Text style={styles.subheading}>
              Log in to plan a focused day and keep your streak moving.
            </Text>
            <View style={styles.pillsRow}>
              <View style={styles.pill}>
                <Text style={styles.pillText}>AI guidance</Text>
              </View>
              <View style={styles.pill}>
                <Text style={styles.pillText}>Daily plan</Text>
              </View>
              <View style={styles.pill}>
                <Text style={styles.pillText}>Progress</Text>
              </View>
            </View>
          </LinearGradient>

          <View style={styles.formCard}>
            <Text style={styles.formTitle}>Sign in</Text>
            <Text style={styles.formSubtitle}>Use your email and password.</Text>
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
              placeholder="Enter password"
              value={password}
              onChangeText={setPassword}
              error={errors.password}
            />
            <View style={styles.row}>
              <Text style={styles.helperText}>Forgot your password?</Text>
              <TouchableOpacity onPress={() => navigation.navigate('ResetPassword')}>
                <Text style={styles.link}>Reset</Text>
              </TouchableOpacity>
            </View>
            <Button title="Log In" onPress={handleLogin} loading={loading} />
            <TouchableOpacity
              onPress={() => navigation.navigate('Signup')}
              style={styles.inlineLinkWrap}
            >
              <Text style={styles.inlineLinkText}>
                Don't have an account? <Text style={styles.inlineLinkAccent}>Sign Up</Text>
              </Text>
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
  heading: { ...FONTS.h1, color: '#fff', marginTop: SIZES.xs },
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
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SIZES.md,
  },
  helperText: { ...FONTS.caption, color: COLORS.textLight },
  link: { ...FONTS.caption, color: COLORS.primary, fontFamily: FONT_FAMILY.semibold },
  inlineLinkWrap: { marginTop: SIZES.sm },
  inlineLinkText: { ...FONTS.caption, color: COLORS.textLight, textAlign: 'center' },
  inlineLinkAccent: { color: COLORS.primary, fontFamily: FONT_FAMILY.semibold },
});

export default LoginScreen;
