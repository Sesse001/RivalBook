import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, Image, TouchableOpacity, ActivityIndicator, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { doc, getDoc } from 'firebase/firestore';
import { db, auth } from '../firebase/config';
import { acceptVibeRequest, cancelVibeRequest } from '../services/userService';
import { Colors } from '../theme/colors';
import Toast, { ToastType } from '../components/Toast';

interface RequestUser {
  id: string;
  displayName: string;
  photoURL: string;
  bio: string;
}

export default function FriendRequestsScreen() {
  const navigation = useNavigation<any>();
  const [requests, setRequests] = useState<RequestUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [toastVisible, setToastVisible] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [toastType, setToastType] = useState<ToastType>('info');

  const showToast = (message: string, type: ToastType = 'info') => {
    setToastMessage(message);
    setToastType(type);
    setToastVisible(true);
  };

  useFocusEffect(
    useCallback(() => {
      loadRequests();
    }, [])
  );

  const loadRequests = async () => {
    setLoading(true);
    try {
      const myUid = auth.currentUser?.uid;
      if (!myUid) return;

      const myDoc = await getDoc(doc(db, 'users', myUid));
      if (!myDoc.exists()) return;

      const requestIds = myDoc.data().pendingVibes || [];

      if (requestIds.length === 0) {
        setRequests([]);
        setLoading(false);
        return;
      }

      const users = await Promise.all(
        requestIds.map(async (id: string) => {
          const uDoc = await getDoc(doc(db, 'users', id));
          if (uDoc.exists()) {
            return { id, ...uDoc.data() } as RequestUser;
          }
          return null;
        })
      );

      setRequests(users.filter(Boolean) as RequestUser[]);
    } catch (e) {
      console.log('Error loading requests:', e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleAccept = async (requesterId: string, name: string) => {
    setRequests(prev => prev.filter(r => r.id !== requesterId));
    showToast(`You are now connected with ${name}!`, 'success');
    await acceptVibeRequest(requesterId);
  };

  const handleReject = async (requesterId: string) => {
    setRequests(prev => prev.filter(r => r.id !== requesterId));
    showToast('Vibe request declined', 'info');
    await cancelVibeRequest(requesterId);
  };

  const handleRefresh = () => {
    setRefreshing(true);
    loadRequests();
  };

  const renderRequest = ({ item }: { item: RequestUser }) => (
    <View style={st.card}>
      <TouchableOpacity 
        style={st.userInfo} 
        onPress={() => navigation.navigate('UserProfile', { userId: item.id })}
      >
        <Image source={{ uri: item.photoURL || 'https://i.pravatar.cc/150?img=1' }} style={st.avatar} />
        <View style={st.textContainer}>
          <Text style={st.name}>{item.displayName || 'User'}</Text>
          <Text style={st.bio} numberOfLines={1}>{item.bio || 'Wants to connect with you'}</Text>
        </View>
      </TouchableOpacity>

      <View style={st.actions}>
        <TouchableOpacity style={st.acceptBtn} onPress={() => handleAccept(item.id, item.displayName)}>
          <Ionicons name="checkmark" size={20} color="#FFF" />
        </TouchableOpacity>
        <TouchableOpacity style={st.rejectBtn} onPress={() => handleReject(item.id)}>
          <Ionicons name="close" size={20} color={Colors.text.primary} />
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={st.container} edges={['top', 'bottom']}>
      <Toast visible={toastVisible} message={toastMessage} type={toastType} onHide={() => setToastVisible(false)} />

      <View style={st.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={st.backBtn}>
          <Ionicons name="arrow-back" size={24} color={Colors.text.primary} />
        </TouchableOpacity>
        <Text style={st.headerTitle}>Vibe Requests</Text>
        <View style={{ width: 32 }} />
      </View>

      {loading && !refreshing ? (
        <ActivityIndicator size="large" color={Colors.primary} style={{ marginTop: 40 }} />
      ) : (
        <FlatList
          data={requests}
          renderItem={renderRequest}
          keyExtractor={(item) => item.id}
          contentContainerStyle={st.list}
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor={Colors.primary} />}
          ListEmptyComponent={
            <View style={st.emptyContainer}>
              <Ionicons name="flash-outline" size={64} color={Colors.text.tertiary} />
              <Text style={st.emptyTitle}>No pending vibes</Text>
              <Text style={st.emptySub}>When someone sends you a Vibe, it will show up here.</Text>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
}

const st = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 16, borderBottomWidth: 0.5, borderBottomColor: Colors.border },
  backBtn: { padding: 4 },
  headerTitle: { color: Colors.text.primary, fontSize: 18, fontWeight: '700' },
  list: { padding: 16, gap: 12 },
  card: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.card, padding: 16, borderRadius: 16, borderWidth: 0.5, borderColor: Colors.border },
  userInfo: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12 },
  avatar: { width: 48, height: 48, borderRadius: 24 },
  textContainer: { flex: 1 },
  name: { color: Colors.text.primary, fontSize: 16, fontWeight: '600' },
  bio: { color: Colors.text.tertiary, fontSize: 13, marginTop: 2 },
  actions: { flexDirection: 'row', gap: 8 },
  acceptBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: Colors.primary, justifyContent: 'center', alignItems: 'center' },
  rejectBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: Colors.card, borderWidth: 1, borderColor: Colors.border, justifyContent: 'center', alignItems: 'center' },
  emptyContainer: { alignItems: 'center', paddingTop: 80, paddingHorizontal: 40 },
  emptyTitle: { color: Colors.text.primary, fontSize: 18, fontWeight: '700', marginTop: 16, marginBottom: 8 },
  emptySub: { color: Colors.text.secondary, fontSize: 14, textAlign: 'center' },
});