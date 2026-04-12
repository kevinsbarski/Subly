// Mock for expo-sqlite in vitest
export const openDatabaseAsync = async () => ({
  execAsync: async () => {},
  getFirstAsync: async () => null,
  getAllAsync: async () => [],
  runAsync: async () => ({ changes: 0 }),
});
