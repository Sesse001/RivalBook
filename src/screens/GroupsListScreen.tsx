import React, { useState, useRef, useEffect } from 'react';
import { View, Text, StyleSheet, SafeAreaView, StatusBar, TouchableOpacity, FlatList, TextInput, Animated, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { Colors } from '../theme/colors';

const ALL_GROUPS = [
  { id: 'pg1', emoji: '🌙', title: 'Late Night Thoughts', subtitle: 'Deep conversations after dark', members: 234, online: 12, tags: ['deep', 'night', 'talk'], category: 'interests', ageRestricted: false },
  { id: 'pg2', emoji: '🎧', title: 'Music Vibes', subtitle: 'Share what you\'re listening to', members: 567, online: 28, tags: ['music', 'playlist', 'vibes'], category: 'interests', ageRestricted: false },
  { id: 'pg3', emoji: '💭', title: 'Deep Talk', subtitle: 'Philosophy, feelings, and real conversations', members: 189, online: 8, tags: ['philosophy', 'feelings', 'real'], category: 'interests', ageRestricted: false },
  { id: 'pg4', emoji: '😂', title: 'Meme Lounge', subtitle: 'Funny moments and viral content', members: 892, online: 45, tags: ['funny', 'memes', 'humor'], category: 'all', ageRestricted: false },
  { id: 'pg5', emoji: '📚', title: 'Book Nook', subtitle: 'For readers and storytellers', members: 156, online: 6, tags: ['books', 'reading', 'stories'], category: 'interests', ageRestricted: false },
  { id: 'pg6', emoji: '🎮', title: 'Gaming Zone', subtitle: 'Talk about games, find teammates', members: 423, online: 19, tags: ['gaming', 'esports', 'play'], category: 'interests', ageRestricted: false },
  { id: 'pg7', emoji: '🧘', title: 'Mindful Space', subtitle: 'Meditation, wellness, and calm', members: 98, online: 4, tags: ['meditation', 'wellness', 'calm'], category: 'nearby', ageRestricted: false },
  { id: 'pg8', emoji: '✍️', title: 'Creative Corner', subtitle: 'Art, writing, and inspiration', members: 210, online: 11, tags: ['art', 'writing', 'creative'], category: 'interests', ageRestricted: false },
  { id: 'pg9', emoji: '🔞', title: 'After Dark', subtitle: '18+ late night conversations', members: 345, online: 22, tags: ['adult', 'night', '18plus'], category: 'all', ageRestricted: true },
];

type Category = 'all' | 'nearby' | 'interests';

const CATEGORIES: { key: Category; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'nearby', label: 'Near You' },
  { key: 'interests', label: 'Your Interests' },
];

export default function GroupsListScreen() {
  const navigation = useNavigation<any>();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<Category>('all');
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, { toValue: 1, duration: 300, useNativeDriver: true }).start();
  }, []);

  const filtered = ALL_GROUPS.filter(g => {
    const matchesSearch = search.trim() ? g.title.toLowerCase().includes(search.toLowerCase()) || g.tags.some(t => t.includes(search.toLowerCase())) : true;
    const matchesCategory = category === 'all' ? true : g.category === category;
    return matchesSearch && matchesCategory;
  });

  const handleGroupPress = (group: typeof ALL_GROUPS[0]) => {
    navigation.navigate('GroupChat', { groupId: group.id, groupName: group.title, groupEmoji: group.emoji });
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.background} />
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={Colors.text.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Public Groups</Text>
        <TouchableOpacity onPress={() => navigation.navigate('CreateGroup')} style={styles.createBtn}>
          <Ionicons name="add" size={24} color={Colors.primary} />
        </TouchableOpacity>
      </View>

      <View style={styles.searchContainer}>
        <Ionicons name="search" size={18} color={Colors.text.tertiary} />
        <TextInput style={styles.searchInput} value={search} onChangeText={setSearch} placeholder="Search groups..." placeholderTextColor={Colors.text.tertiary} />
        {search !== '' && (
          <TouchableOpacity onPress={() => setSearch('')}>
            <Ionicons name="close-circle" size={18} color={Colors.text.tertiary} />
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.categoryRow}>
        {CATEGORIES.map(cat => (
          <TouchableOpacity
            key={cat.key}
            style={[styles.categoryChip, category === cat.key && styles.categoryChipActive]}
            onPress={() => setCategory(cat.key)}
          >
            <Text style={[styles.categoryText, category === cat.key && styles.categoryTextActive]}>{cat.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <FlatList
        data={filtered}
        renderItem={({ item }) => (
          <TouchableOpacity style={styles.groupCard} activeOpacity={0.7} onPress={() => handleGroupPress(item)}>
            <Text style={styles.groupEmoji}>{item.emoji}</Text>
            <View style={styles.groupInfo}>
              <View style={styles.groupNameRow}>
                <Text style={styles.groupName}>{item.title}</Text>
                {item.ageRestricted && <Text style={styles.ageBadge}>18+</Text>}
              </View>
              <Text style={styles.groupDesc} numberOfLines={1}>{item.subtitle}</Text>
              <View style={styles.groupMeta}>
                <View style={styles.metaItem}>
                  <Ionicons name="people-outline" size={11} color={Colors.text.quaternary} />
                  <Text style={styles.metaText}>{item.members}</Text>
                </View>
                <View style={styles.metaItem}>
                  <View style={styles.onlineDot} />
                  <Text style={styles.metaText}>{item.online} online</Text>
                </View>
              </View>
            </View>
            <Ionicons name="chevron-forward" size={18} color={Colors.text.tertiary} />
          </TouchableOpacity>
        )}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="moon-outline" size={48} color={Colors.text.tertiary} />
            <Text style={styles.emptyText}>No groups here yet</Text>
            <Text style={styles.emptySub}>The right room will find you 🌙</Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 0.5, borderBottomColor: Colors.border },
  backButton: { padding: 8 },
  headerTitle: { color: Colors.text.primary, fontSize: 20, fontWeight: '700' },
  createBtn: { padding: 8 },
  searchContainer: { flexDirection: 'row', alignItems: 'center', marginHorizontal: 16, marginVertical: 12, backgroundColor: Colors.card, borderRadius: 14, paddingHorizontal: 14, paddingVertical: Platform.OS === 'ios' ? 12 : 8, gap: 8 },
  searchInput: { flex: 1, color: Colors.text.primary, fontSize: 15, padding: 0 },
  categoryRow: { flexDirection: 'row', paddingHorizontal: 16, marginBottom: 12, gap: 8 },
  categoryChip: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, backgroundColor: Colors.card, borderWidth: 0.5, borderColor: Colors.border },
  categoryChipActive: { backgroundColor: Colors.primary },
  categoryText: { color: Colors.text.secondary, fontSize: 13, fontWeight: '500' },
  categoryTextActive: { color: '#FFFFFF', fontWeight: '600' },
  listContent: { paddingHorizontal: 16, paddingBottom: 24 },
  groupCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.card, borderRadius: 16, padding: 14, marginBottom: 8, borderWidth: 0.5, borderColor: Colors.border },
  groupEmoji: { fontSize: 32, marginRight: 14 },
  groupInfo: { flex: 1 },
  groupNameRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 2 },
  groupName: { color: Colors.text.primary, fontSize: 15, fontWeight: '600' },
  ageBadge: { color: Colors.gold, fontSize: 10, fontWeight: '700', backgroundColor: Colors.gold + '20', paddingHorizontal: 6, paddingVertical: 1, borderRadius: 4 },
  groupDesc: { color: Colors.text.secondary, fontSize: 12, marginBottom: 6 },
  groupMeta: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  metaText: { color: Colors.text.quaternary, fontSize: 11 },
  onlineDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: Colors.online },
  empty: { alignItems: 'center', marginTop: 80 },
  emptyText: { color: Colors.text.primary, fontSize: 16, fontWeight: '600', marginTop: 12 },
  emptySub: { color: Colors.text.tertiary, fontSize: 13, marginTop: 6, fontStyle: 'italic' },
});