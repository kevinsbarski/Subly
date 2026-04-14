import { defineConfig } from 'vitest/config';
import path from 'path';

export default defineConfig({
  define: {
    __DEV__: true,
  },
  test: {
    globals: true,
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      'react-native': path.resolve(__dirname, './src/__mocks__/react-native.ts'),
      'react-native-reanimated': path.resolve(__dirname, './src/__mocks__/react-native-reanimated.ts'),
      'react-native-safe-area-context': path.resolve(__dirname, './src/__mocks__/react-native-safe-area-context.ts'),
      '@expo/vector-icons': path.resolve(__dirname, './src/__mocks__/@expo/vector-icons.ts'),
      'react-native-gesture-handler': path.resolve(__dirname, './src/__mocks__/react-native-gesture-handler.ts'),
      'expo-sqlite': path.resolve(__dirname, './src/__mocks__/expo-sqlite.ts'),
    },
  },
});
