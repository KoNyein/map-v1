import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEYS = {
  CONTACTS: 'emergency_contacts',
  SETTINGS: 'app_settings',
  GOBAG: 'gobag_checklist',
  SOS_HISTORY: 'sos_history',
  INCIDENTS: 'incidents',
};

export const storage = {
  async get(key) {
    try {
      const value = await AsyncStorage.getItem(STORAGE_KEYS[key] || key);
      return value ? JSON.parse(value) : null;
    } catch (e) {
      return null;
    }
  },

  async set(key, value) {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS[key] || key, JSON.stringify(value));
      return true;
    } catch (e) {
      return false;
    }
  },

  async remove(key) {
    try {
      await AsyncStorage.removeItem(STORAGE_KEYS[key] || key);
      return true;
    } catch (e) {
      return false;
    }
  },

  async clear() {
    try {
      await AsyncStorage.clear();
      return true;
    } catch (e) {
      return false;
    }
  },
};

export default storage;
