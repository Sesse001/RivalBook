import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, TextInput, KeyboardAvoidingView, Platform, FlatList, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { collection, query, orderBy, onSnapshot, addDoc, serverTimestamp, doc, updateDoc, increment } from 'firebase/firestore';
import { db, auth } from '../firebase/config';
import { Colors } from '../theme/colors';

const formatTime = (timestamp: any) => {
  if (!timestamp) return 'Just now';
  const date = timestamp.toDate();
  const now = new Date();
  const diffMin = Math.floor((now.getTime() - date.getTime()) / 60000);
  if (diffMin < 1) return 'Just now';
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHrs = Math.floor(diffMin / 60);
  if (diffHrs < 24) return `${diffHrs}h ago`;
  return `${Math.floor(diffHrs / 24)}d ago`;
};

export default function CommentsScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { postId, postUser, postContent } = route.params;

  const [comments, setComments] = useState<any[]>([]);
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!postId) return;

    const q = query(
      collection(db, 'posts', postId, 'comments'),
      orderBy('createdAt', 'asc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setComments(data);
    });

    return () => unsubscribe();
  }, [postId]);

  const handleAddComment = async () => {
    if (!newComment.trim() || !auth.currentUser) return;

    setLoading(true);
    try {
      const userDoc = await import('firebase/firestore').then(m => m.getDoc(m.doc(db, 'users', auth.currentUser!.uid)));
      const userData = userDoc.exists() ? userDoc.data() : {};

      await addDoc(collection(db, 'posts', postId, 'comments'), {
        text: newComment.trim(),
        userId: auth.currentUser.uid,
        userDisplayName: userData.displayName || 'User',
        userAvatar: userData.photoURL || '',
        createdAt: serverTimestamp(),
      });

      // Update comment count on the post
      await updateDoc(doc(db, 'posts', postId), {
        commentCount: increment(1)
      });

      setNewComment('');
    } catch (error) {
      console.log('Error adding comment:', error);
    } finally {
      setLoading(false);
    }
  };

  const renderComment = ({ item }: { item: any }) => (
    <View style={st.commentRow}>
      <Image source={{ uri: item.userAvatar || 'https://i.pravatar.cc/150?img=1' }} style={st.avatar} />
      <View style={st.commentBody}>
        <View style={st.commentHeader}>
          <Text style={st.name}>{item.userDisplayName}</Text>
          <Text style={st.time}>{formatTime(item.createdAt)}</Text>
        </View>
        <Text style={st.text}>{item.text}</Text>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={st.container} edges={['top', 'bottom']}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        
        <View style={st.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={st.backBtn}>
            <Ionicons name="arrow-back" size={24} color={Colors.text.primary} />
          </TouchableOpacity>
          <Text style={st.headerTitle}>Comments</Text>
          <View style={{ width: 40 }} />
        </View>

        <FlatList
          data={comments}
          renderItem={renderComment}
          keyExtractor={(item) => item.id}
          contentContainerStyle={st.list}
          ListHeaderComponent={
            <View style={st.originalPost}>
              <Text style={st.originalUser}>{postUser}</Text>
              <Text style={st.originalContent}>{postContent}</Text>
              <View style={st.divider} />
            </View>
          }
          ListEmptyComponent={
            <View style={st.emptyContainer}>
              <Ionicons name="chatbubble-outline" size={48} color={Colors.text.tertiary} />
              <Text style={st.emptyTitle}>No comments yet</Text>
              <Text style={st.emptySub}>Be the first to comment!</Text>
            </View>
          }
        />

        <View style={st.inputContainer}>
          <TextInput
            style={st.input}
            placeholder="Write a comment..."
            placeholderTextColor={Colors.text.tertiary}
            value={newComment}
            onChangeText={setNewComment}
            multiline
          />
          <TouchableOpacity 
            style={[st.sendBtn, (!newComment.trim() || loading) && { opacity: 0.5 }]} 
            onPress={handleAddComment}
            disabled={!newComment.trim() || loading}
          >
            {loading ? (
              <ActivityIndicator size="small" color={Colors.primary} />
            ) : (
              <Ionicons name="send" size={20} color={newComment.trim() ? Colors.primary : Colors.text.tertiary} />
            )}
          </TouchableOpacity>
        </View>

      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const st = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 0.5, borderBottomColor: Colors.border },
  backBtn: { padding: 4 },
  headerTitle: { color: Colors.text.primary, fontSize: 16, fontWeight: '700' },
  list: { paddingBottom: 20 },
  originalPost: { padding: 16, borderBottomWidth: 0.5, borderBottomColor: Colors.border },
  originalUser: { color: Colors.text.primary, fontSize: 15, fontWeight: '600', marginBottom: 6 },
  originalContent: { color: Colors.text.primary, fontSize: 15, lineHeight: 22 },
  divider: { height: 0.5, backgroundColor: Colors.border, marginTop: 16 },
  commentRow: { flexDirection: 'row', padding: 16, gap: 12, borderBottomWidth: 0.5, borderBottomColor: Colors.border },
  avatar: { width: 36, height: 36, borderRadius: 18 },
  commentBody: { flex: 1 },
  commentHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  name: { color: Colors.text.primary, fontSize: 14, fontWeight: '600' },
  time: { color: Colors.text.tertiary, fontSize: 11 },
  text: { color: Colors.text.secondary, fontSize: 14, lineHeight: 20 },
  emptyContainer: { alignItems: 'center', paddingTop: 60 },
  emptyTitle: { color: Colors.text.primary, fontSize: 16, fontWeight: '600', marginTop: 12 },
  emptySub: { color: Colors.text.tertiary, fontSize: 13, marginTop: 4 },
  inputContainer: { flexDirection: 'row', alignItems: 'center', padding: 12, borderTopWidth: 0.5, borderTopColor: Colors.border, backgroundColor: Colors.background },
  input: { flex: 1, backgroundColor: Colors.card, borderRadius: 20, paddingHorizontal: 16, paddingVertical: 10, color: Colors.text.primary, fontSize: 14, maxHeight: 100 },
  sendBtn: { padding: 10, marginLeft: 8 },
});