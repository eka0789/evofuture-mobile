import * as SecureStore from 'expo-secure-store';

/**
 * Securely stores a key-value pair using Expo SecureStore
 * Used for sensitive data like authentication tokens
 */
export const setSecureItem = async (key: string, value: string): Promise<void> => {
  try {
    await SecureStore.setItemAsync(key, value);
  } catch (error) {
    console.error('Error storing secure item:', error);
    throw error;
  }
};

/**
 * Retrieves a securely stored value by key
 * Returns null if the key doesn't exist
 */
export const getSecureItem = async (key: string): Promise<string | null> => {
  try {
    return await SecureStore.getItemAsync(key);
  } catch (error) {
    console.error('Error retrieving secure item:', error);
    return null;
  }
};

/**
 * Removes a securely stored item by key
 */
export const removeSecureItem = async (key: string): Promise<void> => {
  try {
    await SecureStore.deleteItemAsync(key);
  } catch (error) {
    console.error('Error removing secure item:', error);
  }
};
