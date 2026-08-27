import React from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity, ScrollView } from 'react-native';
import { THEME, DISASTER_COLORS } from '../utils/colors';

export default function DetailModal({ event, onClose }) {
  if (!event) return null;
  const { type, data } = event;
  const color = DISASTER_COLORS[type] || THEME.text;

  const getTitle = () => {
    switch (type) {
      case 'earthquake': return `Magnitude ${(data?.mag || 0).toFixed(1)}`;
      case 'volcano': return data?.title || 'Active Volcano';
      case 'storm': return data?.title || 'Tropical Storm';
      case 'wildfire': return data?.title || 'Wildfire';
      case 'flood': return data?.title || 'Flood';
      case 'drought': return data?.title || 'Drought';
      case 'tsunami': return data?.title || 'Tsunami Alert';
      case 'flight': return data?.flight || data?.r || 'Unknown Aircraft';
      case 'ship': return data?.name || 'Unknown Vessel';
      default: return 'Event';
    }
  };

  const getDetails = () => {
    const details = [];
    if (type === 'earthquake') {
      details.push({ label: 'Magnitude', value: `${(data?.mag || 0).toFixed(1)}` });
      details.push({ label: 'Depth', value: `${(data?.depth || 0).toFixed(1)} km` });
      details.push({ label: 'Place', value: data?.place || 'Unknown' });
      details.push({ label: 'Time', value: data?.time ? new Date(data.time).toLocaleString() : 'N/A' });
    } else if (type === 'flight') {
      details.push({ label: 'Callsign', value: data?.flight || 'N/A' });
      details.push({ label: 'Altitude', value: `${data?.alt_baro || 'ground'} ft` });
      details.push({ label: 'Speed', value: `${(data?.gs || 0).toFixed(0)} kt` });
      details.push({ label: 'Heading', value: `${(data?.track || 0).toFixed(0)}°` });
    } else if (type === 'ship') {
      details.push({ label: 'MMSI', value: data?.mmsi || 'N/A' });
      details.push({ label: 'Type', value: data?.type || 'N/A' });
    } else {
      details.push({ label: 'Title', value: data?.title || data?.name || 'N/A' });
      details.push({ label: 'Category', value: data?.categories?.[0]?.title || type });
    }
    return details;
  };

  return (
    <Modal transparent animationType="slide">
      <View style={styles.overlay}>
        <View style={[styles.container, { borderTopColor: color }]}>
          <View style={styles.handle} />
          <Text style={[styles.title, { color }]}>{getTitle()}</Text>
          <ScrollView style={styles.details}>
            {getDetails().map((d, i) => (
              <View key={i} style={styles.row}>
                <Text style={styles.label}>{d.label}</Text>
                <Text style={styles.value}>{d.value}</Text>
              </View>
            ))}
          </ScrollView>
          <TouchableOpacity style={[styles.closeBtn, { backgroundColor: color }]} onPress={onClose}>
            <Text style={styles.closeText}>Close</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.5)' },
  container: {
    backgroundColor: THEME.surface, borderTopLeftRadius: 20, borderTopRightRadius: 20,
    padding: 20, borderTopWidth: 3, maxHeight: '60%',
  },
  handle: { width: 40, height: 4, backgroundColor: THEME.border, borderRadius: 2, alignSelf: 'center', marginBottom: 12 },
  title: { fontSize: 20, fontWeight: 'bold', marginBottom: 12 },
  details: { marginBottom: 16 },
  row: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: THEME.border },
  label: { color: THEME.textSecondary, fontSize: 14 },
  value: { color: THEME.text, fontSize: 14, fontWeight: '600', flex: 1, textAlign: 'right' },
  closeBtn: { padding: 12, borderRadius: 10, alignItems: 'center' },
  closeText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
});
