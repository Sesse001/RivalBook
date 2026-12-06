import React, { useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, StatusBar, TouchableOpacity, FlatList, TextInput, Image, Platform, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { Colors } from '../theme/colors';

const ALL_SUGGESTIONS = [
  { id: 's1', name: 'Emma Watson', avatar: 'https://i.pravatar.cc/150?img=32', subtext: 'You may know', category: 'nearby' },
  { id: 's2', name: 'Chris Evans', avatar: 'https://i.pravatar.cc/150?img=12', subtext: 'You may know', category: 'interests' },
  { id: 's3', name: 'Zendaya', avatar: 'https://i.pravatar.cc/150?img=25', subtext: 'You may know', category: 'all' },
  { id: 's4', name: 'Tom Holland', avatar: 'https://i.pravatar.cc/150?img=28', subtext: 'You may know', category: 'nearby' },
  { id: 's5', name: 'Billie Eilish', avatar: 'https://i.pravatar.cc/150?img=40', subtext: 'You may know', category: 'interests' },
  { id: 's6', name: 'Timothée', avatar: 'https://i.pravatar.cc/150?img=44', subtext: 'You may know', category: 'all' },
  { id: 's7', name: 'Ariana', avatar: 'https://i.pravatar.cc/150?img=48', subtext: 'You may know', category: 'nearby' },
  { id: 's8', name: 'Dwayne', avatar: 'https://i.pravatar.cc/150?img=52', subtext: 'You may know', category: 'interests' },
];

type Category = 'all' | 'nearby' | 'interests';
const CATEGORIES: { key: Category; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'nearby', label: 'Near You' },
  { key: 'interests', label: 'Same Interests' },
];

export default function SuggestionsListScreen() {
  const navigation = useNavigation<any>();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<Category>('all');
  const [pending, setPending] = useState<Record<string, boolean>>({});

  const filtered = ALL_SUGGESTIONS.filter(s => {
    const matchSearch = search.trim() ? s.name.toLowerCase().includes(search.toLowerCase()) : true;
    const matchCat = category === 'all' || s.category === category;
    return matchSearch && matchCat;
  });

  const handleAdd = (s: typeof ALL_SUGGESTIONS[0]) => {
    if (pending[s.id]) return;
    setPending(prev => ({ ...prev, [s.id]: true }));
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.background} />
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color={Colors.text.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Suggestions</Text>
        <View style={{ width: 40 }} />
      </View>
      <View style={styles.searchRow}>
        <Ionicons name="search" size={18} color={Colors.text.tertiary} />
        <TextInput style={styles.searchInput} value={search} onChangeText={setSearch} placeholder="Search people..." placeholderTextColor={Colors.text.tertiary} />
        {search !== '' && <TouchableOpacity onPress={() => setSearch('')}><Ionicons name="close-circle" size={18} color={Colors.text.tertiary} /></TouchableOpacity>}
      </View>
      {/* Category chips — now in a wrapping row, tight spacing */}
      <View style={styles.catRow}>
        {CATEGORIES.map(c => (
          <TouchableOpacity key={c.key} style={[styles.catChip, category === c.key && styles.catChipOn]} onPress={() => setCategory(c.key)}>
            <Text style={[styles.catText, category === c.key && styles.catTextOn]}>{c.label}</Text>
          </TouchableOpacity>
        ))}
      </View>
      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => {
          const isPending = pending[item.id];
          return (
            <TouchableOpacity style={styles.row} onPress={() => navigation.navigate('UserProfile', { userId: item.id })}>
              <Image source={{ uri: item.avatar }} style={styles.avatar} />
              <View style={styles.info}>
                <Text style={styles.name}>{item.name}</Text>
                <Text style={styles.subtext}>{isPending ? 'Request sent ✨' : item.subtext}</Text>
              </View>
              <TouchableOpacity
                style={[styles.addBtn, isPending && styles.addBtnPending]}
                onPress={() => handleAdd(item)}
                disabled={isPending}
              >
                <Ionicons name={isPending ? 'time-outline' : 'person-add'} size={18} color={isPending ? Colors.text.quaternary : Colors.primary} />
                <Text style={[styles.addText, isPending && styles.addTextPending]}>{isPending ? 'Pending' : 'Add'}</Text>
              </TouchableOpacity>
            </TouchableOpacity>
          );
        }}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={<View style={styles.empty}><Ionicons name="people-outline" size={48} color={Colors.text.tertiary} /><Text style={styles.emptyText}>No suggestions found</Text></View>}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 0.5, borderBottomColor: Colors.border },
  backBtn: { padding: 8 },
  headerTitle: { color: Colors.text.primary, fontSize: 20, fontWeight: '700' },
  searchRow: { flexDirection: 'row', alignItems: 'center', marginHorizontal: 16, marginTop: 12, marginBottom: 8, backgroundColor: Colors.card, borderRadius: 14, paddingHorizontal: 14, paddingVertical: Platform.OS === 'ios' ? 12 : 8, gap: 8 },
  searchInput: { flex: 1, color: Colors.text.primary, fontSize: 15, padding: 0 },
  // Category row — wraps naturally, tight
  catRow: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 16, marginBottom: 4, gap: 6 },
  catChip: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 18, backgroundColor: Colors.card, borderWidth: 0.5, borderColor: Colors.border },
  catChipOn: { backgroundColor: Colors.primary },
  catText: { color: Colors.text.secondary, fontSize: 13, fontWeight: '500' },
  catTextOn: { color: '#FFFFFF', fontWeight: '600' },
  // List — tight top padding so items sit right under chips
  listContent: { paddingHorizontal: 16, paddingTop: 8, paddingBottom: 24 },
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, gap: 12 },
  avatar: { width: 48, height: 48, borderRadius: 24 },
  info: { flex: 1 },
  name: { color: Colors.text.primary, fontSize: 16, fontWeight: '500' },
  subtext: { color: Colors.text.tertiary, fontSize: 13, marginTop: 2 },
  addBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: Colors.card, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20 },
  addBtnPending: { opacity: 0.6 },
  addText: { color: Colors.primary, fontSize: 13, fontWeight: '500' },
  addTextPending: { color: Colors.text.quaternary },
  empty: { alignItems: 'center', marginTop: 80 },
  emptyText: { color: Colors.text.tertiary, fontSize: 14, marginTop: 12 },
});