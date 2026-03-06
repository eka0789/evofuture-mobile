import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * Stores a key-value pair in AsyncStorage
 * Automatically serializes the value to JSON
 */
export const setItem = async (key: string, value: any): Promise<void> => {
  try {
    const jsonValue = JSON.stringify(value);
    await AsyncStorage.setItem(key, jsonValue);
  } catch (error) {
    console.error('Error storing item:', error);
    throw error;
  }
};

/**
 * Retrieves a value from AsyncStorage by key
 * Automatically deserializes from JSON
 * Returns null if the key doesn't exist
 */
export const getItem = async <T>(key: string): Promise<T | null> => {
  try {
    const jsonValue = await AsyncStorage.getItem(key);
    return jsonValue != null ? JSON.parse(jsonValue) : null;
  } catch (error) {
    console.error('Error retrieving item:', error);
    return null;
  }
};

/**
 * Removes an item from AsyncStorage by key
 */
export const removeItem = async (key: string): Promise<void> => {
  try {
    await AsyncStorage.removeItem(key);
  } catch (error) {
    console.error('Error removing item:', error);
  }
};

/**
 * Clears all items from AsyncStorage
 * Use with caution!
 */
export const clear = async (): Promise<void> => {
  try {
    await AsyncStorage.clear();
  } catch (error) {
    console.error('Error clearing storage:', error);
  }
};
