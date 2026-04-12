// app/onboarding/_layout.tsx — Bare Stack layout for onboarding flow
import React from 'react';
import { Stack } from 'expo-router';
import { colors } from '@/constants/design';

export default function OnboardingLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.background },
        animation: 'slide_from_right',
      }}
    />
  );
}
