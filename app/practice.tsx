import React, { useState, useCallback, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Dimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import Animated, { FadeIn, FadeInDown, FadeOut, SlideInRight, SlideOutLeft } from 'react-native-reanimated';
import { Image } from 'expo-image';
import * as Haptics from 'expo-haptics';
import { theme } from '@/constants/theme';
import { useApp } from '@/contexts/AppContext';
import FlashCard from '@/components/FlashCard';
import { WordCard } from '@/services/mockData';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function PracticeScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { topicId } = useLocalSearchParams<{ topicId: string }>();
  const { topics, toggleMemorized, getUnmemorizedCards, resetTopicProgress } = useApp();

  const topic = topics.find((t) => t.id === topicId);
  const topicColor = topic
    ? theme.topicColors[topic.colorIndex % theme.topicColors.length]
    : theme.primary;

  const [currentIndex, setCurrentIndex] = useState(0);
  const [cards, setCards] = useState<WordCard[]>([]);
  const [showComplete, setShowComplete] = useState(false);

  useEffect(() => {
    if (topicId) {
      const unmemorized = getUnmemorizedCards(topicId);
      setCards(unmemorized);
      setCurrentIndex(0);
      setShowComplete(unmemorized.length === 0);
    }
  }, [topicId]);

  const refreshCards = useCallback(() => {
    if (!topicId) return;
    const unmemorized = getUnmemorizedCards(topicId);
    setCards(unmemorized);
    if (unmemorized.length === 0) {
      setShowComplete(true);
    }
  }, [topicId, getUnmemorizedCards]);

  const handleNext = useCallback(() => {
    if (currentIndex < cards.length - 1) {
      setCurrentIndex((prev) => prev + 1);
    } else {
      setCurrentIndex(0);
    }
  }, [currentIndex, cards.length]);

  const handlePrev = useCallback(() => {
    if (currentIndex > 0) {
      setCurrentIndex((prev) => prev - 1);
    } else {
      setCurrentIndex(Math.max(0, cards.length - 1));
    }
  }, [currentIndex, cards.length]);

  const handleMemorize = useCallback(() => {
    if (!topicId || cards.length === 0) return;
    const card = cards[currentIndex];
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    toggleMemorized(topicId, card.id);

    const remaining = cards.filter((c) => c.id !== card.id);
    setCards(remaining);
    if (remaining.length === 0) {
      setShowComplete(true);
    } else if (currentIndex >= remaining.length) {
      setCurrentIndex(remaining.length - 1);
    }
  }, [topicId, cards, currentIndex, toggleMemorized]);

  const handleResetTopic = useCallback(() => {
    if (!topicId) return;
    resetTopicProgress(topicId);
    const allCards = topic?.cards.map((c) => ({ ...c, memorized: false })) || [];
    setCards(allCards);
    setCurrentIndex(0);
    setShowComplete(false);
  }, [topicId, topic, resetTopicProgress]);

  if (!topic) {
    return (
      <View style={[styles.screen, { paddingTop: insets.top }]}>
        <Text style={styles.errorText}>Тему не знайдено</Text>
      </View>
    );
  }

  const totalCards = topic.cards.length;
  const memorizedCount = topic.cards.filter((c) => c.memorized).length;
  const currentCard = cards[currentIndex];

  return (
    <View style={styles.screen}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <Pressable style={styles.backButton} onPress={() => router.back()}>
          <MaterialIcons name="close" size={24} color={theme.textPrimary} />
        </Pressable>
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle} numberOfLines={1}>
            {topic.name}
          </Text>
          <Text style={styles.headerSubtitle}>
            {memorizedCount} / {totalCards} вивчено
          </Text>
        </View>
        <View style={{ width: 44 }} />
      </View>

      {/* Progress dots */}
      <View style={styles.progressDots}>
        {Array.from({ length: Math.min(totalCards, 20) }).map((_, i) => {
          const card = topic.cards[i];
          const isMemorized = card?.memorized;
          const isCurrent = cards[currentIndex]?.id === card?.id;
          return (
            <View
              key={i}
              style={[
                styles.dot,
                isMemorized && { backgroundColor: theme.secondary },
                isCurrent && { backgroundColor: topicColor, transform: [{ scale: 1.3 }] },
                !isMemorized && !isCurrent && { backgroundColor: theme.border },
              ]}
            />
          );
        })}
      </View>

      {/* Card Area */}
      <View style={styles.cardArea}>
        {showComplete ? (
          <Animated.View entering={FadeIn.duration(500)} style={styles.completeContainer}>
            <Image
              source={require('@/assets/images/practice-hero.png')}
              style={styles.completeImage}
              contentFit="contain"
            />
            <Text style={styles.completeTitle}>Чудова робота!</Text>
            <Text style={styles.completeSubtitle}>
              Ви вивчили всі слова в цій темі
            </Text>
            <Pressable
              style={[styles.resetButton, { borderColor: topicColor }]}
              onPress={handleResetTopic}
            >
              <MaterialIcons name="replay" size={20} color={topicColor} />
              <Text style={[styles.resetButtonText, { color: topicColor }]}>
                Почати заново
              </Text>
            </Pressable>
          </Animated.View>
        ) : currentCard ? (
          <FlashCard
            key={currentCard.id}
            foreign={currentCard.foreign}
            translation={currentCard.translation}
            onSwipeLeft={handleNext}
            onSwipeRight={handlePrev}
            cardIndex={currentIndex}
            totalCards={cards.length}
            topicColor={topicColor}
          />
        ) : null}
      </View>

      {/* Controls */}
      {!showComplete && cards.length > 0 && (
        <Animated.View
          entering={FadeInDown.delay(300).duration(400)}
          style={[styles.controls, { paddingBottom: insets.bottom + 16 }]}
        >
          <Pressable
            style={[styles.controlButton, styles.navButton]}
            onPress={handlePrev}
          >
            <MaterialIcons name="chevron-left" size={28} color={theme.textSecondary} />
          </Pressable>

          <Pressable
            style={[styles.controlButton, styles.memorizeButton, { backgroundColor: theme.secondary }]}
            onPress={handleMemorize}
          >
            <MaterialIcons name="check" size={28} color={theme.textInverse} />
            <Text style={styles.memorizeText}>Запам'ятав</Text>
          </Pressable>

          <Pressable
            style={[styles.controlButton, styles.navButton]}
            onPress={handleNext}
          >
            <MaterialIcons name="chevron-right" size={28} color={theme.textSecondary} />
          </Pressable>
        </Animated.View>
      )}

      {/* Swipe Hints */}
      {!showComplete && cards.length > 1 && (
        <View style={[styles.swipeHint, { bottom: insets.bottom + 90 }]}>
          <MaterialIcons name="swipe" size={16} color={theme.textTertiary} />
          <Text style={styles.swipeHintText}>Свайп для навігації</Text>
        </View>
      )}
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
    paddingBottom: 12,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: theme.borderRadius.full,
    backgroundColor: theme.borderLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerCenter: {
    flex: 1,
    alignItems: 'center',
  },
  headerTitle: {
    ...theme.typography.cardTitle,
    color: theme.textPrimary,
  },
  headerSubtitle: {
    ...theme.typography.caption,
    color: theme.textSecondary,
    marginTop: 2,
  },
  progressDots: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 4,
    paddingHorizontal: 32,
    flexWrap: 'wrap',
    marginBottom: 8,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  cardArea: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
    paddingHorizontal: 24,
    paddingTop: 16,
  },
  controlButton: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  navButton: {
    width: 56,
    height: 56,
    borderRadius: theme.borderRadius.full,
    backgroundColor: theme.surface,
    ...theme.cardShadowLight,
  },
  memorizeButton: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 28,
    height: 56,
    borderRadius: theme.borderRadius.full,
    ...theme.cardShadow,
  },
  memorizeText: {
    ...theme.typography.buttonText,
    color: theme.textInverse,
  },
  swipeHint: {
    position: 'absolute',
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  swipeHintText: {
    ...theme.typography.caption,
    color: theme.textTertiary,
    fontSize: 11,
  },
  completeContainer: {
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  completeImage: {
    width: 200,
    height: 120,
    marginBottom: 24,
    borderRadius: theme.borderRadius.lg,
  },
  completeTitle: {
    ...theme.typography.title,
    color: theme.secondary,
    marginBottom: 8,
  },
  completeSubtitle: {
    ...theme.typography.body,
    color: theme.textSecondary,
    textAlign: 'center',
    marginBottom: 24,
  },
  resetButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: theme.borderRadius.full,
    borderWidth: 2,
  },
  resetButtonText: {
    ...theme.typography.buttonText,
  },
  errorText: {
    ...theme.typography.body,
    color: theme.error,
    textAlign: 'center',
    marginTop: 100,
  },
});
