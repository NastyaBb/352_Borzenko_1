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
import { useLocalSearchParams, useRouter } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { theme } from '@/constants/theme';
import { useApp } from '@/contexts/AppContext';
import { useAlert } from '@/template';

export default function ImportWordsScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { topicId } = useLocalSearchParams<{ topicId: string }>();
  const { topics, addCardsToTopic } = useApp();
  const { showAlert } = useAlert();
  const [text, setText] = useState('');
  const [parsedCards, setParsedCards] = useState<{ foreign: string; translation: string }[]>([]);

  const topic = topics.find((t) => t.id === topicId);

  const parseText = (input: string) => {
    setText(input);
    const lines = input.split('\n').filter((line) => line.trim());
    const cards: { foreign: string; translation: string }[] = [];

    for (const line of lines) {
      let parts: string[] = [];
      if (line.includes(' - ')) {
        parts = line.split(' - ');
      } else if (line.includes(';')) {
        parts = line.split(';');
      } else if (line.includes(',')) {
        parts = line.split(',');
      } else if (line.includes('\t')) {
        parts = line.split('\t');
      }

      if (parts.length >= 2) {
        const foreign = parts[0].trim();
        const translation = parts.slice(1).join(', ').trim();
        if (foreign && translation) {
          cards.push({ foreign, translation });
        }
      }
    }
    setParsedCards(cards);
  };

  const handleImport = () => {
    if (!topicId || parsedCards.length === 0) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    addCardsToTopic(topicId, parsedCards);
    showAlert({
      title: 'Імпортовано',
      message: `${parsedCards.length} слів додано до теми "${topic?.name}"`,
    });
    router.back();
  };

  const sampleText = 'Beautiful - Красивий\nFreedom - Свобода\nKnowledge - Знання';

  const handlePasteSample = () => {
    parseText(sampleText);
  };

  return (
    <View style={styles.screen}>
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <Pressable style={styles.closeButton} onPress={() => router.back()}>
          <MaterialIcons name="close" size={24} color={theme.textPrimary} />
        </Pressable>
        <Text style={styles.headerTitle}>Імпорт слів</Text>
        <Pressable
          style={[styles.importBtn, parsedCards.length === 0 && styles.importBtnDisabled]}
          onPress={handleImport}
          disabled={parsedCards.length === 0}
        >
          <Text
            style={[
              styles.importBtnText,
              parsedCards.length === 0 && styles.importBtnTextDisabled,
            ]}
          >
            Додати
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
          {topic && (
            <View style={styles.topicBadge}>
              <MaterialIcons name="style" size={16} color={theme.primary} />
              <Text style={styles.topicBadgeText}>{topic.name}</Text>
            </View>
          )}

          <View style={styles.formatCard}>
            <Text style={styles.formatTitle}>Формат введення</Text>
            <Text style={styles.formatDescription}>
              Кожне слово на окремому рядку. Слово та переклад розділені через:{'\n'}
              <Text style={{ fontWeight: '600' }}>  " - "  або  ";"  або  ","  або  Tab</Text>
            </Text>
            <View style={styles.formatExample}>
              <Text style={styles.formatExampleText}>
                Hello - Привіт{'\n'}
                World - Світ{'\n'}
                Book - Книга
              </Text>
            </View>
            <Pressable style={styles.sampleButton} onPress={handlePasteSample}>
              <MaterialIcons name="content-paste" size={16} color={theme.primary} />
              <Text style={styles.sampleButtonText}>Вставити приклад</Text>
            </Pressable>
          </View>

          <Text style={styles.inputLabel}>ВВЕДІТЬ СЛОВА</Text>
          <TextInput
            style={styles.textArea}
            value={text}
            onChangeText={parseText}
            placeholder={'Beautiful - Красивий\nFreedom - Свобода\nKnowledge - Знання'}
            placeholderTextColor={theme.textTertiary}
            multiline
            numberOfLines={10}
            textAlignVertical="top"
            autoFocus
          />

          {/* Preview */}
          {parsedCards.length > 0 && (
            <View style={styles.previewSection}>
              <View style={styles.previewHeader}>
                <Text style={styles.previewTitle}>
                  Розпізнано: {parsedCards.length} слів
                </Text>
                <View style={styles.previewBadge}>
                  <MaterialIcons name="check-circle" size={14} color={theme.secondary} />
                </View>
              </View>
              {parsedCards.slice(0, 10).map((card, index) => (
                <View key={index} style={styles.previewRow}>
                  <Text style={styles.previewForeign}>{card.foreign}</Text>
                  <MaterialIcons name="arrow-forward" size={14} color={theme.textTertiary} />
                  <Text style={styles.previewTranslation}>{card.translation}</Text>
                </View>
              ))}
              {parsedCards.length > 10 && (
                <Text style={styles.previewMore}>
                  ... та ще {parsedCards.length - 10} слів
                </Text>
              )}
            </View>
          )}

          {text.length > 0 && parsedCards.length === 0 && (
            <View style={styles.errorCard}>
              <MaterialIcons name="warning" size={18} color={theme.error} />
              <Text style={styles.errorText}>
                Не вдалось розпізнати слова. Перевірте формат введення.
              </Text>
            </View>
          )}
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
  importBtn: {
    backgroundColor: theme.secondary,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: theme.borderRadius.full,
  },
  importBtnDisabled: {
    backgroundColor: theme.border,
  },
  importBtnText: {
    ...theme.typography.bodyBold,
    color: theme.textInverse,
    fontSize: 14,
  },
  importBtnTextDisabled: {
    color: theme.textTertiary,
  },
  topicBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
    backgroundColor: theme.primary + '12',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: theme.borderRadius.full,
    marginBottom: 16,
  },
  topicBadgeText: {
    ...theme.typography.bodyBold,
    color: theme.primary,
    fontSize: 13,
  },
  formatCard: {
    backgroundColor: theme.surface,
    borderRadius: theme.borderRadius.md,
    padding: 16,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: theme.border,
  },
  formatTitle: {
    ...theme.typography.cardTitle,
    color: theme.textPrimary,
    marginBottom: 6,
  },
  formatDescription: {
    ...theme.typography.caption,
    color: theme.textSecondary,
    lineHeight: 20,
    marginBottom: 10,
  },
  formatExample: {
    backgroundColor: theme.borderLight,
    borderRadius: theme.borderRadius.sm,
    padding: 12,
    marginBottom: 10,
  },
  formatExampleText: {
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    fontSize: 13,
    color: theme.textPrimary,
    lineHeight: 20,
  },
  sampleButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
  },
  sampleButtonText: {
    ...theme.typography.bodyBold,
    color: theme.primary,
    fontSize: 13,
  },
  inputLabel: {
    ...theme.typography.label,
    color: theme.textSecondary,
    marginBottom: 8,
  },
  textArea: {
    backgroundColor: theme.surface,
    borderRadius: theme.borderRadius.md,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 15,
    color: theme.textPrimary,
    borderWidth: 1,
    borderColor: theme.border,
    minHeight: 160,
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    lineHeight: 22,
  },
  previewSection: {
    marginTop: 20,
    backgroundColor: theme.surface,
    borderRadius: theme.borderRadius.md,
    padding: 16,
    borderWidth: 1,
    borderColor: theme.secondary + '40',
  },
  previewHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  previewTitle: {
    ...theme.typography.cardTitle,
    color: theme.secondary,
  },
  previewBadge: {},
  previewRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: theme.divider,
  },
  previewForeign: {
    ...theme.typography.bodyBold,
    color: theme.textPrimary,
    flex: 1,
  },
  previewTranslation: {
    ...theme.typography.body,
    color: theme.textSecondary,
    flex: 1,
    textAlign: 'right',
  },
  previewMore: {
    ...theme.typography.caption,
    color: theme.textTertiary,
    textAlign: 'center',
    marginTop: 8,
  },
  errorCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    backgroundColor: theme.error + '12',
    borderRadius: theme.borderRadius.md,
    padding: 14,
    marginTop: 16,
  },
  errorText: {
    ...theme.typography.caption,
    color: theme.error,
    flex: 1,
    lineHeight: 18,
  },
});
