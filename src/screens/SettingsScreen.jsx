import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Switch, TouchableOpacity, Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { THEME } from '../utils/colors';

export default function SettingsScreen() {
  const [notifications, setNotifications] = useState(true);
  const [sound, setSound] = useState(true);
  const [vibration, setVibration] = useState(true);
  const [language, setLanguage] = useState('my');

  useEffect(() => { loadSettings(); }, []);

  const loadSettings = async () => {
    try {
      const stored = await AsyncStorage.getItem('app_settings');
      if (stored) {
        const s = JSON.parse(stored);
        setNotifications(s.notifications ?? true);
        setSound(s.sound ?? true);
        setVibration(s.vibration ?? true);
        setLanguage(s.language ?? 'my');
      }
    } catch (e) {}
  };

  const saveSetting = async (key, value) => {
    const settings = { notifications, sound, vibration, language, [key]: value };
    if (key === 'notifications') setNotifications(value);
    if (key === 'sound') setSound(value);
    if (key === 'vibration') setVibration(value);
    await AsyncStorage.setItem('app_settings', JSON.stringify(settings));
  };

  const clearData = () => {
    Alert.alert('Clear Data', 'All saved data will be deleted?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Clear', style: 'destructive', onPress: () => AsyncStorage.clear() },
    ]);
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.header}>⚙️ Settings</Text>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>🔔 Notifications</Text>
        <View style={styles.row}>
          <Text style={styles.label}>Disaster Alerts</Text>
          <Switch value={notifications} onValueChange={(v) => saveSetting('notifications', v)} trackColor={{ true: THEME.primary }} />
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>SOS Sound</Text>
          <Switch value={sound} onValueChange={(v) => saveSetting('sound', v)} trackColor={{ true: THEME.primary }} />
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>Vibration</Text>
          <Switch value={vibration} onValueChange={(v) => saveSetting('vibration', v)} trackColor={{ true: THEME.primary }} />
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>🌐 Language</Text>
        <View style={styles.langRow}>
          <TouchableOpacity style={[styles.langBtn, language === 'my' && styles.langActive]} onPress={() => saveSetting('language', 'my')}>
            <Text style={[styles.langText, language === 'my' && styles.langTextActive]}>မြန်မာ</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.langBtn, language === 'en' && styles.langActive]} onPress={() => saveSetting('language', 'en')}>
            <Text style={[styles.langText, language === 'en' && styles.langTextActive]}>English</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>📦 Data</Text>
        <TouchableOpacity style={styles.dangerBtn} onPress={clearData}>
          <Text style={styles.dangerText}>Clear All Data</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>ℹ️ About</Text>
        <Text style={styles.aboutText}>SOS Disaster Map v1.0.0</Text>
        <Text style={styles.aboutSub}>Data: PocketWorld.org (Open APIs)</Text>
        <Text style={styles.aboutSub}>Maps: Google Maps</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: THEME.background, padding: 16 },
  header: { color: THEME.text, fontSize: 24, fontWeight: 'bold', marginBottom: 20 },
  section: { backgroundColor: THEME.surface, padding: 16, borderRadius: 12, marginBottom: 16 },
  sectionTitle: { color: THEME.text, fontSize: 16, fontWeight: 'bold', marginBottom: 12 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: THEME.border },
  label: { color: THEME.text, fontSize: 14 },
  langRow: { flexDirection: 'row', gap: 10 },
  langBtn: { flex: 1, padding: 12, borderRadius: 8, backgroundColor: THEME.surfaceLight, alignItems: 'center' },
  langActive: { backgroundColor: THEME.primary },
  langText: { color: THEME.textSecondary, fontSize: 14 },
  langTextActive: { color: '#fff', fontWeight: 'bold' },
  dangerBtn: { padding: 12, borderRadius: 8, backgroundColor: '#B71C1C', alignItems: 'center' },
  dangerText: { color: '#fff', fontSize: 14, fontWeight: 'bold' },
  aboutText: { color: THEME.text, fontSize: 14, marginBottom: 4 },
  aboutSub: { color: THEME.textSecondary, fontSize: 12 },
});
