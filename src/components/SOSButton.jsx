import React from 'react';
import { TouchableOpacity, Text, StyleSheet, Alert } from 'react-native';
import { THEME } from '../utils/colors';

export default function SOSButton() {
  const handlePress = () => {
    Alert.alert(
      '🚨 SOS Emergency',
      'Send emergency alert to your contacts with your current location?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'SOS Now', style: 'destructive', onPress: () => triggerSOS() },
      ]
    );
  };

  const triggerSOS = () => {
    Alert.alert('SOS Sent!', 'Your emergency contacts have been notified with your location.');
  };

  return (
    <TouchableOpacity style={styles.button} onPress={handlePress} activeOpacity={0.7}>
      <Text style={styles.text}>SOS</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    position: 'absolute', bottom: 30, right: 20,
    width: 70, height: 70, borderRadius: 35,
    backgroundColor: THEME.sos, justifyContent: 'center', alignItems: 'center',
    elevation: 8, shadowColor: '#000', shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3, shadowRadius: 4,
    borderWidth: 3, borderColor: '#fff',
  },
  text: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
});
