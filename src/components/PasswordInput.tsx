import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SIZES, FONTS } from '../utils/theme';

const PasswordInput = ({ label, error, ...props }) => {
  const [visible, setVisible] = useState(false);

  return (
    <View style={styles.container}>
      {label && <Text style={styles.label}>{label}</Text>}
      <View style={[styles.inputWrap, error && styles.inputError]}>
        <TextInput
          style={styles.input}
          placeholderTextColor={COLORS.textLight}
          secureTextEntry={!visible}
          {...props}
        />
        <TouchableOpacity
          style={styles.eyeBtn}
          onPress={() => setVisible((v) => !v)}
        >
          <Ionicons
            name={visible ? 'eye-off' : 'eye'}
            size={18}
            color={COLORS.textLight}
          />
        </TouchableOpacity>
      </View>
      {error && <Text style={styles.error}>{error}</Text>}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { marginBottom: SIZES.md },
  label: { ...FONTS.small, color: COLORS.text, marginBottom: SIZES.xs },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.inputBg,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: SIZES.md,
  },
  input: {
    flex: 1,
    paddingVertical: SIZES.sm + 6,
    ...FONTS.body,
    color: COLORS.text,
  },
  eyeBtn: { paddingLeft: SIZES.sm, paddingVertical: SIZES.sm },
  inputError: { borderColor: COLORS.danger },
  error: { ...FONTS.caption, color: COLORS.danger, marginTop: SIZES.xs },
});

export default PasswordInput;
