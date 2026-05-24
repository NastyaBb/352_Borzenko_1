import React, { useCallback } from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  interpolate,
  Easing,
  runOnJS,
  withSpring,
} from 'react-native-reanimated';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { theme } from '@/constants/theme';
import { config } from '@/constants/config';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CARD_WIDTH = SCREEN_WIDTH - 64;
const CARD_HEIGHT = 380;
const SWIPE_THRESHOLD = config.swipeThreshold;

interface FlashCardProps {
  foreign: string;
  translation: string;
  onSwipeLeft?: () => void;
  onSwipeRight?: () => void;
  cardIndex: number;
  totalCards: number;
  topicColor: string;
}

export default function FlashCard({
  foreign,
  translation,
  onSwipeLeft,
  onSwipeRight,
  cardIndex,
  totalCards,
  topicColor,
}: FlashCardProps) {
  const flipProgress = useSharedValue(0);
  const translateX = useSharedValue(0);
  const rotateZ = useSharedValue(0);
  const scale = useSharedValue(1);
  const isFlipped = useSharedValue(false);

  const resetFlip = useCallback(() => {
    flipProgress.value = 0;
    isFlipped.value = false;
  }, []);

  const handleSwipeLeft = useCallback(() => {
    resetFlip();
    onSwipeLeft?.();
  }, [onSwipeLeft, resetFlip]);

  const handleSwipeRight = useCallback(() => {
    resetFlip();
    onSwipeRight?.();
  }, [onSwipeRight, resetFlip]);

  const tapGesture = Gesture.Tap().onEnd(() => {
    const target = isFlipped.value ? 0 : 1;
    isFlipped.value = !isFlipped.value;
    flipProgress.value = withTiming(target, {
      duration: config.flipDuration,
      easing: Easing.bezier(0.4, 0.0, 0.2, 1),
    });
  });

  const panGesture = Gesture.Pan()
    .onStart(() => {
      scale.value = withSpring(0.95);
    })
    .onUpdate((event) => {
      translateX.value = event.translationX;
      rotateZ.value = interpolate(event.translationX, [-SCREEN_WIDTH, 0, SCREEN_WIDTH], [-15, 0, 15]);
    })
    .onEnd((event) => {
      scale.value = withSpring(1);
      if (event.translationX < -SWIPE_THRESHOLD && onSwipeLeft) {
        translateX.value = withTiming(-SCREEN_WIDTH * 1.5, { duration: 300 }, () => {
          runOnJS(handleSwipeLeft)();
          translateX.value = 0;
          rotateZ.value = 0;
        });
      } else if (event.translationX > SWIPE_THRESHOLD && onSwipeRight) {
        translateX.value = withTiming(SCREEN_WIDTH * 1.5, { duration: 300 }, () => {
          runOnJS(handleSwipeRight)();
          translateX.value = 0;
          rotateZ.value = 0;
        });
      } else {
        translateX.value = withSpring(0);
        rotateZ.value = withSpring(0);
      }
    });

  const composedGesture = Gesture.Race(panGesture, tapGesture);

  const frontStyle = useAnimatedStyle(() => {
    const rotateY = interpolate(flipProgress.value, [0, 1], [0, 180]);
    return {
      transform: [
        { translateX: translateX.value },
        { rotateZ: `${rotateZ.value}deg` },
        { scale: scale.value },
        { perspective: 1200 },
        { rotateY: `${rotateY}deg` },
      ],
      backfaceVisibility: 'hidden' as const,
      opacity: flipProgress.value > 0.5 ? 0 : 1,
    };
  });

  const backStyle = useAnimatedStyle(() => {
    const rotateY = interpolate(flipProgress.value, [0, 1], [180, 360]);
    return {
      transform: [
        { translateX: translateX.value },
        { rotateZ: `${rotateZ.value}deg` },
        { scale: scale.value },
        { perspective: 1200 },
        { rotateY: `${rotateY}deg` },
      ],
      backfaceVisibility: 'hidden' as const,
      opacity: flipProgress.value > 0.5 ? 1 : 0,
    };
  });

  return (
    <GestureDetector gesture={composedGesture}>
      <View style={styles.container}>
        <Animated.View style={[styles.card, styles.cardFront, { borderColor: topicColor }, frontStyle]}>
          <View style={[styles.topBadge, { backgroundColor: topicColor }]}>
            <Text style={styles.badgeText}>ІНОЗЕМНА</Text>
          </View>
          <View style={styles.cardContent}>
            <Text style={[styles.foreignText, { color: topicColor }]}>{foreign}</Text>
          </View>
          <Text style={styles.hintText}>Натисніть щоб перевернути</Text>
          <View style={styles.counter}>
            <Text style={styles.counterText}>
              {cardIndex + 1} / {totalCards}
            </Text>
          </View>
        </Animated.View>

        <Animated.View
          style={[styles.card, styles.cardBack, { borderColor: theme.secondary, backgroundColor: '#F0FFF4' }, backStyle]}
        >
          <View style={[styles.topBadge, { backgroundColor: theme.secondary }]}>
            <Text style={styles.badgeText}>ПЕРЕКЛАД</Text>
          </View>
          <View style={styles.cardContent}>
            <Text style={[styles.translationText, { color: theme.secondaryDark }]}>{translation}</Text>
          </View>
          <Text style={styles.hintText}>Натисніть щоб перевернути</Text>
          <View style={styles.counter}>
            <Text style={styles.counterText}>
              {cardIndex + 1} / {totalCards}
            </Text>
          </View>
        </Animated.View>
      </View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  container: {
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
    alignSelf: 'center',
  },
  card: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    borderRadius: theme.borderRadius.xxl,
    backgroundColor: theme.surface,
    borderWidth: 2,
    padding: theme.spacing.xxl,
    justifyContent: 'center',
    alignItems: 'center',
    ...theme.cardShadow,
  },
  cardFront: {},
  cardBack: {},
  topBadge: {
    position: 'absolute',
    top: 20,
    left: 20,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: theme.borderRadius.sm,
  },
  badgeText: {
    ...theme.typography.label,
    color: theme.textInverse,
    fontSize: 10,
  },
  cardContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  foreignText: {
    ...theme.typography.flashcardFront,
    textAlign: 'center',
    lineHeight: 48,
  },
  translationText: {
    ...theme.typography.flashcardBack,
    textAlign: 'center',
    lineHeight: 40,
  },
  hintText: {
    ...theme.typography.caption,
    color: theme.textTertiary,
    position: 'absolute',
    bottom: 48,
  },
  counter: {
    position: 'absolute',
    bottom: 20,
    right: 20,
    backgroundColor: theme.borderLight,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: theme.borderRadius.full,
  },
  counterText: {
    ...theme.typography.caption,
    color: theme.textSecondary,
    fontWeight: '600',
  },
});
