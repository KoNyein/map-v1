import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { THEME } from '../utils/colors';

export default function FilterPanel({ filters, onToggle }) {
  const items = [
    { key: 'earthquakes', label: 'Earthquake', icon: '🏚️', color: '#E53935' },
    { key: 'volcanoes', label: 'Volcano', icon: '🌋', color: '#8D6E63' },
    { key: 'storms', label: 'Storm', icon: '🌀', color: '#7B1FA2' },
    { key: 'wildfires', label: 'Wildfire', icon: '🔥', color: '#FF6D00' },
    { key: 'floods', label: 'Flood', icon: '🌊', color: '#1565C0' },
    { key: 'drought', label: 'Drought', icon: '☀️', color: '#F9A825' },
    { key: 'tsunamis', label: 'Tsunami', icon: '🌊', color: '#FFFFFF' },
    { key: 'flights', label: 'Flights', icon: '✈️', color: '#00BCD4' },
    { key: 'ships', label: 'Ships', icon: '⚓', color: '#00897B' },
  ];

  return (
    <View style={styles.container}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        {items.map((item) => (
          <TouchableOpacity
            key={item.key}
            style={[styles.chip, filters[item.key] && { backgroundColor: item.color + '30', borderColor: item.color }]}
            onPress={() => onToggle(item.key)}
          >
            <Text style={styles.icon}>{item.icon}</Text>
            <Text style={[styles.label, filters[item.key] && { color: item.color }]}>{item.label}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute', top: 50, left: 0, right: 0,
    paddingHorizontal: 10,
  },
  scroll: { gap: 6 },
  chip: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: THEME.surface,
    paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20,
    borderWidth: 1, borderColor: THEME.border, gap: 4,
  },
  icon: { fontSize: 14 },
  label: { color: THEME.textSecondary, fontSize: 12, fontWeight: '600' },
});
