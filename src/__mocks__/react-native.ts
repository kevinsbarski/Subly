// Mock react-native for vitest (no RN runtime in Node)
export const StyleSheet = {
  create: <T extends Record<string, any>>(styles: T): T => styles,
};

export const Platform = {
  OS: 'ios',
  select: (obj: any) => obj.ios ?? obj.default,
};

export const View = 'View';
export const Text = 'Text';
export const Pressable = 'Pressable';
export const ScrollView = 'ScrollView';
export const ActivityIndicator = 'ActivityIndicator';
export const FlatList = 'FlatList';

export const Dimensions = {
  get: (_dim: string) => ({ width: 375, height: 812, scale: 2, fontScale: 1 }),
};
