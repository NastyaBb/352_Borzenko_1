import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  Pressable,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { theme } from '@/constants/theme';
import { useApp } from '@/contexts/AppContext';
import { useAlert } from '@/template';

export default function AddTopicScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { addTopic } = useApp();
  const { showAlert } = useAlert();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');

  const handleCreate = () => {
    if (!name.trim()) {
      showAlert({ title: 'Помилка', message: 'Введіть назву теми' });
      return;
    }
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    addTopic(name.trim(), description.trim());
    router.back();
  };

  const isValid = name.trim().length > 0;

  return (
    <View style={styles.screen}>
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <Pressable style={styles.closeButton} onPress={() => router.back()}>
          <MaterialIcons name="close" size={24} color={theme.textPrimary} />
        </Pressable>
        <Text style={styles.headerTitle}>Нова тема</Text>
        <Pressable
          style={[styles.saveButton, !isValid && styles.saveButtonDisabled]}
          onPress={handleCreate}
          disabled={!isValid}
        >
          <Text
            style={[styles.saveButtonText, !isValid && styles.saveButtonTextDisabled]}
          >
            Створити
          </Text>
        </Pressable>
      </View>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          contentContainerStyle={{
            padding: 16,
            paddingBottom: insets.bottom + 16,
          }}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>НАЗВА ТЕМИ</Text>
            <TextInput
              style={styles.input}
              value={name}
              onChangeText={setName}
              placeholder="Наприклад: Їжа та напої"
              placeholderTextColor={theme.textTertiary}
              autoFocus
              maxLength={50}
            />
            <Text style={styles.charCount}>{name.length}/50</Text>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>ОПИС (НЕОБОВ'ЯЗКОВО)</Text>
            <TextInput
              style={[styles.input, styles.inputMultiline]}
              value={description}
              onChangeText={setDescription}
              placeholder="Короткий опис теми..."
              placeholderTextColor={theme.textTertiary}
              multiline
              numberOfLines={3}
              textAlignVertical="top"
              maxLength={150}
            />
            <Text style={styles.charCount}>{description.length}/150</Text>
          </View>

          <View style={styles.tipCard}>
            <MaterialIcons name="lightbulb-outline" size={20} color={theme.accent} />
            <Text style={styles.tipText}>
              Після створення теми ви зможете додати слова через кнопку імпорту на
              карточці теми
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: theme.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: theme.divider,
    backgroundColor: theme.surface,
  },
  closeButton: {
    width: 44,
    height: 44,
    borderRadius: theme.borderRadius.full,
    backgroundColor: theme.borderLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    ...theme.typography.cardTitle,
    color: theme.textPrimary,
    flex: 1,
    textAlign: 'center',
  },
  saveButton: {
    backgroundColor: theme.primary,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: theme.borderRadius.full,
  },
  saveButtonDisabled: {
    backgroundColor: theme.border,
  },
  saveButtonText: {
    ...theme.typography.bodyBold,
    color: theme.textInverse,
    fontSize: 14,
  },
  saveButtonTextDisabled: {
    color: theme.textTertiary,
  },
  inputGroup: {
    marginBottom: 20,
  },
  inputLabel: {
    ...theme.typography.label,
    color: theme.textSecondary,
    marginBottom: 8,
  },
  input: {
    backgroundColor: theme.surface,
    borderRadius: theme.borderRadius.md,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    color: theme.textPrimary,
    borderWidth: 1,
    borderColor: theme.border,
  },
  inputMultiline: {
    height: 100,
    paddingTop: 14,
  },
  charCount: {
    ...theme.typography.caption,
    color: theme.textTertiary,
    textAlign: 'right',
    marginTop: 4,
  },
  tipCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    backgroundColor: theme.accent + '15',
    borderRadius: theme.borderRadius.md,
    padding: 14,
    marginTop: 8,
  },
  tipText: {
    ...theme.typography.caption,
    color: theme.textSecondary,
    flex: 1,
    lineHeight: 18,
  },
});
