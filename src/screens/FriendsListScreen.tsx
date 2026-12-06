import React, { useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, StatusBar, TouchableOpacity, FlatList, TextInput, Platform, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { Colors } from '../theme/colors';

const ALL_FRIENDS = [
  { id: 'f1', name: 'Alex', avatar: 'https://i.pravatar.cc/150?img=2', online: true, subtext: 'Active now' },
  { id: 'f2', name: 'Jordan', avatar: 'https://i.pravatar.cc/150?img=3', online: false, subtext: 'Last seen 2h ago' },
  { id: 'f3', name: 'Sam', avatar: 'https://i.pravatar.cc/150?img=4', online: true, subtext: 'Active now' },
  { id: 'f4', name: 'Taylor', avatar: 'https://i.pravatar.cc/150?img=5', online: false, subtext: 'Last seen yesterday' },
  { id: 'f5', name: 'Morgan', avatar: 'https://i.pravatar.cc/150?img=6', online: true, subtext: 'Active now' },
  { id: 'f6', name: 'Casey', avatar: 'https://i.pravatar.cc/150?img=7', online: false, subtext: 'Last seen 3h ago' },
  { id: 'f7', name: 'Riley', avatar: 'https://i.pravatar.cc/150?img=9', online: true, subtext: 'Active now' },
  { id: 'f8', name: 'Quinn', avatar: 'https://i.pravatar.cc/150?img=10', online: false, subtext: 'Last seen 1d ago' },
  { id: 'f9', name: 'Dakota', avatar: 'https://i.pravatar.cc/150?img=17', online: true, subtext: 'Active now' },
  { id: 'f10', name: 'Finley', avatar: 'https://i.pravatar.cc/150?img=18', online: false, subtext: 'Last seen 5h ago' },
];

export default function FriendsListScreen() {
  const navigation = useNavigation<any>();
  const [search, setSearch] = useState('');
  const [friends, setFriends] = useState(ALL_FRIENDS);

  const filtered = search.trim() ? friends.filter(f => f.name.toLowerCase().includes(search.toLowerCase())) : friends;

  const handleRemove = (friend: typeof ALL_FRIENDS[0]) => {
    Alert.alert('💔 Remove Friend?', `Remove ${friend.name} from your friends?`, [
      { text: 'Keep', style: 'cancel' },
      { text: 'Remove', style: 'destructive', onPress: () => setFriends(prev => prev.filter(f => f.id !== friend.id)) },
    ]);
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.background} />
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color={Colors.text.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>All Friends</Text>
        <View style={{ width: 40 }} />
      </View>
      <View style={styles.searchRow}>
        <Ionicons name="search" size={18} color={Colors.text.tertiary} />
        <TextInput style={styles.searchInput} value={search} onChangeText={setSearch} placeholder="Search friends..." placeholderTextColor={Colors.text.tertiary} />
        {search !== '' && <TouchableOpacity onPress={() => setSearch('')}><Ionicons name="close-circle" size={18} color={Colors.text.tertiary} /></TouchableOpacity>}
      </View>
      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <TouchableOpacity style={styles.friendRow} onPress={() => navigation.navigate('UserProfile', { userId: item.id })} onLongPress={() => handleRemove(item)}>
            <Image source={{ uri: item.avatar }} style={styles.avatar} />
            {item.online && <View style={styles.onlineDot} />}
            <View style={styles.info}>
              <Text style={styles.name}>{item.name}</Text>
              <Text style={styles.subtext}>{item.subtext}</Text>
            </View>
            <TouchableOpacity onPress={() => navigation.navigate('Conversation', { chatId: item.id, name: item.name, avatar: item.avatar, online: item.online })}>
              <Ionicons name="chatbubble-outline" size={20} color={Colors.primary} />
            </TouchableOpacity>
          </TouchableOpacity>
        )}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={<View style={styles.empty}><Ionicons name="people-outline" size={48} color={Colors.text.tertiary} /><Text style={styles.emptyText}>No friends found</Text></View>}
      />
    </SafeAreaView>
  );
}

import { Image } from 'react-native';

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 0.5, borderBottomColor: Colors.border },
  backBtn: { padding: 8 },
  headerTitle: { color: Colors.text.primary, fontSize: 20, fontWeight: '700' },
  searchRow: { flexDirection: 'row', alignItems: 'center', marginHorizontal: 16, marginVertical: 12, backgroundColor: Colors.card, borderRadius: 14, paddingHorizontal: 14, paddingVertical: Platform.OS === 'ios' ? 12 : 8, gap: 8 },
  searchInput: { flex: 1, color: Colors.text.primary, fontSize: 15, padding: 0 },
  listContent: { paddingHorizontal: 16, paddingBottom: 24 },
  friendRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, gap: 12 },
  avatar: { width: 48, height: 48, borderRadius: 24 },
  onlineDot: { position: 'absolute', bottom: 0, left: 44, width: 12, height: 12, borderRadius: 6, backgroundColor: Colors.online, borderWidth: 2, borderColor: Colors.background },
  info: { flex: 1 },
  name: { color: Colors.text.primary, fontSize: 16, fontWeight: '500' },
  subtext: { color: Colors.text.tertiary, fontSize: 13, marginTop: 2 },
  empty: { alignItems: 'center', marginTop: 80 },
  emptyText: { color: Colors.text.tertiary, fontSize: 14, marginTop: 12 },
});