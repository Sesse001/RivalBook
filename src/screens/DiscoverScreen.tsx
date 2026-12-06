import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, FlatList, RefreshControl, Image, TextInput, Platform, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { Colors } from '../theme/colors';
import { db, auth } from '../firebase/config';
import { collection, getDocs, query, where } from 'firebase/firestore';

export default function DiscoverScreen() {
  const navigation = useNavigation<any>();
  const [search, setSearch] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const loadUsers = async () => {
    setLoading(true);
    try {
      const q = query(collection(db, 'users'));
      const snap = await getDocs(q);
      
      const realUsers = snap.docs
        .map(d => ({ id: d.id, ...d.data() }))
        .filter((u: any) => u.id !== auth.currentUser?.uid); // Don't show yourself
        
      setUsers(realUsers);
    } catch (e) {
      console.log('Error loading users:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const handleRefresh = useCallback(() => { 
    setRefreshing(true); 
    loadUsers();
    setTimeout(() => setRefreshing(false), 1000); 
  }, []);

  const q = search.toLowerCase().trim();
  const filteredUsers = q 
    ? users.filter(u => (u.displayName || '').toLowerCase().includes(q)) 
    : users;

  const handleUserPress = (userId: string) => {
    navigation.navigate('UserProfile', { userId });
  };

  const renderHeader = () => (
    <View>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Discover</Text>
        <Text style={styles.headerSubtitle}>Find your people</Text>
      </View>

      <View style={styles.pulseRow}>
        <Text style={styles.pulseText}>🌙 {users.length} people exploring quiet spaces right now</Text>
      </View>

      <View style={styles.searchContainer}>
        <Ionicons name="search" size={20} color={Colors.text.tertiary} />
        <TextInput 
          style={styles.searchInput} 
          value={search} 
          onChangeText={setSearch} 
          placeholder="Search people by name..." 
          placeholderTextColor={Colors.text.tertiary} 
          autoCorrect={false} 
        />
        {search !== '' && (
          <TouchableOpacity onPress={() => setSearch('')}>
            <Ionicons name="close-circle" size={20} color={Colors.text.tertiary} />
          </TouchableOpacity>
        )}
      </View>

      <Text style={styles.sectionTitle}>People on RivalBook</Text>
    </View>
  );

  const renderUser = ({ item }: { item: any }) => (
    <TouchableOpacity style={styles.userRow} onPress={() => handleUserPress(item.id)} activeOpacity={0.7}>
      <Image source={{ uri: item.photoURL || 'https://i.pravatar.cc/150?img=1' }} style={styles.avatar} />
      <View style={styles.userInfo}>
        <Text style={styles.userName}>{item.displayName || 'User'}</Text>
        <Text style={styles.userBio} numberOfLines={1}>{item.bio || 'Just joined RivalBook'}</Text>
      </View>
      <Ionicons name="chatbubble-outline" size={20} color={Colors.primary} />
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <FlatList
        data={filteredUsers}
        renderItem={renderUser}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={renderHeader}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContainer}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor={Colors.primary} colors={[Colors.primary]} />}
        ListEmptyComponent={
          !loading ? (
            <View style={styles.emptyContainer}>
              <Ionicons name="people-outline" size={64} color={Colors.text.tertiary} />
              <Text style={styles.emptyTitle}>No one here yet</Text>
              <Text style={styles.emptySubtitle}>
                {search ? `No users match "${search}".` : 'Invite your friends to join RivalBook!'}
              </Text>
            </View>
          ) : (
            <ActivityIndicator size="large" color={Colors.primary} style={{ marginTop: 20 }} />
          )
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  listContainer: { paddingBottom: 30 },
  header: { paddingTop: 20, paddingHorizontal: 16, paddingBottom: 4 },
  headerTitle: { color: Colors.text.primary, fontSize: 28, fontWeight: '700' },
  headerSubtitle: { color: Colors.text.quaternary, fontSize: 13, marginTop: 6 },
  pulseRow: { marginHorizontal: 16, marginTop: 8, paddingVertical: 8, paddingHorizontal: 14, backgroundColor: Colors.card, borderRadius: 12, borderWidth: 0.5, borderColor: Colors.border },
  pulseText: { color: Colors.text.secondary, fontSize: 12, fontStyle: 'italic' },
  searchContainer: { flexDirection: 'row', alignItems: 'center', marginHorizontal: 16, marginTop: 10, backgroundColor: Colors.card, borderRadius: 14, paddingHorizontal: 14, paddingVertical: Platform.OS === 'ios' ? 12 : 8, gap: 8, borderWidth: 0.5, borderColor: Colors.border },
  searchInput: { flex: 1, color: Colors.text.primary, fontSize: 16, padding: 0 },
  sectionTitle: { color: Colors.text.primary, fontSize: 17, fontWeight: '700', marginHorizontal: 16, marginTop: 24, marginBottom: 12 },
  userRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, paddingHorizontal: 16, gap: 12, borderBottomWidth: 0.5, borderBottomColor: Colors.border },
  avatar: { width: 50, height: 50, borderRadius: 25 },
  userInfo: { flex: 1 },
  userName: { color: Colors.text.primary, fontSize: 16, fontWeight: '600', marginBottom: 2 },
  userBio: { color: Colors.text.quaternary, fontSize: 13 },
  emptyContainer: { alignItems: 'center', paddingTop: 80, paddingHorizontal: 40 },
  emptyTitle: { color: Colors.text.primary, fontSize: 18, fontWeight: '700', marginTop: 16, marginBottom: 8 },
  emptySubtitle: { color: Colors.text.secondary, fontSize: 14, textAlign: 'center', lineHeight: 20 },
});