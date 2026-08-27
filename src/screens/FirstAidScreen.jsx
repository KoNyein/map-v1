import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { THEME } from '../utils/colors';

const FIRST_AID = [
  { title: ' CPR (နှလုံးရပ်နေလျှင်)', color: '#F44336', steps: ['ပုခုံးနှစ်ဖက်ကို တည့်တည့်တင်ပါ', 'ရင်ဘတ်အလယ်တွင် လက်ဖဝါးထားပါ', 'ရင်ဘတ်ကို 30 ကြိမ် နှိပ်ပါ', 'အသက်ရှူ 2 ကြိမ် ပေးပါ', 'ဆက်လက်လုပ်ဆောင်ပါ'] },
  { title: ' သွေးထွက်ခြင်း', color: '#E91E63', steps: ['ဖိအားပေးပါ (pressure apply)', 'ရှင်းနေသည့်အဝတ်ဖြင့် ဖိပါ', 'သွေးထွက်များပါက bandage စည်းပါ', 'ဒဏ်ရာကို မြှင့်တင်ထားပါ'] },
  { title: ' 🔥 မီးလောင်ဒဏ်ရာ', color: '#FF9800', steps: ['အရည်ပျော်ရည်ကို မိနစ် 10 ခန့် ရေအေးဖြင့် ဆေးပါ', 'ဇွန်းဖြင့် မနှိပ်ပါနဲ့', 'သန့်ရှင်းသည့်အဝတ်ဖြင့် ဖုံးပါ', 'ဆေးရုံသွားပါ'] },
  { title: ' 💀 အစာအိတ်ပိတ်ခြင်း (Choking)', color: '#9C27B0', steps: ['နောက်ကနေ ဝမ်းဗိုက်ကို ဖိပါ', 'လက်သီးဖြင့် ရိုက်ပါ', 'အသက်ရှူပြန်ရန် ကြိုးစားပါ'] },
  { title: ' 🦴 အရိုးကျိုးခြင်း', color: '#3F51B5', steps: ['ရွေ့လျားမှု မပြုပါနဲ့', 'splint ဖြင့် ထိန်းပါ', 'ဒဏ်ရာကို မဖြောင့်ပါနဲ့', 'ဆေးရုံသွားပါ'] },
  { title: ' 🐍 မြွေကိုက်ခြင်း', color: '#795548', steps: ['ငြိမ်သက်နေပါ', 'အဆိပ်ဖြန့်ချိမှုကို နှေးအောင်လုပ်ပါ', 'ဒဏ်ရာကို မစုပ်ပါနဲ့', 'အချိန်ကို မှတ်ထားပါ', 'ဆေးရုံသွားပါ'] },
  { title: ' 🌡️ အပူလွန်ကဲခြင်း', color: '#FF5722', steps: ['အအေးနေရာသို့ ပြောင်းပါ', 'ရေအေးဖြင့် ဆေးပါ', 'ရေများများသောက်ပါ', 'ဆေးရုံသွားပါ'] },
];

export default function FirstAidScreen() {
  return (
    <ScrollView style={styles.container}>
      <Text style={styles.header}>🩹 First Aid - ပထမကုသမှု</Text>
      <Text style={styles.subheader}>အရေးပေါ် ကုသမှု လမ်းညွှန်</Text>
      {FIRST_AID.map((item, i) => (
        <View key={i} style={[styles.card, { borderLeftColor: item.color }]}>
          <Text style={styles.cardTitle}>{item.title}</Text>
          {item.steps.map((step, j) => (
            <View key={j} style={styles.step}>
              <View style={[styles.stepNum, { backgroundColor: item.color }]}>
                <Text style={styles.numText}>{j + 1}</Text>
              </View>
              <Text style={styles.stepText}>{step}</Text>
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
  card: { backgroundColor: THEME.surface, padding: 16, borderRadius: 12, marginBottom: 12, borderLeftWidth: 4 },
  cardTitle: { color: THEME.text, fontSize: 16, fontWeight: 'bold', marginBottom: 10 },
  step: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 6, gap: 8 },
  stepNum: { width: 20, height: 20, borderRadius: 10, justifyContent: 'center', alignItems: 'center', marginTop: 2 },
  numText: { color: '#fff', fontSize: 10, fontWeight: 'bold' },
  stepText: { color: THEME.text, fontSize: 13, flex: 1, lineHeight: 18 },
});
