// src/components/TappableText.tsx — OCR text with tappable individual words
import React, { useState } from 'react';
import { Text, StyleSheet } from 'react-native';
import { colors, fonts, fontSize, spacing } from '@/constants/design';
import { splitIntoWords, cleanWord } from '@/utils/textParser';

interface TappableTextProps {
  text: string;
  savedWords?: Set<string>;
  onWordTap: (word: string) => void;
}

export function TappableText({ text, savedWords, onWordTap }: TappableTextProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const words = splitIntoWords(text);

  const handlePress = (displayWord: string, index: number) => {
    setActiveIndex(index);
    const clean = cleanWord(displayWord);
    if (clean) onWordTap(clean);
    setTimeout(() => setActiveIndex(null), 300);
  };

  return (
    <Text style={tappableTextStyles.container}>
      {words.map((w, i) => {
        const clean = cleanWord(w).toLowerCase();
        const isSaved = savedWords?.has(clean);
        const isActive = activeIndex === i;
        return (
          <Text
            key={i}
            onPress={() => handlePress(w, i)}
            style={[
              tappableTextStyles.word,
              isSaved && tappableTextStyles.savedWord,
              isActive && tappableTextStyles.activeWord,
            ]}
          >
            {w}{i < words.length - 1 ? ' ' : ''}
          </Text>
        );
      })}
    </Text>
  );
}

export const tappableTextStyles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  word: {
    fontFamily: fonts.body,
    fontSize: fontSize.lg,
    color: colors.textPrimary,
    lineHeight: 28,
  },
  activeWord: {
    color: colors.primary,
    textDecorationLine: 'underline',
  },
  savedWord: {
    color: colors.secondary,
    textDecorationLine: 'underline',
  },
});
