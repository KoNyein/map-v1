import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { THEME } from '../utils/colors';

export default function DetailScreen({ route }) {
  const { event } = route?.params || {};
  return (
    <View style={styles.container}>
      <Text style={styles.text}>{event?.data?.title || 'Event Detail'}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: THEME.background, justifyContent: 'center', alignItems: 'center' },
  text: { color: THEME.text, fontSize: 18 },
});
