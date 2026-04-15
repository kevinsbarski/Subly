// src/components/Flashcard.tsx — 3D flip flashcard with Reanimated rotateY
import React from 'react';
import { Pressable, Text, View, ScrollView, StyleSheet, Platform } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withTiming } from 'react-native-reanimated';
import { colors, fonts, fontSize, spacing, radii, shadows } from '@/constants/design';
import { strings } from '@/constants/strings';
import { TARGET_FONT, TARGET_IS_RTL } from '@/constants/languagePair';

interface FlashcardProps {
  word: string;
  wordTarget?: string;
  translation: string;
  definition: string;
}

export function Flashcard({ word, wordTarget, translation, definition }: FlashcardProps) {
  const rotation = useSharedValue(0);
  const isFlipped = useSharedValue(false);

  const handleFlip = () => {
    isFlipped.value = !isFlipped.value;
    rotation.value = withTiming(isFlipped.value ? 180 : 0, { duration: 400 });
  };

  const frontStyle = useAnimatedStyle(() => ({
    transform: [{ perspective: 1000 }, { rotateY: `${rotation.value}deg` }],
  }));

  const backStyle = useAnimatedStyle(() => ({
    transform: [{ perspective: 1000 }, { rotateY: `${rotation.value + 180}deg` }],
  }));

  // Opacity-based face switching (Fabric compat -- no backfaceVisibility)
  const frontOpacity = useAnimatedStyle(() => {
    const normalized = ((rotation.value % 360) + 360) % 360;
    const showBack = normalized >= 90 && normalized < 270;
    return { opacity: showBack ? 0 : 1 };
  });

  const backOpacity = useAnimatedStyle(() => {
    const normalized = ((rotation.value % 360) + 360) % 360;
    const showBack = normalized >= 90 && normalized < 270;
    return { opacity: showBack ? 1 : 0 };
  });

  const targetTextStyle = {
    fontFamily: TARGET_FONT,
    writingDirection: TARGET_IS_RTL ? 'rtl' as const : 'ltr' as const,
    textAlign: 'center' as const,
  };

  return (
    <Pressable onPress={handleFlip} style={flashcardStyles.cardContainer}>
      <Animated.View
        style={[flashcardStyles.face, flashcardStyles.front, frontStyle, frontOpacity]}
        renderToHardwareTextureAndroid={Platform.OS === 'android'}
      >
        <Text style={flashcardStyles.wordText}>{word}</Text>
        <Text style={flashcardStyles.tapHint}>{strings.tapToFlip}</Text>
      </Animated.View>
      <Animated.View
        style={[flashcardStyles.face, flashcardStyles.back, backStyle, backOpacity]}
        renderToHardwareTextureAndroid={Platform.OS === 'android'}
      >
        <ScrollView contentContainerStyle={flashcardStyles.backContent}
          bounces={false} showsVerticalScrollIndicator={false}>
          <Text style={[flashcardStyles.targetWord, targetTextStyle]}>
            {wordTarget || translation.split(/[,;.]/)[0].trim()}
          </Text>
          <View style={flashcardStyles.divider} />
          <Text style={flashcardStyles.definitionText}>{definition}</Text>
        </ScrollView>
      </Animated.View>
    </Pressable>
  );
}

export const flashcardStyles = StyleSheet.create({
  cardContainer: { height: 360, width: '100%' },
  face: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    backgroundColor: colors.glassBgHeavy,
    borderColor: colors.glassBorder,
    borderWidth: 1,
    borderRadius: radii.xl,
    borderCurve: 'continuous',
    padding: spacing.xxl,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    boxShadow: shadows.cardHeavy,
  },
  front: {},
  back: {},
  wordText: { fontSize: fontSize.hero, fontWeight: '700', fontFamily: fonts.body, color: colors.textPrimary, textAlign: 'center' },
  targetWord: { fontSize: fontSize.hero, fontWeight: '800', fontFamily: fonts.target, color: colors.textTarget, textAlign: 'center', marginBottom: spacing.sm },
  definitionText: { fontSize: fontSize.md, fontFamily: fonts.body, color: colors.textSecondary, textAlign: 'center', marginTop: spacing.sm },
  tapHint: { fontSize: fontSize.xs, fontFamily: fonts.body, color: colors.textMuted, marginTop: spacing.lg },
  backContent: { alignItems: 'center', paddingVertical: spacing.sm },
  divider: { width: 60, height: 2, backgroundColor: colors.glassBorder, marginVertical: spacing.md, borderRadius: 1 },
});
