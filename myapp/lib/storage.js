import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

let storage;

if (Platform.OS === 'web') {
  storage = {
    async getItem(key) { return window.localStorage.getItem(key); },
    async setItem(key, value) { window.localStorage.setItem(key, value); },
    async removeItem(key) { window.localStorage.removeItem(key); },
  };
} else {
  storage = {
    async getItem(key) { return AsyncStorage.getItem(key); },
    async setItem(key, value) { return AsyncStorage.setItem(key, value); },
    async removeItem(key) { return AsyncStorage.removeItem(key); },
  };
}

export default storage;
