import React from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Pressable,
  Dimensions,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { theme } from '@/constants/theme';
import { useApp } from '@/contexts/AppContext';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function TopicsScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { topics, getTotalStats } = useApp();
  const stats = getTotalStats();

  const handleTopicPress = (topicId: string) => {
    router.push({ pathname: '/practice', params: { topicId } });
  };

  const handleImport = (topicId: string) => {
    router.push({ pathname: '/import-words', params: { topicId } });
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
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>FlashLingo</Text>
            <Text style={styles.subtitle}>Вивчай слова легко</Text>
          </View>
          <Pressable
            style={styles.addButton}
            onPress={() => router.push('/add-topic')}
          >
            <MaterialIcons name="add" size={24} color={theme.textInverse} />
          </Pressable>
        </View>

        {/* Stats Bar */}
        <Animated.View entering={FadeInDown.delay(100).duration(400)} style={styles.statsBar}>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{stats.topics}</Text>
            <Text style={styles.statLabel}>Тем</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{stats.total}</Text>
            <Text style={styles.statLabel}>Карточок</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={[styles.statValue, { color: theme.secondary }]}>{stats.memorized}</Text>
            <Text style={styles.statLabel}>Вивчено</Text>
          </View>
        </Animated.View>

        {/* Topics List */}
        <Text style={styles.sectionTitle}>Ваші теми</Text>

        {topics.length === 0 ? (
          <View style={styles.emptyState}>
            <Image
              source={require('@/assets/images/empty-topics.png')}
              style={styles.emptyImage}
              contentFit="contain"
            />
            <Text style={styles.emptyTitle}>Поки що немає тем</Text>
            <Text style={styles.emptyDescription}>
              Додайте першу тему для вивчення слів
            </Text>
          </View>
        ) : (
          topics.map((topic, index) => {
            const memorizedCount = topic.cards.filter((c) => c.memorized).length;
            const totalCards = topic.cards.length;
            const progress = totalCards > 0 ? memorizedCount / totalCards : 0;
            const color = theme.topicColors[topic.colorIndex % theme.topicColors.length];
            const unmemorized = totalCards - memorizedCount;

            return (
              <Animated.View
                key={topic.id}
                entering={FadeInDown.delay(150 + index * 80).duration(400)}
              >
                <Pressable
                  style={({ pressed }) => [
                    styles.topicCard,
                    pressed && styles.topicCardPressed,
                  ]}
                  onPress={() => handleTopicPress(topic.id)}
                >
                  <View style={styles.topicHeader}>
                    <View style={[styles.topicIcon, { backgroundColor: color + '18' }]}>
                      <MaterialIcons name="style" size={24} color={color} />
                    </View>
                    <View style={styles.topicInfo}>
                      <Text style={styles.topicName}>{topic.name}</Text>
                      <Text style={styles.topicDescription}>{topic.description}</Text>
                    </View>
                    <Pressable
                      style={styles.importButton}
                      onPress={() => handleImport(topic.id)}
                      hitSlop={8}
                    >
                      <MaterialIcons name="file-upload" size={20} color={theme.textTertiary} />
                    </Pressable>
                  </View>

                  {/* Progress Bar */}
                  <View style={styles.progressSection}>
                    <View style={styles.progressBar}>
                      <View
                        style={[
                          styles.progressFill,
                          {
                            width: `${progress * 100}%`,
                            backgroundColor: progress === 1 ? theme.secondary : color,
                          },
                        ]}
                      />
                    </View>
                    <View style={styles.progressInfo}>
                      <Text style={styles.progressText}>
                        <Text style={{ color: theme.secondary, fontWeight: '700' }}>
                          {memorizedCount}
                        </Text>
                        {' / '}
                        {totalCards} вивчено
                      </Text>
                      {unmemorized > 0 ? (
                        <Text style={[styles.progressBadge, { backgroundColor: color + '18', color }]}>
                          {unmemorized} залишилось
                        </Text>
                      ) : (
                        <Text
                          style={[
                            styles.progressBadge,
                            { backgroundColor: theme.secondary + '18', color: theme.secondary },
                          ]}
                        >
                          Завершено!
                        </Text>
                      )}
                    </View>
                  </View>
                </Pressable>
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
  greeting: {
    ...theme.typography.title,
    color: theme.textPrimary,
  },
  subtitle: {
    ...theme.typography.caption,
    color: theme.textSecondary,
    marginTop: 2,
  },
  addButton: {
    width: 48,
    height: 48,
    borderRadius: theme.borderRadius.full,
    backgroundColor: theme.primary,
    justifyContent: 'center',
    alignItems: 'center',
    ...theme.cardShadow,
  },
  statsBar: {
    flexDirection: 'row',
    backgroundColor: theme.surface,
    borderRadius: theme.borderRadius.lg,
    padding: 16,
    marginBottom: 24,
    ...theme.cardShadowLight,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 28,
    fontWeight: '700',
    color: theme.primary,
  },
  statLabel: {
    ...theme.typography.caption,
    color: theme.textSecondary,
    marginTop: 2,
  },
  statDivider: {
    width: 1,
    backgroundColor: theme.border,
    marginVertical: 4,
  },
  sectionTitle: {
    ...theme.typography.label,
    color: theme.textSecondary,
    marginBottom: 12,
  },
  topicCard: {
    backgroundColor: theme.surface,
    borderRadius: theme.borderRadius.lg,
    padding: 16,
    marginBottom: 12,
    ...theme.cardShadowLight,
  },
  topicCardPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.98 }],
  },
  topicHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  topicIcon: {
    width: 48,
    height: 48,
    borderRadius: theme.borderRadius.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
  topicInfo: {
    flex: 1,
    marginLeft: 12,
  },
  topicName: {
    ...theme.typography.cardTitle,
    color: theme.textPrimary,
  },
  topicDescription: {
    ...theme.typography.caption,
    color: theme.textSecondary,
    marginTop: 2,
  },
  importButton: {
    width: 36,
    height: 36,
    borderRadius: theme.borderRadius.sm,
    backgroundColor: theme.borderLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  progressSection: {
    gap: 8,
  },
  progressBar: {
    height: 6,
    backgroundColor: theme.borderLight,
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 3,
  },
  progressInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  progressText: {
    ...theme.typography.caption,
    color: theme.textSecondary,
  },
  progressBadge: {
    fontSize: 11,
    fontWeight: '600',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: theme.borderRadius.full,
    overflow: 'hidden',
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
  },
});
