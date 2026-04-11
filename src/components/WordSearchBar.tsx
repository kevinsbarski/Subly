// src/components/WordSearchBar.tsx — Glass-styled search input for manual word lookup
import React from 'react';
import { View, TextInput, Pressable, Text, ActivityIndicator, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, fonts, fontSize, spacing, radii } from '@/constants/design';
import { strings } from '@/constants/strings';

interface WordSearchBarProps {
  value: string;
  onChangeText: (text: string) => void;
  onSubmit: () => void;
  loading?: boolean;
}

export function WordSearchBar({ value, onChangeText, onSubmit, loading = false }: WordSearchBarProps) {
  const showButton = value.trim().length > 0;

  return (
    <View style={searchStyles.container}>
      <Ionicons name="search" size={16} color={colors.textMuted} style={searchStyles.icon} />
      <TextInput
        style={searchStyles.input}
        placeholder={strings.searchPlaceholder}
        placeholderTextColor={colors.textMuted}
        value={value}
        onChangeText={onChangeText}
        onSubmitEditing={onSubmit}
        returnKeyType="search"
        autoCorrect={false}
        autoCapitalize="none"
        editable={!loading}
      />
      {showButton && (
        <Pressable style={searchStyles.button} onPress={onSubmit} disabled={loading}>
          {loading ? (
            <ActivityIndicator size="small" color={colors.white} />
          ) : (
            <Text style={searchStyles.buttonText}>{strings.lookUp}</Text>
          )}
        </Pressable>
      )}
    </View>
  );
}

export const searchStyles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.glassBg,
    borderColor: colors.glassBorder,
    borderWidth: 1,
    borderRadius: radii.pill,
    paddingLeft: spacing.md,
    height: 44,
    alignSelf: 'stretch',
  },
  icon: { marginRight: spacing.sm },
  input: {
    flex: 1,
    color: colors.textPrimary,
    fontFamily: fonts.body,
    fontSize: fontSize.md,
    paddingVertical: spacing.sm,
    textAlign: 'left',
    writingDirection: 'ltr',
  },
  button: {
    backgroundColor: colors.buttonPrimary,
    borderRadius: radii.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs2,
    marginRight: spacing.xs,
    minWidth: 70,
    alignItems: 'center',
  },
  buttonText: {
    color: colors.white,
    fontFamily: fonts.body,
    fontSize: fontSize.sm,
    fontWeight: '600',
  },
});
