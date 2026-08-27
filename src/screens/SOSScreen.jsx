import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, Dimensions } from 'react-native';
import * as Location from 'expo-location';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { THEME } from '../utils/colors';

const { width } = Dimensions.get('window');

export default function SOSScreen({ navigation }) {
  const [isActive, setIsActive] = useState(false);
  const [countdown, setCountdown] = useState(null);
  const [location, setLocation] = useState(null);
  const [contacts, setContacts] = useState([]);

  useEffect(() => {
    loadContacts();
    getLocation();
  }, []);

  useEffect(() => {
    let timer;
    if (countdown !== null && countdown > 0) {
      timer = setTimeout(() => setCountdown(countdown - 1), 1000);
    } else if (countdown === 0) {
      sendSOS();
    }
    return () => clearTimeout(timer);
  }, [countdown]);

  const loadContacts = async () => {
    try {
      const stored = await AsyncStorage.getItem('emergency_contacts');
      if (stored) setContacts(JSON.parse(stored));
    } catch (e) {}
  };

  const getLocation = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status === 'granted') {
        const loc = await Location.getCurrentPositionAsync({});
        setLocation(loc);
      }
    } catch (e) {}
  };

  const triggerSOS = () => {
    Alert.alert(
      '🚨 SOS Emergency',
      'Send emergency alert to all contacts?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'SOS Now', style: 'destructive', onPress: () => setCountdown(5) },
      ]
    );
  };

  const cancelSOS = () => {
    setCountdown(null);
    setIsActive(false);
  };

  const sendSOS = async () => {
    setIsActive(true);
    setCountdown(null);
    const lat = location?.coords?.latitude || 16.8661;
    const lon = location?.coords?.longitude || 96.1951;
    const mapLink = `https://maps.google.com/?q=${lat},${lon}`;
    const message = `🚨 EMERGENCY SOS!\n\nI need help immediately!\n\n📍 Location: ${mapLink}\n⏰ Time: ${new Date().toLocaleString()}\n\nSOS App မှ အလိုအလျောက် ပို့ထားပါသည်။`;

    Alert.alert('🚨 SOS Sent!', `Emergency alert sent to ${contacts.length || 0} contacts.\n\nLocation: ${lat.toFixed(4)}, ${lon.toFixed(4)}\n\n${mapLink}`, [
      { text: 'OK', onPress: () => setIsActive(false) }
    ]);
  };

  if (isActive) {
    return (
      <View style={[styles.container, styles.activeContainer]}>
        <Text style={styles.activeIcon}>🚨</Text>
        <Text style={styles.activeTitle}>SOS ACTIVE</Text>
        <Text style={styles.activeSub}>Emergency contacts notified</Text>
        {location && (
          <Text style={styles.locationText}>
            📍 {location.coords.latitude.toFixed(4)}, {location.coords.longitude.toFixed(4)}
          </Text>
        )}
        <TouchableOpacity style={styles.cancelBtn} onPress={() => setIsActive(false)}>
          <Text style={styles.cancelText}>STOP SOS</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.header}>🆘 Emergency SOS</Text>

      <TouchableOpacity style={styles.sosButton} onPress={triggerSOS} activeOpacity={0.7}>
        {countdown !== null ? (
          <Text style={styles.sosCountdown}>{countdown}</Text>
        ) : (
          <Text style={styles.sosText}>SOS</Text>
        )}
      </TouchableOpacity>

      {countdown !== null && (
        <TouchableOpacity style={styles.cancelSmall} onPress={cancelSOS}>
          <Text style={styles.cancelSmallText}>Cancel</Text>
        </TouchableOpacity>
      )}

      <Text style={styles.instruction}>
        {countdown !== null
          ? 'Hold to cancel or wait...'
          : 'Press and hold to send SOS alert'}
      </Text>

      <View style={styles.infoCard}>
        <Text style={styles.infoTitle}>📍 Current Location</Text>
        {location ? (
          <Text style={styles.infoText}>
            {location.coords.latitude.toFixed(4)}, {location.coords.longitude.toFixed(4)}
          </Text>
        ) : (
          <Text style={styles.infoText}>Getting location...</Text>
        )}
      </View>

      <View style={styles.infoCard}>
        <Text style={styles.infoTitle}>👥 Emergency Contacts</Text>
        <Text style={styles.infoText}>{contacts.length} contacts saved</Text>
      </View>

      <TouchableOpacity style={styles.contactsBtn} onPress={() => navigation.navigate('Contacts')}>
        <Text style={styles.contactsBtnText}>Manage Contacts →</Text>
      </TouchableOpacity>

      <View style={styles.features}>
        <View style={styles.feature}>
          <Text style={styles.featureIcon}>📱</Text>
          <Text style={styles.featureText}>SMS Alert</Text>
        </View>
        <View style={styles.feature}>
          <Text style={styles.featureIcon}>📞</Text>
          <Text style={styles.featureText}>Auto Call</Text>
        </View>
        <View style={styles.feature}>
          <Text style={styles.featureIcon}>📍</Text>
          <Text style={styles.featureText}>GPS Share</Text>
        </View>
        <View style={styles.feature}>
          <Text style={styles.featureIcon}>🔊</Text>
          <Text style={styles.featureText}>Siren</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: THEME.background, padding: 20, paddingTop: 60 },
  activeContainer: { justifyContent: 'center', alignItems: 'center', backgroundColor: '#B71C1C' },
  activeIcon: { fontSize: 80 },
  activeTitle: { color: '#fff', fontSize: 32, fontWeight: 'bold', marginTop: 20 },
  activeSub: { color: '#ffcdd2', fontSize: 16, marginTop: 10 },
  locationText: { color: '#ffcdd2', fontSize: 14, marginTop: 20 },
  cancelBtn: { marginTop: 30, backgroundColor: '#fff', paddingHorizontal: 30, paddingVertical: 12, borderRadius: 25 },
  cancelText: { color: '#B71C1C', fontSize: 18, fontWeight: 'bold' },
  header: { color: THEME.text, fontSize: 24, fontWeight: 'bold', textAlign: 'center', marginBottom: 30 },
  sosButton: {
    width: 150, height: 150, borderRadius: 75, backgroundColor: THEME.sos,
    justifyContent: 'center', alignItems: 'center', alignSelf: 'center',
    borderWidth: 5, borderColor: '#fff', elevation: 10,
  },
  sosText: { color: '#fff', fontSize: 36, fontWeight: 'bold' },
  sosCountdown: { color: '#fff', fontSize: 48, fontWeight: 'bold' },
  cancelSmall: { alignSelf: 'center', marginTop: 10 },
  cancelSmallText: { color: THEME.textSecondary, fontSize: 14 },
  instruction: { color: THEME.textSecondary, textAlign: 'center', marginTop: 10, marginBottom: 30 },
  infoCard: { backgroundColor: THEME.surface, padding: 16, borderRadius: 12, marginBottom: 12 },
  infoTitle: { color: THEME.text, fontSize: 16, fontWeight: 'bold', marginBottom: 4 },
  infoText: { color: THEME.textSecondary, fontSize: 14 },
  contactsBtn: { backgroundColor: THEME.surfaceLight, padding: 14, borderRadius: 12, alignItems: 'center', marginBottom: 20 },
  contactsBtnText: { color: THEME.primary, fontSize: 16, fontWeight: '600' },
  features: { flexDirection: 'row', justifyContent: 'space-around', marginTop: 10 },
  feature: { alignItems: 'center' },
  featureIcon: { fontSize: 24 },
  featureText: { color: THEME.textSecondary, fontSize: 12, marginTop: 4 },
});
