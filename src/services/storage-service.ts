import AsyncStorage from '@react-native-async-storage/async-storage';

const KEYS = {
  MEDICATIONS: '@nhacthuoc/medications',
  LOGS: '@nhacthuoc/logs',
} as const;

export const StorageService = {
  async getItem<T>(key: string): Promise<T | null> {
    try {
      const json = await AsyncStorage.getItem(key);
      return json ? JSON.parse(json) : null;
    } catch {
      return null;
    }
  },

  async setItem<T>(key: string, value: T): Promise<void> {
    try {
      await AsyncStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.error('StorageService.setItem error:', error);
    }
  },

  async removeItem(key: string): Promise<void> {
    try {
      await AsyncStorage.removeItem(key);
    } catch (error) {
      console.error('StorageService.removeItem error:', error);
    }
  },
};

export { KEYS };
