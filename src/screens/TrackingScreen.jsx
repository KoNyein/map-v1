import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { THEME } from '../utils/colors';

export default function TrackingScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>Flight & Ship Tracking</Text>
      <Text style={styles.sub}>Live tracking available on the Map screen</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: THEME.background, justifyContent: 'center', alignItems: 'center' },
  text: { color: THEME.text, fontSize: 20, fontWeight: 'bold' },
  sub: { color: THEME.textSecondary, fontSize: 14, marginTop: 8 },
});
