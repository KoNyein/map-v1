import { getCurrentLocation } from '../utils/permissions';
import AsyncStorage from '@react-native-async-storage/async-storage';

class SOSSessionManager {
  constructor() {
    this.isActive = false;
    this.startTime = null;
    this.location = null;
    this.contacts = [];
    this.alerts = [];
  }

  async startSOS() {
    this.isActive = true;
    this.startTime = new Date();
    this.location = await getCurrentLocation();
    await this.loadContacts();
    await this.recordIncident();
    return {
      location: this.location,
      contacts: this.contacts,
      startTime: this.startTime,
    };
  }

  async loadContacts() {
    try {
      const stored = await AsyncStorage.getItem('emergency_contacts');
      if (stored) this.contacts = JSON.parse(stored);
    } catch (e) {
      this.contacts = [];
    }
  }

  async recordIncident() {
    const incident = {
      id: Date.now().toString(),
      timestamp: this.startTime.toISOString(),
      location: this.location ? {
        lat: this.location.coords.latitude,
        lon: this.location.coords.longitude,
      } : null,
      status: 'active',
    };

    try {
      const stored = await AsyncStorage.getItem('incidents');
      const incidents = stored ? JSON.parse(stored) : [];
      incidents.unshift(incident);
      await AsyncStorage.setItem('incidents', JSON.stringify(incidents.slice(0, 50)));
    } catch (e) {}
  }

  async stopSOS() {
    this.isActive = false;
    return {
      duration: Date.now() - this.startTime.getTime(),
      alerts: this.alerts.length,
    };
  }

  getMapLink() {
    if (!this.location) return null;
    const lat = this.location.coords.latitude;
    const lon = this.location.coords.longitude;
    return `https://maps.google.com/?q=${lat},${lon}`;
  }

  getSOSMessage() {
    const lat = this.location?.coords?.latitude?.toFixed(4) || 'Unknown';
    const lon = this.location?.coords?.longitude?.toFixed(4) || 'Unknown';
    const mapLink = this.getMapLink();
    const time = this.startTime.toLocaleString();

    return `🚨 EMERGENCY SOS!\n\nI need help immediately!\n\n📍 Location: ${lat}, ${lon}\n🗺️ Map: ${mapLink}\n⏰ Time: ${time}\n\nSOS App မှ အလိုအလျောက် ပို့ထားပါသည်။`;
  }
}

export default new SOSSessionManager();
