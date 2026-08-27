import AsyncStorage from '@react-native-async-storage/async-storage';

class IncidentRecorder {
  async recordIncident(incident) {
    try {
      const stored = await AsyncStorage.getItem('incidents');
      const incidents = stored ? JSON.parse(stored) : [];
      const newIncident = {
        id: Date.now().toString(),
        timestamp: new Date().toISOString(),
        ...incident,
      };
      incidents.unshift(newIncident);
      await AsyncStorage.setItem('incidents', JSON.stringify(incidents.slice(0, 50)));
      return newIncident;
    } catch (e) {
      return null;
    }
  }

  async getIncidents() {
    try {
      const stored = await AsyncStorage.getItem('incidents');
      return stored ? JSON.parse(stored) : [];
    } catch (e) {
      return [];
    }
  }

  async clearIncidents() {
    try {
      await AsyncStorage.removeItem('incidents');
    } catch (e) {}
  }
}

export default new IncidentRecorder();
