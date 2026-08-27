import React from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { THEME } from '../utils/colors';

const CATEGORIES = [
  { id: 'earthquake', title: 'ငလျှင်', subtitle: 'Earthquake Safety', icon: '🏚️', color: '#E53935', screen: 'GuideDetail' },
  { id: 'flood', title: 'ရေကြီး/မြေပြို', subtitle: 'Flood & Landslide', icon: '🌊', color: '#1565C0', screen: 'GuideDetail' },
  { id: 'cyclone', title: 'မုန်တိုင်း/ဟာရီကိန်း', subtitle: 'Cyclone & Hurricane', icon: '🌀', color: '#7B1FA2', screen: 'GuideDetail' },
  { id: 'wildfire', title: 'မီးလောင်', subtitle: 'Wildfire Safety', icon: '🔥', color: '#FF6D00', screen: 'GuideDetail' },
  { id: 'volcano', title: 'မီးတောင်', subtitle: 'Volcano Safety', icon: '🌋', color: '#8D6E63', screen: 'GuideDetail' },
  { id: 'tsunami', title: 'ဆူနာမီ', subtitle: 'Tsunami Safety', icon: '🌊', color: '#00BCD4', screen: 'GuideDetail' },
  { id: 'drought', title: 'မိုးခေါင်', subtitle: 'Drought Preparedness', icon: '☀️', color: '#F9A825', screen: 'GuideDetail' },
  { id: 'firstaid', title: 'ပထမကုသမှု', subtitle: 'First Aid', icon: '🩹', color: '#4CAF50', screen: 'FirstAid' },
  { id: 'gobag', title: 'အရေးပေါ်အိတ်', subtitle: 'Emergency Kit', icon: '🎒', color: '#FF9800', screen: 'GoBag' },
  { id: 'sosguide', title: 'SOS အသုံးပြုပုံ', subtitle: 'How to Use SOS', icon: '📱', color: '#F44336', screen: 'AppGuide' },
  { id: 'helplines', title: 'အကူအညီ', subtitle: 'Emergency Numbers', icon: '📞', color: '#2196F3', screen: 'Helplines' },
];

export default function GuideHomeScreen({ navigation }) {
  return (
    <View style={styles.container}>
      <Text style={styles.header}>📚 Safety & Help Guides</Text>
      <Text style={styles.subheader}>ဘေးအန္တရာယ် ကာကွယ်ရေး လမ်းညွှန်များ</Text>
      <FlatList
        data={CATEGORIES}
        numColumns={2}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.grid}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[styles.card, { borderLeftColor: item.color }]}
            onPress={() => navigation.navigate(item.screen, { guideId: item.id, guideTitle: item.title })}
          >
            <Text style={styles.cardIcon}>{item.icon}</Text>
            <Text style={styles.cardTitle}>{item.title}</Text>
            <Text style={styles.cardSub}>{item.subtitle}</Text>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: THEME.background, padding: 16 },
  header: { color: THEME.text, fontSize: 24, fontWeight: 'bold', marginBottom: 4 },
  subheader: { color: THEME.textSecondary, fontSize: 14, marginBottom: 16 },
  grid: { gap: 10 },
  card: {
    flex: 1, backgroundColor: THEME.surface, padding: 16, borderRadius: 12,
    margin: 5, borderLeftWidth: 4, minHeight: 110,
  },
  cardIcon: { fontSize: 28, marginBottom: 8 },
  cardTitle: { color: THEME.text, fontSize: 16, fontWeight: 'bold' },
  cardSub: { color: THEME.textSecondary, fontSize: 12, marginTop: 4 },
});
