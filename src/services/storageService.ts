import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import { User } from '../types';

class StorageService {
  // Keys for storage
  private readonly KEYS = {
    USER_TOKEN: 'user_token',
    USER_DATA: 'user_data',
    ONBOARDING_COMPLETED: 'onboarding_completed',
    BIOMETRIC_ENABLED: 'biometric_enabled',
    PIN_CODE: 'pin_code',
    THEME_PREFERENCE: 'theme_preference',
    LANGUAGE_PREFERENCE: 'language_preference',
    NOTIFICATION_SETTINGS: 'notification_settings',
  };

  // Secure storage methods (for sensitive data)
  async setSecureItem(key: string, value: string): Promise<void> {
    try {
      await SecureStore.setItemAsync(key, value);
    } catch (error) {
      console.error('Error storing secure item:', error);
      throw error;
    }
  }

  async getSecureItem(key: string): Promise<string | null> {
    try {
      return await SecureStore.getItemAsync(key);
    } catch (error) {
      console.error('Error retrieving secure item:', error);
      return null;
    }
  }

  async deleteSecureItem(key: string): Promise<void> {
    try {
      await SecureStore.deleteItemAsync(key);
    } catch (error) {
      console.error('Error deleting secure item:', error);
    }
  }

  // Regular storage methods (for non-sensitive data)
  async setItem(key: string, value: any): Promise<void> {
    try {
      const jsonValue = JSON.stringify(value);
      await AsyncStorage.setItem(key, jsonValue);
    } catch (error) {
      console.error('Error storing item:', error);
      throw error;
    }
  }

  async getItem<T>(key: string): Promise<T | null> {
    try {
      const jsonValue = await AsyncStorage.getItem(key);
      return jsonValue != null ? JSON.parse(jsonValue) : null;
    } catch (error) {
      console.error('Error retrieving item:', error);
      return null;
    }
  }

  async removeItem(key: string): Promise<void> {
    try {
      await AsyncStorage.removeItem(key);
    } catch (error) {
      console.error('Error removing item:', error);
    }
  }

  async clear(): Promise<void> {
    try {
      await AsyncStorage.clear();
      // Also clear secure storage
      await this.deleteSecureItem(this.KEYS.USER_TOKEN);
      await this.deleteSecureItem(this.KEYS.PIN_CODE);
    } catch (error) {
      console.error('Error clearing storage:', error);
    }
  }

  // Authentication related methods
  async saveUserToken(token: string): Promise<void> {
    await this.setSecureItem(this.KEYS.USER_TOKEN, token);
  }

  async getUserToken(): Promise<string | null> {
    return await this.getSecureItem(this.KEYS.USER_TOKEN);
  }

  async removeUserToken(): Promise<void> {
    await this.deleteSecureItem(this.KEYS.USER_TOKEN);
  }

  async saveUserData(user: User): Promise<void> {
    await this.setItem(this.KEYS.USER_DATA, user);
  }

  async getUserData(): Promise<User | null> {
    return await this.getItem<User>(this.KEYS.USER_DATA);
  }

  async removeUserData(): Promise<void> {
    await this.removeItem(this.KEYS.USER_DATA);
  }

  // Onboarding
  async setOnboardingCompleted(completed: boolean): Promise<void> {
    await this.setItem(this.KEYS.ONBOARDING_COMPLETED, completed);
  }

  async isOnboardingCompleted(): Promise<boolean> {
    const completed = await this.getItem<boolean>(this.KEYS.ONBOARDING_COMPLETED);
    return completed === true;
  }

  // Security settings
  async savePinCode(pin: string): Promise<void> {
    await this.setSecureItem(this.KEYS.PIN_CODE, pin);
  }

  async getPinCode(): Promise<string | null> {
    return await this.getSecureItem(this.KEYS.PIN_CODE);
  }

  async removePinCode(): Promise<void> {
    await this.deleteSecureItem(this.KEYS.PIN_CODE);
  }

  async setBiometricEnabled(enabled: boolean): Promise<void> {
    await this.setItem(this.KEYS.BIOMETRIC_ENABLED, enabled);
  }

  async isBiometricEnabled(): Promise<boolean> {
    const enabled = await this.getItem<boolean>(this.KEYS.BIOMETRIC_ENABLED);
    return enabled === true;
  }

  // App preferences
  async setThemePreference(theme: 'light' | 'dark' | 'system'): Promise<void> {
    await this.setItem(this.KEYS.THEME_PREFERENCE, theme);
  }

  async getThemePreference(): Promise<'light' | 'dark' | 'system'> {
    const theme = await this.getItem<string>(this.KEYS.THEME_PREFERENCE);
    return (theme as 'light' | 'dark' | 'system') || 'system';
  }

  // Development helper - Reset app to initial state
  async resetAppState(): Promise<void> {
    try {
      // Clear all regular storage
      await AsyncStorage.clear();
      
      // Clear all secure storage items
      await this.deleteSecureItem(this.KEYS.USER_TOKEN);
      await this.deleteSecureItem(this.KEYS.PIN_CODE);
      
      console.log('App state reset successfully - will show onboarding on next launch');
    } catch (error) {
      console.error('Error resetting app state:', error);
      throw error;
    }
  }

  async setLanguagePreference(language: string): Promise<void> {
    await this.setItem(this.KEYS.LANGUAGE_PREFERENCE, language);
  }

  async getLanguagePreference(): Promise<string> {
    const language = await this.getItem<string>(this.KEYS.LANGUAGE_PREFERENCE);
    return language || 'fr';
  }

  // Notification settings
  async setNotificationSettings(settings: {
    push: boolean;
    email: boolean;
    sms: boolean;
    marketing: boolean;
  }): Promise<void> {
    await this.setItem(this.KEYS.NOTIFICATION_SETTINGS, settings);
  }

  async getNotificationSettings(): Promise<{
    push: boolean;
    email: boolean;
    sms: boolean;
    marketing: boolean;
  }> {
    const settings = await this.getItem<any>(this.KEYS.NOTIFICATION_SETTINGS);
    return settings || {
      push: true,
      email: true,
      sms: false,
      marketing: false,
    };
  }

  // Cache management
  async setCacheItem(key: string, data: any, expirationMinutes: number = 60): Promise<void> {
    const expirationTime = Date.now() + (expirationMinutes * 60 * 1000);
    const cacheItem = {
      data,
      expiration: expirationTime,
    };
    await this.setItem(`cache_${key}`, cacheItem);
  }

  async getCacheItem<T>(key: string): Promise<T | null> {
    const cacheItem = await this.getItem<{ data: T; expiration: number }>(`cache_${key}`);
    
    if (!cacheItem) {
      return null;
    }

    if (Date.now() > cacheItem.expiration) {
      // Cache expired, remove it
      await this.removeItem(`cache_${key}`);
      return null;
    }

    return cacheItem.data;
  }

  async clearCache(): Promise<void> {
    try {
      const keys = await AsyncStorage.getAllKeys();
      const cacheKeys = keys.filter(key => key.startsWith('cache_'));
      await AsyncStorage.multiRemove(cacheKeys);
    } catch (error) {
      console.error('Error clearing cache:', error);
    }
  }

  // Logout - clear all user data
  async logout(): Promise<void> {
    await this.removeUserToken();
    await this.removeUserData();
    await this.clearCache();
    // Keep app preferences and onboarding status
  }
}

export const storageService = new StorageService();