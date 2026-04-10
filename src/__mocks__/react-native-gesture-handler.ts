// Mock for react-native-gesture-handler in vitest
import React from 'react';

export const GestureHandlerRootView = ({ children, ...props }: any) =>
  React.createElement('View', props, children);

export const GestureDetector = ({ children }: any) => children;

export const Gesture = {
  Tap: () => ({
    onEnd: () => ({ onEnd: () => ({}) }),
  }),
};
