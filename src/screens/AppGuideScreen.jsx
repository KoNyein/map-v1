import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { THEME } from '../utils/colors';

const GUIDES = [
  { title: '🗺️ Map အသုံးပြုပုံ', steps: ['Pinch to zoom in/out', 'Drag to move around', 'Tap any marker for details', 'Use filter buttons to toggle layers'] },
  { title: '🆘 SOS ဘယ်လိုသုံးမလဲ', steps: ['Map screen ရဲ့ bottom-right SOS button ကို နှိပ်ပါ', '5 seconds countdown စောင့်ပါ', 'Cancel ခလုတ်နှိပ်ပါ ဒါမှမဟုတ် alert ပို့ပါ', 'Emergency contacts ထံ SMS + Location ပို့ပါ'] },
  { title: '👥 Emergency Contacts ထည့်ပုံ', steps: ['SOS screen → Manage Contacts ကို နှိပ်ပါ', 'Name, Phone, Relation ထည့်ပါ', '+ Add Contact ကို နှိပ်ပါ', 'Primary contact ကို ရွေးပါ'] },
  { title: '📚 Safety Guide ဖတ်ပုံ', steps: ['Guide tab ကို နှိပ်ပါ', 'Disaster type ကို ရွေးပါ', 'Before/During/After steps ဖတ်ပါ', 'Emergency numbers ကို တွေ့ပါ'] },
  { title: '✈️ Flight/Ship Tracking', steps: ['Map screen ပေါ်မှာ ကြည့်ပါ', '✈️ = Flights, ⚓ = Ships', 'Filter panel မှာ toggle ပါ', 'Tap marker for flight/ship details'] },
  { title: '🎒 Go-Bag Checklist', steps: ['Guide tab → Emergency Kit', 'Items တစ်ခုချင်းစီကို check ပါ', 'Essential items ★ နဲ့ ပြထားပါ', 'Progress bar က progress ပြပါ'] },
];

export default function AppGuideScreen() {
  return (
    <ScrollView style={styles.container}>
      <Text style={styles.header}>📱 App Guide</Text>
      <Text style={styles.subheader}>App အသုံးပြုပုံ လမ်းညွှန်</Text>
      {GUIDES.map((g, i) => (
        <View key={i} style={styles.card}>
          <Text style={styles.cardTitle}>{g.title}</Text>
          {g.steps.map((s, j) => (
            <View key={j} style={styles.step}>
              <Text style={styles.stepNum}>{j + 1}.</Text>
              <Text style={styles.stepText}>{s}</Text>
            </View>
          ))}
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: THEME.background, padding: 16 },
  header: { color: THEME.text, fontSize: 22, fontWeight: 'bold', marginBottom: 4 },
  subheader: { color: THEME.textSecondary, fontSize: 14, marginBottom: 16 },
  card: { backgroundColor: THEME.surface, padding: 16, borderRadius: 12, marginBottom: 12 },
  cardTitle: { color: THEME.text, fontSize: 16, fontWeight: 'bold', marginBottom: 10 },
  step: { flexDirection: 'row', marginBottom: 6, gap: 8 },
  stepNum: { color: THEME.primary, fontSize: 14, fontWeight: 'bold', width: 20 },
  stepText: { color: THEME.text, fontSize: 14, flex: 1 },
});
