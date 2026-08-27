import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { THEME } from '../utils/colors';
import { earthquakeGuide, floodGuide, cycloneGuide, wildfireGuide, volcanoGuide, tsunamiGuide, droughtGuide } from '../guides/data/guides';

const guides = {
  earthquake: earthquakeGuide,
  flood: floodGuide,
  cyclone: cycloneGuide,
  wildfire: wildfireGuide,
  volcano: volcanoGuide,
  tsunami: tsunamiGuide,
  drought: droughtGuide,
};

export default function GuideDetailScreen({ route }) {
  const { guideId, guideTitle } = route.params || {};
  const guide = guides[guideId];

  if (!guide) {
    return (
      <View style={styles.container}>
        <Text style={styles.empty}>Guide not found</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.header}>{guide.icon} {guide.title}</Text>
      <Text style={styles.subheader}>{guide.subtitle}</Text>

      {['before', 'during', 'after'].map((phase) => {
        const section = guide.sections[phase];
        if (!section) return null;
        const phaseColors = { before: '#FF9800', during: '#F44336', after: '#4CAF50' };
        const phaseLabels = { before: 'မတိုင်ခင်', during: 'ဖြစ်နေချိန်', after: 'ပြီးနောက်' };
        return (
          <View key={phase} style={styles.section}>
            <View style={[styles.phaseHeader, { backgroundColor: phaseColors[phase] + '20', borderLeftColor: phaseColors[phase] }]}>
              <Text style={[styles.phaseTitle, { color: phaseColors[phase] }]}>
                {phaseLabels[phase]} - {section.title}
              </Text>
            </View>
            {section.steps.map((step, i) => (
              <View key={i} style={styles.step}>
                <View style={[styles.stepNumber, { backgroundColor: phaseColors[phase] }]}>
                  <Text style={styles.stepNum}>{i + 1}</Text>
                </View>
                <Text style={styles.stepText}>{step}</Text>
              </View>
            ))}
          </View>
        );
      })}

      {guide.emergencyNumbers && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>📞 Emergency Numbers</Text>
          {guide.emergencyNumbers.map((num, i) => (
            <Text key={i} style={styles.number}>{num}</Text>
          ))}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: THEME.background, padding: 16 },
  header: { color: THEME.text, fontSize: 24, fontWeight: 'bold', marginBottom: 4 },
  subheader: { color: THEME.textSecondary, fontSize: 14, marginBottom: 16 },
  section: { marginBottom: 20 },
  phaseHeader: { padding: 12, borderRadius: 8, borderLeftWidth: 4, marginBottom: 10 },
  phaseTitle: { fontSize: 16, fontWeight: 'bold' },
  step: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 8, gap: 10 },
  stepNumber: { width: 24, height: 24, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginTop: 2 },
  stepNum: { color: '#fff', fontSize: 12, fontWeight: 'bold' },
  stepText: { color: THEME.text, fontSize: 14, flex: 1, lineHeight: 20 },
  sectionTitle: { color: THEME.text, fontSize: 18, fontWeight: 'bold', marginBottom: 8 },
  number: { color: THEME.primary, fontSize: 16, marginBottom: 4 },
  empty: { color: THEME.textSecondary, textAlign: 'center', marginTop: 40 },
});
