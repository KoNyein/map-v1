import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TextInput, TouchableOpacity, Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { THEME } from '../utils/colors';

export default function ContactsScreen() {
  const [contacts, setContacts] = useState([]);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [relation, setRelation] = useState('');

  useEffect(() => { loadContacts(); }, []);

  const loadContacts = async () => {
    try {
      const stored = await AsyncStorage.getItem('emergency_contacts');
      if (stored) setContacts(JSON.parse(stored));
    } catch (e) {}
  };

  const saveContacts = async (newContacts) => {
    setContacts(newContacts);
    await AsyncStorage.setItem('emergency_contacts', JSON.stringify(newContacts));
  };

  const addContact = () => {
    if (!name.trim() || !phone.trim()) {
      Alert.alert('Error', 'Name and phone are required');
      return;
    }
    const newContact = {
      id: Date.now().toString(),
      name: name.trim(),
      phone: phone.trim(),
      relation: relation.trim() || 'Emergency',
      isPrimary: contacts.length === 0,
    };
    saveContacts([...contacts, newContact]);
    setName(''); setPhone(''); setRelation('');
    Alert.alert('Added', `${newContact.name} added as emergency contact`);
  };

  const deleteContact = (id) => {
    Alert.alert('Delete', 'Remove this contact?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => saveContacts(contacts.filter(c => c.id !== id)) },
    ]);
  };

  const setPrimary = (id) => {
    saveContacts(contacts.map(c => ({ ...c, isPrimary: c.id === id })));
  };

  return (
    <View style={styles.container}>
      <Text style={styles.header}>👥 Emergency Contacts</Text>

      <View style={styles.inputCard}>
        <TextInput style={styles.input} placeholder="Name" placeholderTextColor={THEME.textSecondary} value={name} onChangeText={setName} />
        <TextInput style={styles.input} placeholder="Phone (+959...)" placeholderTextColor={THEME.textSecondary} value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
        <TextInput style={styles.input} placeholder="Relation (optional)" placeholderTextColor={THEME.textSecondary} value={relation} onChangeText={setRelation} />
        <TouchableOpacity style={styles.addBtn} onPress={addContact}>
          <Text style={styles.addBtnText}>+ Add Contact</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={contacts}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.contactCard}>
            <View style={styles.contactInfo}>
              <Text style={styles.contactName}>{item.name}</Text>
              <Text style={styles.contactPhone}>{item.phone}</Text>
              <Text style={styles.contactRelation}>{item.relation}{item.isPrimary ? ' ★ Primary' : ''}</Text>
            </View>
            <View style={styles.contactActions}>
              {!item.isPrimary && (
                <TouchableOpacity onPress={() => setPrimary(item.id)}>
                  <Text style={styles.primaryBtn}>Set Primary</Text>
                </TouchableOpacity>
              )}
              <TouchableOpacity onPress={() => deleteContact(item.id)}>
                <Text style={styles.deleteBtn}>Delete</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
        ListEmptyComponent={<Text style={styles.empty}>No contacts added yet</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: THEME.background, padding: 16 },
  header: { color: THEME.text, fontSize: 22, fontWeight: 'bold', marginBottom: 16 },
  inputCard: { backgroundColor: THEME.surface, padding: 16, borderRadius: 12, marginBottom: 16 },
  input: { backgroundColor: THEME.surfaceLight, color: THEME.text, padding: 12, borderRadius: 8, marginBottom: 8, fontSize: 14 },
  addBtn: { backgroundColor: THEME.primary, padding: 12, borderRadius: 8, alignItems: 'center' },
  addBtnText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  contactCard: { backgroundColor: THEME.surface, padding: 14, borderRadius: 12, marginBottom: 8, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  contactInfo: { flex: 1 },
  contactName: { color: THEME.text, fontSize: 16, fontWeight: 'bold' },
  contactPhone: { color: THEME.textSecondary, fontSize: 14 },
  contactRelation: { color: THEME.textSecondary, fontSize: 12, marginTop: 2 },
  contactActions: { gap: 8 },
  primaryBtn: { color: THEME.safe, fontSize: 12, fontWeight: '600' },
  deleteBtn: { color: THEME.danger, fontSize: 12, fontWeight: '600' },
  empty: { color: THEME.textSecondary, textAlign: 'center', marginTop: 40 },
});
