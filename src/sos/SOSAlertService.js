import { sendSMSAsync } from 'expo-sms';
import { getCurrentLocation } from '../utils/permissions';
import AsyncStorage from '@react-native-async-storage/async-storage';

class SOSAlertService {
  async sendAlertToContacts(contacts, message) {
    const results = [];
    for (const contact of contacts) {
      try {
        const result = await sendSMSAsync([contact.phone], message);
        results.push({ contact: contact.name, status: result.result === 'sent' ? 'sent' : 'failed' });
      } catch (e) {
        results.push({ contact: contact.name, status: 'error' });
      }
    }
    return results;
  }

  async getStoredContacts() {
    try {
      const stored = await AsyncStorage.getItem('emergency_contacts');
      return stored ? JSON.parse(stored) : [];
    } catch (e) {
      return [];
    }
  }

  buildSOSMessage(location) {
    const lat = location?.coords?.latitude?.toFixed(4) || 'Unknown';
    const lon = location?.coords?.longitude?.toFixed(4) || 'Unknown';
    const mapLink = location ? `https://maps.google.com/?q=${lat},${lon}` : '';
    const time = new Date().toLocaleString();

    return `🚨 EMERGENCY SOS!\n\nI need help immediately!\n\n📍 Location: ${lat}, ${lon}\n🗺️ Map: ${mapLink}\n⏰ Time: ${time}\n\nSOS App မှ အလိုအလျောက် ပို့ထားပါသည်။`;
  }
}

export default new SOSAlertService();
