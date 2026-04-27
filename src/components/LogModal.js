import React, { useState } from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Pressable,
} from 'react-native';
import Button from './Button';
import { COLORS, SIZES, FONTS } from '../utils/theme';

const LogModal = ({ visible, onClose, onSubmit, habitId, status }) => {
  const [note, setNote] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    setLoading(true);
    const success = await onSubmit(habitId, status, note);
    if (success) {
      setNote('');
      onClose();
    }
    setLoading(false);
  };

  return (
    <Modal visible={visible} transparent animationType="fade">
      <Pressable style={styles.overlay} onPress={onClose}>
        <Pressable style={styles.modal}>
          <Text style={styles.title}>
            {status === 'done' ? 'Mark as Done' : 'Skip Today'}
          </Text>
          <Text style={styles.label}>Add a note (optional)</Text>
          <TextInput
            style={styles.input}
            placeholder="How did it go?"
            placeholderTextColor={COLORS.textLight}
            value={note}
            onChangeText={setNote}
            multiline
            numberOfLines={3}
          />
          <Button title="Submit" onPress={handleSubmit} loading={loading} />
          <TouchableOpacity onPress={onClose}>
            <Text style={styles.cancel}>Cancel</Text>
          </TouchableOpacity>
        </Pressable>
      </Pressable>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: SIZES.lg,
  },
  modal: {
    width: '100%',
    backgroundColor: COLORS.card,
    borderRadius: SIZES.radiusLg,
    padding: SIZES.lg,
  },
  title: { ...FONTS.h2, color: COLORS.text, marginBottom: SIZES.md },
  label: { ...FONTS.small, color: COLORS.textLight, marginBottom: SIZES.xs },
  input: {
    backgroundColor: COLORS.inputBg,
    borderRadius: SIZES.radius,
    padding: SIZES.md,
    ...FONTS.body,
    color: COLORS.text,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SIZES.md,
    minHeight: 80,
    textAlignVertical: 'top',
  },
  cancel: {
    ...FONTS.small,
    color: COLORS.textLight,
    textAlign: 'center',
    marginTop: SIZES.xs,
  },
});

export default LogModal;
