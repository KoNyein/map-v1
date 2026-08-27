import React from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Linking } from 'react-native';
import { THEME } from '../utils/colors';

const HELPLINES = [
  { id: '1', name: 'မီးသတ်', number: '191', icon: '🚒', color: '#F44336' },
  { id: '2', name: 'ရဲ', number: '192', icon: '👮', color: '#2196F3' },
  { id: '3', name: 'ဆေးရုံ', number: '193', icon: '🏥', color: '#4CAF50' },
  { id: '4', name: 'ဘေးအန္တရာယ်စီမံခန့်ခွဲမှု', number: '067-34042', icon: '🆘', color: '#FF9800' },
  { id: '5', name: 'UNHCR Myanmar', number: '+95-9-440000123', icon: '🌍', color: '#9C27B0' },
  { id: '6', name: 'Red Cross Myanmar', number: '+95-1-380105', icon: '❤️', color: '#E91E63' },
  { id: '7', name: 'စာတိုက်', number: '194', icon: '📮', color: '#607D8B' },
  { id: '8', name: 'လျှပ်စစ်', number: '195', icon: '⚡', color: '#FFC107' },
  { id: '9', name: 'ရေနှင့်ပတ်ဝန်းကျင်', number: '196', icon: '💧', color: '#00BCD4' },
];

export default function HelplinesScreen() {
  const callNumber = (number) => {
    Linking.openURL(`tel:${number}`);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.header}>📞 Emergency Numbers</Text>
      <Text style={styles.subheader}>အရေးပေါ်ဖုန်းနံပါတ်များ</Text>
      <FlatList
        data={HELPLINES}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <TouchableOpacity style={styles.card} onPress={() => callNumber(item.number)}>
            <View style={[styles.iconCircle, { backgroundColor: item.color + '20' }]}>
              <Text style={styles.icon}>{item.icon}</Text>
            </View>
            <View style={styles.info}>
              <Text style={styles.name}>{item.name}</Text>
              <Text style={styles.number}>{item.number}</Text>
            </View>
            <Text style={styles.callBtn}>📞</Text>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: THEME.background, padding: 16 },
  header: { color: THEME.text, fontSize: 22, fontWeight: 'bold', marginBottom: 4 },
  subheader: { color: THEME.textSecondary, fontSize: 14, marginBottom: 16 },
  card: { flexDirection: 'row', alignItems: 'center', backgroundColor: THEME.surface, padding: 14, borderRadius: 12, marginBottom: 8, gap: 12 },
  iconCircle: { width: 44, height: 44, borderRadius: 22, justifyContent: 'center', alignItems: 'center' },
  icon: { fontSize: 22 },
  info: { flex: 1 },
  name: { color: THEME.text, fontSize: 16, fontWeight: 'bold' },
  number: { color: THEME.textSecondary, fontSize: 14 },
  callBtn: { fontSize: 22 },
});
