import * as Location from 'expo-location';
import * as Contacts from 'expo-contacts';
import * as SMS from 'expo-sms';
import { Platform, Alert, Linking } from 'react-native';

export const requestLocationPermission = async () => {
  try {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Required', 'Location permission is needed for emergency alerts.');
      return false;
    }
    return true;
  } catch (e) {
    return false;
  }
};

export const requestContactsPermission = async () => {
  try {
    const { status } = await Contacts.requestPermissionsAsync();
    return status === 'granted';
  } catch (e) {
    return false;
  }
};

export const requestSMSPermission = async () => {
  try {
    const available = await SMS.isAvailableAsync();
    return available;
  } catch (e) {
    return false;
  }
};

export const getCurrentLocation = async () => {
  try {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') return null;
    return await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
  } catch (e) {
    return null;
  }
};

export const watchLocation = async (callback) => {
  try {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') return null;
    return await Location.watchPositionAsync(
      { accuracy: Location.Accuracy.High, distanceInterval: 10 },
      callback
    );
  } catch (e) {
    return null;
  }
};
