// src/components/Flashcard.tsx — 3D flip flashcard with Reanimated rotateY
import React from 'react';
import { Pressable, Text, View, ScrollView, StyleSheet, Platform } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withTiming } from 'react-native-reanimated';
import { colors, fonts, fontSize, spacing, radii, shadows } from '@/constants/design';

interface FlashcardProps {
  word: string;
  wordHe?: string;
  translationHe: string;
  definitionEn: string;
}

export function Flashcard({ word, wordHe, translationHe, definitionEn }: FlashcardProps) {
  const rotation = useSharedValue(0);
  const isFlipped = useSharedValue(false);

  const handleFlip = () => {
    isFlipped.value = !isFlipped.value;
    rotation.value = withTiming(isFlipped.value ? 180 : 0, { duration: 400 });
  };

  const frontStyle = useAnimatedStyle(() => ({
    transform: [{ perspective: 1000 }, { rotateY: `${rotation.value}deg` }],
    backfaceVisibility: 'hidden',
  }));

  const backStyle = useAnimatedStyle(() => ({
    transform: [{ perspective: 1000 }, { rotateY: `${rotation.value + 180}deg` }],
    backfaceVisibility: 'hidden',
  }));

  return (
    <Pressable onPress={handleFlip} style={flashcardStyles.cardContainer}>
      <Animated.View
        style={[flashcardStyles.face, flashcardStyles.front, frontStyle]}
        renderToHardwareTextureAndroid={Platform.OS === 'android'}
      >
        <Text style={flashcardStyles.wordText}>{word}</Text>
        <Text style={flashcardStyles.tapHint}>Tap to flip</Text>
      </Animated.View>
      <Animated.View
        style={[flashcardStyles.face, flashcardStyles.back, backStyle]}
        renderToHardwareTextureAndroid={Platform.OS === 'android'}
      >
        <ScrollView contentContainerStyle={flashcardStyles.backContent}
          bounces={false} showsVerticalScrollIndicator={false}>
          <Text style={flashcardStyles.hebrewWord}>
            {wordHe || translationHe.split(/[,;.]/)[0].trim()}
          </Text>
          <View style={flashcardStyles.divider} />
          <Text style={flashcardStyles.definitionText}>{definitionEn}</Text>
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
  hebrewWord: { fontSize: fontSize.hero, fontWeight: '800', fontFamily: fonts.hebrew, color: colors.textHebrew, textAlign: 'center', writingDirection: 'rtl', marginBottom: spacing.sm },
  hebrewText: { fontSize: fontSize.md, fontFamily: fonts.hebrew, color: colors.secondary, textAlign: 'center', writingDirection: 'rtl' },
  definitionText: { fontSize: fontSize.md, fontFamily: fonts.body, color: colors.textSecondary, textAlign: 'center', marginTop: spacing.sm },
  tapHint: { fontSize: fontSize.xs, fontFamily: fonts.body, color: colors.textMuted, marginTop: spacing.lg },
  backContent: { alignItems: 'center', paddingVertical: spacing.sm },
  divider: { width: 60, height: 2, backgroundColor: colors.glassBorder, marginVertical: spacing.md, borderRadius: 1 },
});
