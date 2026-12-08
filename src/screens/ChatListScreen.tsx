import React, { useState, useCallback } from 'react';
import { View, Text, FlatList, StyleSheet, Image, StatusBar, RefreshControl, TouchableOpacity, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { doc, getDoc, collection, getDocs, query, orderBy, limit } from 'firebase/firestore';
import { db, auth } from '../firebase/config';
import { Colors } from '../theme/colors';

interface Connection {
  id: string;
  displayName: string;
  photoURL: string;
  bio: string;
  lastMessage?: string;
  lastMessageTime?: string;
}

export default function ChatListScreen() {
  const navigation = useNavigation<any>();
  const [friends, setFriends] = useState<Connection[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useFocusEffect(
    useCallback(() => {
      loadConnections();
    }, [])
  );

  const loadConnections = async () => {
    setLoading(true);
    try {
      const myUid = auth.currentUser?.uid;
      if (!myUid) return;

      const myDoc = await getDoc(doc(db, 'users', myUid));
      if (!myDoc.exists()) return;

      const connectionIds = myDoc.data().connections || [];
      
      if (connectionIds.length === 0) {
        setFriends([]);
        setLoading(false);
        return;
      }

      const profiles = await Promise.all(
        connectionIds.map(async (id: string) => {
          const fDoc = await getDoc(doc(db, 'users', id));
          if (fDoc.exists()) {
            const data = fDoc.data();
            
            const chatId = [myUid, id].sort().join('_');
            const msgsRef = collection(db, 'chats', chatId, 'messages');
            const q = query(msgsRef, orderBy('createdAt', 'desc'), limit(1));
            const msgsSnap = await getDocs(q);
            
            let lastMessage = 'Say hello 👋';
            let lastMessageTime = '';
            
            if (!msgsSnap.empty) {
              const msg = msgsSnap.docs[0].data();
              lastMessage = msg.text;
              if (msg.createdAt) {
                const date = msg.createdAt.toDate();
                lastMessageTime = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
              }
            }

            return { id, ...data, lastMessage, lastMessageTime };
          }
          return null;
        })
      );

      setFriends(profiles.filter(Boolean) as Connection[]);
    } catch (e) {
      console.log('Error loading connections:', e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleRefresh = () => {
    setRefreshing(true);
    loadConnections();
  };

  const handleChatPress = (friend: Connection) => {
    navigation.navigate('Conversation', { 
      chatId: friend.id, 
      name: friend.displayName, 
      avatar: friend.photoURL || 'https://i.pravatar.cc/150?img=1', 
      online: true 
    });
  };

  const renderFriend = ({ item }: { item: Connection }) => (
    <TouchableOpacity style={st.row} onPress={() => handleChatPress(item)} activeOpacity={0.7}>
      <View style={st.avatarContainer}>
        <Image source={{ uri: item.photoURL || 'https://i.pravatar.cc/150?img=1' }} style={st.avatar} />
        <View style={st.onlineDot} />
      </View>
      <View style={st.info}>
        <View style={st.nameRow}>
          <Text style={st.name}>{item.displayName || 'User'}</Text>
          {item.lastMessageTime ? <Text style={st.time}>{item.lastMessageTime}</Text> : null}
        </View>
        <Text style={st.lastMessage} numberOfLines={1}>{item.lastMessage}</Text>
      </View>
      <Ionicons name="chevron-forward" size={18} color={Colors.text.tertiary} />
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={st.container} edges={['top', 'bottom']}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.background} />
      
      <View style={st.header}>
        <Text style={st.headerTitle}>Chats</Text>
        <View style={{ flexDirection: 'row', gap: 16 }}>
          <TouchableOpacity onPress={() => navigation.navigate('FriendRequests')}>
            <Ionicons name="flash-outline" size={24} color={Colors.text.primary} />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => navigation.navigate('MainTabs', { screen: 'Discover' })}>
            <Ionicons name="search-outline" size={24} color={Colors.text.primary} />
          </TouchableOpacity>
        </View>
      </View>

      {loading && !refreshing ? (
        <ActivityIndicator size="large" color={Colors.primary} style={{ marginTop: 40 }} />
      ) : (
        <FlatList
          data={friends}
          renderItem={renderFriend}
          keyExtractor={(item) => item.id}
          contentContainerStyle={st.list}
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor={Colors.primary} />}
          ListEmptyComponent={
            <View style={st.emptyContainer}>
              <Ionicons name="chatbubbles-outline" size={64} color={Colors.text.tertiary} />
              <Text style={st.emptyTitle}>No conversations yet</Text>
              <Text style={st.emptySubtitle}>Find people in Discover to start a vibe.</Text>
              <TouchableOpacity 
                style={st.emptyButton} 
                onPress={() => navigation.navigate('MainTabs', { screen: 'Discover' })}
              >
                <Text style={st.emptyButtonText}>Find People</Text>
              </TouchableOpacity>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
}

const st = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, paddingTop: 12, paddingBottom: 12, borderBottomWidth: 0.5, borderBottomColor: Colors.border },
  headerTitle: { color: Colors.text.primary, fontSize: 28, fontWeight: '700' },
  list: { paddingVertical: 8 },
  row: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 14, gap: 14 },
  avatarContainer: { position: 'relative' },
  avatar: { width: 56, height: 56, borderRadius: 28 },
  onlineDot: { position: 'absolute', bottom: 0, right: 0, width: 14, height: 14, borderRadius: 7, backgroundColor: Colors.online, borderWidth: 2, borderColor: Colors.background },
  info: { flex: 1 },
  nameRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  name: { color: Colors.text.primary, fontSize: 16, fontWeight: '600' },
  time: { color: Colors.text.tertiary, fontSize: 12 },
  lastMessage: { color: Colors.text.tertiary, fontSize: 14 },
  emptyContainer: { alignItems: 'center', paddingTop: 100, paddingHorizontal: 40 },
  emptyTitle: { color: Colors.text.primary, fontSize: 18, fontWeight: '700', marginTop: 16, marginBottom: 8 },
  emptySubtitle: { color: Colors.text.secondary, fontSize: 14, textAlign: 'center', marginBottom: 20 },
  emptyButton: { backgroundColor: Colors.primary, paddingHorizontal: 24, paddingVertical: 12, borderRadius: 24 },
  emptyButtonText: { color: '#FFF', fontSize: 15, fontWeight: '600' },
});