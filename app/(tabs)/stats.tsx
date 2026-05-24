import React from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Dimensions,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeInDown } from 'react-native-reanimated';
import Svg, { Circle } from 'react-native-svg';
import { theme } from '@/constants/theme';
import { useApp } from '@/contexts/AppContext';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

function ProgressRing({
  progress,
  size = 140,
  strokeWidth = 8,
  color = theme.primary,
  trackColor = '#E5E7EB',
  children,
}: {
  progress: number;
  size?: number;
  strokeWidth?: number;
  color?: string;
  trackColor?: string;
  children?: React.ReactNode;
}) {
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const strokeDashoffset = circumference - progress * circumference;

  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size} style={{ position: 'absolute' }}>
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={trackColor}
          strokeWidth={strokeWidth}
          fill="none"
        />
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={color}
          strokeWidth={strokeWidth}
          strokeDasharray={`${circumference}`}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          fill="none"
          rotation="-90"
          origin={`${size / 2},${size / 2}`}
        />
      </Svg>
      {children}
    </View>
  );
}

export default function StatsScreen() {
  const insets = useSafeAreaInsets();
  const { topics, getTotalStats } = useApp();
  const stats = getTotalStats();
  const overallProgress = stats.total > 0 ? stats.memorized / stats.total : 0;

  const topicStats = topics.map((topic) => {
    const memorized = topic.cards.filter((c) => c.memorized).length;
    const total = topic.cards.length;
    const color = theme.topicColors[topic.colorIndex % theme.topicColors.length];
    return { ...topic, memorized, total, color, progress: total > 0 ? memorized / total : 0 };
  });

  const completedTopics = topicStats.filter((t) => t.progress === 1).length;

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
          <Text style={styles.title}>Статистика</Text>
        </View>

        {/* Hero Progress Ring */}
        <Animated.View entering={FadeInDown.delay(100).duration(500)} style={styles.heroCard}>
          <ProgressRing
            progress={overallProgress}
            size={160}
            strokeWidth={10}
            color={theme.primary}
            trackColor={theme.primaryLight + '30'}
          >
            <Text style={styles.heroPercent}>
              {Math.round(overallProgress * 100)}%
            </Text>
            <Text style={styles.heroLabel}>вивчено</Text>
          </ProgressRing>
        </Animated.View>

        {/* Stats Grid */}
        <Animated.View entering={FadeInDown.delay(200).duration(400)} style={styles.statsGrid}>
          <View style={[styles.statCard, { backgroundColor: theme.primary + '10' }]}>
            <Text style={[styles.statNumber, { color: theme.primary }]}>{stats.total}</Text>
            <Text style={styles.statLabel}>Всього слів</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: theme.secondary + '10' }]}>
            <Text style={[styles.statNumber, { color: theme.secondary }]}>{stats.memorized}</Text>
            <Text style={styles.statLabel}>Вивчено</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: theme.accent + '30' }]}>
            <Text style={[styles.statNumber, { color: theme.accentDark }]}>{stats.topics}</Text>
            <Text style={styles.statLabel}>Тем</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: theme.info + '15' }]}>
            <Text style={[styles.statNumber, { color: '#0984E3' }]}>{completedTopics}</Text>
            <Text style={styles.statLabel}>Завершено</Text>
          </View>
        </Animated.View>

        {/* Per-Topic Breakdown */}
        <Text style={styles.sectionTitle}>ПРОГРЕС ПО ТЕМАХ</Text>
        {topicStats.map((topic, index) => (
          <Animated.View
            key={topic.id}
            entering={FadeInDown.delay(300 + index * 60).duration(400)}
            style={styles.topicRow}
          >
            <View style={[styles.topicDot, { backgroundColor: topic.color }]} />
            <View style={styles.topicInfo}>
              <View style={styles.topicLabelRow}>
                <Text style={styles.topicName}>{topic.name}</Text>
                <Text style={styles.topicCount}>
                  {topic.memorized}/{topic.total}
                </Text>
              </View>
              <View style={styles.topicProgressBar}>
                <View
                  style={[
                    styles.topicProgressFill,
                    {
                      width: `${topic.progress * 100}%`,
                      backgroundColor: topic.progress === 1 ? theme.secondary : topic.color,
                    },
                  ]}
                />
              </View>
            </View>
            {topic.progress === 1 && (
              <View style={styles.completeBadge}>
                <Text style={styles.completeBadgeText}>✓</Text>
              </View>
            )}
          </Animated.View>
        ))}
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
    paddingTop: 12,
    paddingBottom: 16,
  },
  title: {
    ...theme.typography.title,
    color: theme.textPrimary,
  },
  heroCard: {
    backgroundColor: theme.surface,
    borderRadius: theme.borderRadius.xl,
    padding: 32,
    alignItems: 'center',
    marginBottom: 20,
    ...theme.cardShadow,
  },
  heroPercent: {
    ...theme.typography.heroValue,
    color: theme.primary,
    marginTop: -4,
  },
  heroLabel: {
    ...theme.typography.caption,
    color: theme.textSecondary,
    marginTop: -2,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 24,
  },
  statCard: {
    width: (SCREEN_WIDTH - 44) / 2,
    borderRadius: theme.borderRadius.md,
    padding: 16,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 32,
    fontWeight: '700',
  },
  statLabel: {
    ...theme.typography.caption,
    color: theme.textSecondary,
    marginTop: 4,
  },
  sectionTitle: {
    ...theme.typography.label,
    color: theme.textSecondary,
    marginBottom: 12,
  },
  topicRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.surface,
    borderRadius: theme.borderRadius.md,
    padding: 14,
    marginBottom: 8,
    ...theme.cardShadowLight,
  },
  topicDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 12,
  },
  topicInfo: {
    flex: 1,
  },
  topicLabelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  topicName: {
    ...theme.typography.bodyBold,
    color: theme.textPrimary,
  },
  topicCount: {
    ...theme.typography.caption,
    color: theme.textSecondary,
    fontWeight: '600',
  },
  topicProgressBar: {
    height: 6,
    backgroundColor: theme.borderLight,
    borderRadius: 3,
    overflow: 'hidden',
  },
  topicProgressFill: {
    height: '100%',
    borderRadius: 3,
  },
  completeBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: theme.secondary + '20',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 10,
  },
  completeBadgeText: {
    fontSize: 14,
    fontWeight: '700',
    color: theme.secondary,
  },
});
