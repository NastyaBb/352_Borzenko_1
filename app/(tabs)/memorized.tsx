import React from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Pressable,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { theme } from '@/constants/theme';
import { useApp } from '@/contexts/AppContext';
import * as Haptics from 'expo-haptics';

export default function MemorizedScreen() {
  const insets = useSafeAreaInsets();
  const { getMemorizedCards, toggleMemorized, getTotalStats } = useApp();
  const memorizedGroups = getMemorizedCards();
  const stats = getTotalStats();

  const handleUnmemorize = (topicId: string, cardId: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    toggleMemorized(topicId, cardId);
  };

  return (
    <SafeAreaView edges={['top']} style={styles.screen}>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{
          paddingHorizontal: 16,
          paddingBottom: insets.bottom + 16,
        }}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Text style={styles.title}>Вивчені слова</Text>
          <View style={styles.counterBadge}>
            <MaterialIcons name="check-circle" size={16} color={theme.secondary} />
            <Text style={styles.counterText}>{stats.memorized}</Text>
          </View>
        </View>

        {/* Progress Summary */}
        {stats.total > 0 && (
          <Animated.View entering={FadeInDown.delay(100).duration(400)} style={styles.summaryCard}>
            <View style={styles.summaryContent}>
              <View style={styles.summaryCircle}>
                <Text style={styles.summaryPercent}>
                  {Math.round((stats.memorized / stats.total) * 100)}%
                </Text>
              </View>
              <View style={styles.summaryInfo}>
                <Text style={styles.summaryTitle}>Загальний прогрес</Text>
                <Text style={styles.summarySubtitle}>
                  {stats.memorized} з {stats.total} слів вивчено
                </Text>
                <View style={styles.summaryProgressBar}>
                  <View
                    style={[
                      styles.summaryProgressFill,
                      { width: `${(stats.memorized / stats.total) * 100}%` },
                    ]}
                  />
                </View>
              </View>
            </View>
          </Animated.View>
        )}

        {memorizedGroups.length === 0 ? (
          <View style={styles.emptyState}>
            <Image
              source={require('@/assets/images/empty-memorized.png')}
              style={styles.emptyImage}
              contentFit="contain"
            />
            <Text style={styles.emptyTitle}>Поки пусто</Text>
            <Text style={styles.emptyDescription}>
              Почніть вивчати карточки та позначайте слова які запам'ятали
            </Text>
          </View>
        ) : (
          memorizedGroups.map((group, groupIndex) => {
            const color =
              theme.topicColors[group.topic.colorIndex % theme.topicColors.length];
            return (
              <Animated.View
                key={group.topic.id}
                entering={FadeInDown.delay(200 + groupIndex * 80).duration(400)}
              >
                <View style={styles.groupHeader}>
                  <View style={[styles.groupDot, { backgroundColor: color }]} />
                  <Text style={styles.groupTitle}>{group.topic.name}</Text>
                  <Text style={styles.groupCount}>{group.cards.length} слів</Text>
                </View>
                {group.cards.map((card, cardIndex) => (
                  <View
                    key={card.id}
                    style={[
                      styles.wordRow,
                      cardIndex === group.cards.length - 1 && styles.wordRowLast,
                    ]}
                  >
                    <View style={styles.wordContent}>
                      <Text style={styles.wordForeign}>{card.foreign}</Text>
                      <Text style={styles.wordTranslation}>{card.translation}</Text>
                    </View>
                    <Pressable
                      style={styles.removeButton}
                      onPress={() => handleUnmemorize(group.topic.id, card.id)}
                      hitSlop={8}
                    >
                      <MaterialIcons name="replay" size={18} color={theme.textTertiary} />
                    </Pressable>
                  </View>
                ))}
              </Animated.View>
            );
          })
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: theme.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 12,
    paddingBottom: 16,
  },
  title: {
    ...theme.typography.title,
    color: theme.textPrimary,
  },
  counterBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: theme.secondary + '15',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: theme.borderRadius.full,
  },
  counterText: {
    fontSize: 16,
    fontWeight: '700',
    color: theme.secondary,
  },
  summaryCard: {
    backgroundColor: theme.surface,
    borderRadius: theme.borderRadius.lg,
    padding: 16,
    marginBottom: 24,
    ...theme.cardShadowLight,
  },
  summaryContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  summaryCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: theme.secondary + '15',
    justifyContent: 'center',
    alignItems: 'center',
  },
  summaryPercent: {
    fontSize: 22,
    fontWeight: '700',
    color: theme.secondary,
  },
  summaryInfo: {
    flex: 1,
  },
  summaryTitle: {
    ...theme.typography.cardTitle,
    color: theme.textPrimary,
  },
  summarySubtitle: {
    ...theme.typography.caption,
    color: theme.textSecondary,
    marginTop: 2,
    marginBottom: 8,
  },
  summaryProgressBar: {
    height: 6,
    backgroundColor: theme.borderLight,
    borderRadius: 3,
    overflow: 'hidden',
  },
  summaryProgressFill: {
    height: '100%',
    backgroundColor: theme.secondary,
    borderRadius: 3,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyImage: {
    width: 180,
    height: 180,
    marginBottom: 16,
  },
  emptyTitle: {
    ...theme.typography.subtitle,
    color: theme.textPrimary,
    marginBottom: 4,
  },
  emptyDescription: {
    ...theme.typography.body,
    color: theme.textSecondary,
    textAlign: 'center',
    paddingHorizontal: 20,
  },
  groupHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    marginTop: 8,
  },
  groupDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 8,
  },
  groupTitle: {
    ...theme.typography.bodyBold,
    color: theme.textPrimary,
    flex: 1,
  },
  groupCount: {
    ...theme.typography.caption,
    color: theme.textTertiary,
  },
  wordRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.surface,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: theme.divider,
    borderTopLeftRadius: 0,
    borderTopRightRadius: 0,
  },
  wordRowLast: {
    borderBottomWidth: 0,
    borderBottomLeftRadius: theme.borderRadius.md,
    borderBottomRightRadius: theme.borderRadius.md,
    marginBottom: 16,
  },
  wordContent: {
    flex: 1,
  },
  wordForeign: {
    ...theme.typography.bodyBold,
    color: theme.textPrimary,
  },
  wordTranslation: {
    ...theme.typography.caption,
    color: theme.textSecondary,
    marginTop: 2,
  },
  removeButton: {
    width: 36,
    height: 36,
    borderRadius: theme.borderRadius.sm,
    backgroundColor: theme.borderLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
