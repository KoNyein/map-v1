import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { THEME } from '../utils/colors';

const GO_BAG_ITEMS = [
  { category: '💧 ရေနှင့်အစားအစာ', items: [
    { id: 'w1', text: 'ရေ ၃ လီတာ/တစ်ယောက်/တစ်နေ့ (၃ ရက်စာ)', essential: true },
    { id: 'w2', text: 'အခြောက်ခံအစားအစာများ', essential: true },
    { id: 'w3', text: 'ဘဲဥညှပ်/energy bars', essential: false },
    { id: 'w4', text: 'ရေသန့်စင်ဆေး (water purification tablets)', essential: true },
  ]},
  { category: '💊 ဆေးဝါးနှင့်ကျန်းမာရေး', items: [
    { id: 'm1', text: 'ပထမကုသမှု kit', essential: true },
    { id: 'm2', text: 'လိုအပ်သည့်ဆေးဝါးများ (၇ ရက်စာ)', essential: true },
    { id: 'm3', text: 'ဖုန်းမျက်နှာပြင်', essential: false },
    { id: 'm4', text: 'လက်အိတ်', essential: false },
  ]},
  { category: '🔦 ကိရိယာများ', items: [
    { id: 't1', text: 'Flashlight + ဘက်ထရီ', essential: true },
    { id: 't2', text: 'ရေဒီယို (hand-crank)', essential: true },
    { id: 't3', text: 'ဘက်ထရီအပိုများ', essential: true },
    { id: 't4', text: 'Multi-tool / ဓား', essential: false },
  ]},
  { category: '📄 စာရွက်စာတမ်းများ', items: [
    { id: 'd1', text: 'မှတ်ပုံတင်/နိုင်ငံသားစိစစ်ရေးကတ် မိတ္တူ', essential: true },
    { id: 'd2', text: 'ငွေကြေးအနည်းငယ်', essential: true },
    { id: 'd3', text: 'မိသားစုဓာတ်ပုံ', essential: false },
    { id: 'd4', text: 'အိမ်ခြံမြေ စာရွက်စာတမ်းများ', essential: false },
  ]},
];

export default function GoBagScreen() {
  const [checked, setChecked] = useState({});

  const toggle = (id) => {
    const next = { ...checked, [id]: !checked[id] };
    setChecked(next);
    AsyncStorage.setItem('gobag_checklist', JSON.stringify(next));
  };

  const totalItems = GO_BAG_ITEMS.reduce((acc, cat) => acc + cat.items.length, 0);
  const checkedItems = Object.values(checked).filter(Boolean).length;
  const progress = totalItems > 0 ? Math.round((checkedItems / totalItems) * 100) : 0;

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.header}>🎒 Emergency Kit (Go-Bag)</Text>
      <Text style={styles.subheader}>အရေးပေါ်အိတ် Checklist</Text>

      <View style={styles.progressCard}>
        <Text style={styles.progressText}>{checkedItems}/{totalItems} items ({progress}%)</Text>
        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: `${progress}%` }]} />
        </View>
      </View>

      {GO_BAG_ITEMS.map((cat, i) => (
        <View key={i} style={styles.category}>
          <Text style={styles.categoryTitle}>{cat.category}</Text>
          {cat.items.map((item) => (
            <TouchableOpacity key={item.id} style={styles.item} onPress={() => toggle(item.id)}>
              <Text style={styles.checkbox}>{checked[item.id] ? '✅' : '⬜'}</Text>
              <Text style={[styles.itemText, checked[item.id] && styles.itemChecked]}>
                {item.text}
              </Text>
              {item.essential && <Text style={styles.essential}>★</Text>}
            </TouchableOpacity>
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
  progressCard: { backgroundColor: THEME.surface, padding: 16, borderRadius: 12, marginBottom: 16 },
  progressText: { color: THEME.text, fontSize: 16, fontWeight: 'bold', marginBottom: 8 },
  progressBar: { height: 8, backgroundColor: THEME.surfaceLight, borderRadius: 4 },
  progressFill: { height: 8, backgroundColor: THEME.safe, borderRadius: 4 },
  category: { marginBottom: 16 },
  categoryTitle: { color: THEME.text, fontSize: 16, fontWeight: 'bold', marginBottom: 8 },
  item: { flexDirection: 'row', alignItems: 'center', backgroundColor: THEME.surface, padding: 12, borderRadius: 8, marginBottom: 6, gap: 8 },
  checkbox: { fontSize: 18 },
  itemText: { color: THEME.text, fontSize: 14, flex: 1 },
  itemChecked: { color: THEME.textSecondary, textDecorationLine: 'line-through' },
  essential: { color: THEME.warning, fontSize: 14 },
});
