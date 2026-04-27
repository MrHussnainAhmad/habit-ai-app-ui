import React from 'react';
import { View, Text, TextInput, StyleSheet } from 'react-native';
import { COLORS, SIZES, FONTS } from '../utils/theme';

const Input = ({ label, error, ...props }) => {
  return (
    <View style={styles.container}>
      {label && <Text style={styles.label}>{label}</Text>}
      <TextInput
        style={[styles.input, error && styles.inputError]}
        placeholderTextColor={COLORS.textLight}
        {...props}
      />
      {error && <Text style={styles.error}>{error}</Text>}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { marginBottom: SIZES.md },
  label: { ...FONTS.small, color: COLORS.text, marginBottom: SIZES.xs },
  input: {
    backgroundColor: COLORS.inputBg,
    borderRadius: 14,
    paddingVertical: SIZES.sm + 6,
    paddingHorizontal: SIZES.md,
    ...FONTS.body,
    color: COLORS.text,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  inputError: { borderColor: COLORS.danger },
  error: { ...FONTS.caption, color: COLORS.danger, marginTop: SIZES.xs },
});

export default Input;
