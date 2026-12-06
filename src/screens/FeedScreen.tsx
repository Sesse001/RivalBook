import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
  View, Text, StyleSheet, StatusBar, TouchableOpacity, FlatList,
  TextInput, Image, ScrollView, Platform, Modal, Pressable, Dimensions, ActivityIndicator, Alert, RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import * as ImagePicker from 'expo-image-picker';
import { Colors } from '../theme/colors';
import { getFeedPosts, createPost, toggleLike, addComment, deletePost } from '../services/postService';
import { uploadPostImage } from '../services/storageService';
import { auth } from '../firebase/config';

const { width, height } = Dimensions.get('window');

// ── MOOD FILTERS ──────────────────────────────────────
type MoodFilter = 'all' | 'friends' | 'explore';
const MOOD_FILTERS: { key: MoodFilter; label: string; emoji: string }[] = [
  { key: 'all', label: 'For You', emoji: '✨' },
  { key: 'friends', label: 'Friends', emoji: '🎧' },
  { key: 'explore', label: 'Explore', emoji: '🌙' },
];

// ── FULLSCREEN IMAGE ──
const FullscreenImage: React.FC<{ uri: string; onClose: () => void }> = ({ uri, onClose }) => (
  <View style={fs.container}>
    <TouchableOpacity style={fs.closeBtn} onPress={onClose}><Ionicons name="close" size={30} color="#FFF" /></TouchableOpacity>
    <ScrollView style={fs.scrollView} contentContainerStyle={fs.scrollContent} maximumZoomScale={5} minimumZoomScale={1} showsHorizontalScrollIndicator={false} showsVerticalScrollIndicator={false} bouncesZoom>
      <Image source={{ uri }} style={fs.image} resizeMode="contain" />
    </ScrollView>
    <Text style={fs.hint}>Pinch to zoom</Text>
  </View>
);

const fs = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000', justifyContent: 'center', alignItems: 'center' },
  closeBtn: { position: 'absolute', top: 50, left: 20, zIndex: 10, padding: 8 },
  scrollView: { flex: 1, width: '100%' },
  scrollContent: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  image: { width: width, height: height * 0.85 },
  hint: { position: 'absolute', bottom: 40, color: 'rgba(255,255,255,0.4)', fontSize: 12 },
});

// ── TIME FORMATTER ───────────────────────────────────
const formatTime = (timestamp: any): string => {
  if (!timestamp) return 'now';
  const now = new Date();
  const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
  const diffMs = now.getTime() - date.getTime();
  const diffMin = Math.floor(diffMs / 60000);
  if (diffMin < 1) return 'now';
  if (diffMin < 60) return `${diffMin}m`;
  const diffHrs = Math.floor(diffMin / 60);
  if (diffHrs < 24) return `${diffHrs}h`;
  const diffDays = Math.floor(diffHrs / 24);
  return `${diffDays}d`;
};

// ── MAIN ──────────────────────────────────────────────
export default function FeedScreen() {
  const navigation = useNavigation<any>();
  const [search, setSearch] = useState('');
  const [moodFilter, setMoodFilter] = useState<MoodFilter>('all');
  const [showCreate, setShowCreate] = useState(false);
  const [postText, setPostText] = useState('');
  const [postImage, setPostImage] = useState<string | null>(null);
  const [postAnonymous, setPostAnonymous] = useState(false);
  const [fullscreenImage, setFullscreenImage] = useState<string | null>(null);
  const [posts, setPosts] = useState<any[]>([]);
  const [feedLoading, setFeedLoading] = useState(true);
  const [expandedComments, setExpandedComments] = useState<string | null>(null);
  const [commentText, setCommentText] = useState('');
  const [likedPosts, setLikedPosts] = useState<Record<string, boolean>>({});
  const [commentsMap, setCommentsMap] = useState<Record<string, any[]>>({});
  const [postToDelete, setPostToDelete] = useState<string | null>(null);

  useFocusEffect(
    React.useCallback(() => {
      loadPosts();
    }, [])
  );

  const loadPosts = async () => {
    setFeedLoading(true);
    try {
      const firestorePosts = await getFeedPosts(30);
      const currentUid = auth.currentUser?.uid;
      const initialLikes: Record<string, boolean> = {};

      const formatted = firestorePosts.map(p => {
        const hasLiked = p.likedBy?.includes(currentUid || '') || false;
        if (hasLiked) initialLikes[p.id] = true;

        return {
          id: p.id,
          user: p.userDisplayName,
          avatar: p.userAvatar || 'https://i.pravatar.cc/150?img=1',
          userId: p.userId,
          content: p.content,
          time: formatTime(p.createdAt),
          likes: p.likes,
          comments: p.commentCount,
          image: p.imageUrl,
          privacy: p.privacy,
        };
      });

      setLikedPosts(initialLikes);
      setPosts(formatted);
    } catch (e) {
      console.log('ERROR LOADING POSTS:', e);
    } finally {
      setFeedLoading(false);
    }
  };

  const filteredPosts = useMemo(() => {
    if (!search.trim()) return posts;
    const q = search.toLowerCase().trim();
    return posts.filter(p => 
      (p.content && p.content.toLowerCase().includes(q)) || 
      (p.user && p.user.toLowerCase().includes(q))
    );
  }, [posts, search]);

  const handlePickImage = async () => {
    const p = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!p.granted) { Alert.alert('Permission needed'); return; }
    const r = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'] as any, quality: 0.8 });
    if (!r.canceled && r.assets[0]) setPostImage(r.assets[0].uri);
  };

  const handleCreatePost = async () => {
    if (!postText.trim() && !postImage) return;
    
    setFeedLoading(true); // Show loading state
    try {
      let finalImageUrl = null;

      // If there's a local image, upload it to Cloudinary first
      if (postImage) {
        finalImageUrl = await uploadPostImage(postImage);
        if (!finalImageUrl) {
          Alert.alert('Upload Error', 'Could not upload image. Please try again.');
          setFeedLoading(false);
          return;
        }
      }

      // Save post to Firestore with the Cloudinary URL
      await createPost({
        content: postText,
        imageUrl: finalImageUrl || undefined,
        isAnonymous: postAnonymous,
      });
      
      setShowCreate(false);
      setPostText('');
      setPostImage(null);
      setPostAnonymous(false);
      loadPosts();
    } catch (e) {
      console.log('ERROR CREATING POST:', e);
      Alert.alert('Error', 'Could not create post. Please try again.');
    } finally {
      setFeedLoading(false);
    }
  };

  const handleAddComment = async (postId: string) => {
    if (!commentText.trim()) return;
    const tempId = Date.now().toString();
    setCommentsMap(p => ({
      ...p,
      [postId]: [...(p[postId] || []), { id: tempId, user: 'You', text: commentText.trim(), time: 'now' }]
    }));
    setCommentText('');
    try {
      await addComment(postId, commentText.trim());
      loadPosts();
    } catch (e) {
      console.log('ERROR ADDING COMMENT:', e);
    }
  };

  const handleToggleLike = async (postId: string, currentLikes: number) => {
    const isLiked = likedPosts[postId] || false;
    
    setLikedPosts(p => ({ ...p, [postId]: !isLiked }));
    setPosts(prev => prev.map(p => p.id === postId ? { ...p, likes: isLiked ? currentLikes - 1 : currentLikes + 1 } : p));
    
    try {
      await toggleLike(postId, isLiked);
    } catch (e) {
      console.log('Error liking post:', e);
      setLikedPosts(p => ({ ...p, [postId]: isLiked }));
      setPosts(prev => prev.map(p => p.id === postId ? { ...p, likes: currentLikes } : p));
    }
  };

  const handlePostLongPress = (postId: string, postUserId: string) => {
    if (postUserId !== auth.currentUser?.uid) return;
    setPostToDelete(postId);
  };

  const confirmDelete = async () => {
    if (!postToDelete) return;
    try {
      await deletePost(postToDelete);
      setPostToDelete(null);
      loadPosts();
    } catch (e) {
      Alert.alert('Error', 'Could not delete post.');
    }
  };

  const handleUserPress = (userId: string) => {
    navigation.navigate('UserProfile', { userId });
  };

  const renderPost = ({ item }: { item: any }) => {
    const isLiked = likedPosts[item.id];
    const postComments = commentsMap[item.id] || [];
    const isExpanded = expandedComments === item.id;

    return (
      <Pressable 
        style={st.post} 
        onLongPress={() => handlePostLongPress(item.id, item.userId)}
        delayLongPress={400}
      >
        <TouchableOpacity style={st.postHead} onPress={() => handleUserPress(item.userId)}>
          <Image source={{ uri: item.avatar }} style={st.postAv} />
          <View style={st.postInfo}>
            <Text style={st.postName}>{item.user}</Text>
            <Text style={st.postTime}>{item.time}</Text>
          </View>
        </TouchableOpacity>
        
        <Text style={st.postContent}>{item.content}</Text>
        {item.image && (
          <TouchableOpacity onPress={() => setFullscreenImage(item.image)}>
            <Image source={{ uri: item.image }} style={st.postImg} />
          </TouchableOpacity>
        )}

        <View style={st.actionsRow}>
          <TouchableOpacity style={st.actionBtn} onPress={() => handleToggleLike(item.id, item.likes)}>
            <Ionicons name={isLiked ? 'heart' : 'heart-outline'} size={20} color={isLiked ? Colors.primary : Colors.text.quaternary} />
            <Text style={[st.actionText, isLiked && { color: Colors.primary }]}>{item.likes}</Text>
          </TouchableOpacity>

          <TouchableOpacity style={st.actionBtn} onPress={() => navigation.navigate('Comments', { postId: item.id, postUser: item.user, postContent: item.content })}>
            <Ionicons name="chatbubble-outline" size={20} color={Colors.text.quaternary} />
            <Text style={st.actionText}>{item.comments}</Text>
          </TouchableOpacity>

          <TouchableOpacity style={st.actionBtn}>
            <Ionicons name="share-outline" size={20} color={Colors.text.quaternary} />
          </TouchableOpacity>
        </View>

        {isExpanded && (
          <View style={st.commentsSection}>
            {postComments.map(c => (
              <View key={c.id} style={st.commentRow}>
                <View style={st.commentBubble}>
                  <Text style={st.commentUser}>{c.user}</Text>
                  <Text style={st.commentText}>{c.text}</Text>
                </View>
              </View>
            ))}
            <View style={st.commentInputRow}>
              <TextInput style={st.commentInput} value={commentText} onChangeText={setCommentText} placeholder="Write a comment..." placeholderTextColor={Colors.text.tertiary} />
              <TouchableOpacity onPress={() => handleAddComment(item.id)}>
                <Ionicons name="send" size={20} color={Colors.primary} />
              </TouchableOpacity>
            </View>
          </View>
        )}
      </Pressable>
    );
  };

  return (
    <SafeAreaView style={st.container} edges={['top', 'bottom']}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.background} />
      <FlatList
        data={filteredPosts}
        renderItem={renderPost}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={st.list}
        refreshControl={<RefreshControl refreshing={feedLoading} onRefresh={loadPosts} tintColor={Colors.primary} />}
        ListHeaderComponent={
          <View>
            <View style={st.header}>
              <Text style={st.headerTitle}>Vibe</Text>
            </View>
            <View style={st.search}>
              <Ionicons name="search" size={18} color={Colors.text.tertiary} />
              <TextInput style={st.searchInput} value={search} onChangeText={setSearch} placeholder="Search posts or people..." placeholderTextColor={Colors.text.tertiary} />
              {search !== '' && (
                <TouchableOpacity onPress={() => setSearch('')}>
                  <Ionicons name="close-circle" size={18} color={Colors.text.tertiary} />
                </TouchableOpacity>
              )}
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={st.moodRow}>
              {MOOD_FILTERS.map(m => (
                <TouchableOpacity key={m.key} style={[st.moodChip, moodFilter === m.key && st.moodChipOn]} onPress={() => setMoodFilter(m.key)}>
                  <Text style={st.moodEmoji}>{m.emoji}</Text>
                  <Text style={[st.moodText, moodFilter === m.key && st.moodTextOn]}>{m.label}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        }
        ListEmptyComponent={
          !feedLoading ? (
            <View style={st.emptyContainer}>
              <Ionicons name={search ? "search-outline" : "chatbubbles-outline"} size={64} color={Colors.text.tertiary} />
              <Text style={st.emptyTitle}>{search ? 'No results found' : 'No posts yet'}</Text>
              <Text style={st.emptySubtitle}>
                {search ? `Nothing matches "${search}". Try a different search.` : 'Be the first to share something with the community.'}
              </Text>
            </View>
          ) : null
        }
      />

      <TouchableOpacity style={st.fab} onPress={() => setShowCreate(true)}>
        <Ionicons name="add" size={30} color="#FFF" />
      </TouchableOpacity>

      <Modal visible={!!fullscreenImage} transparent animationType="fade" onRequestClose={() => setFullscreenImage(null)}>
        {fullscreenImage && <FullscreenImage uri={fullscreenImage} onClose={() => setFullscreenImage(null)} />}
      </Modal>

      <Modal visible={showCreate} transparent animationType="slide" onRequestClose={() => setShowCreate(false)}>
        <Pressable style={st.modalOver} onPress={() => setShowCreate(false)}>
          <View style={st.modal}>
            <View style={st.modalHead}>
              <TouchableOpacity onPress={() => setShowCreate(false)}><Ionicons name="close" size={24} color={Colors.text.primary} /></TouchableOpacity>
              <Text style={st.modalTitle}>New Post</Text>
              <TouchableOpacity onPress={handleCreatePost} style={st.postBtn}>
                <Text style={st.postBtnT}>Share</Text>
              </TouchableOpacity>
            </View>
            <View style={st.modalBody}>
              <TouchableOpacity style={st.anonToggle} onPress={() => setPostAnonymous(!postAnonymous)}>
                <Ionicons name={postAnonymous ? 'eye-off' : 'eye'} size={18} color={postAnonymous ? Colors.primary : Colors.text.tertiary} />
                <Text style={[st.anonText, postAnonymous && { color: Colors.primary }]}>{postAnonymous ? 'Posting anonymously' : 'Posting as yourself'}</Text>
              </TouchableOpacity>
              <TextInput style={st.createInp} value={postText} onChangeText={setPostText} placeholder="What's on your mind?" placeholderTextColor={Colors.text.tertiary} multiline />
              {postImage && (
                <View style={st.imgPrev}>
                  <Image source={{ uri: postImage }} style={st.imgPrevImg} />
                  <TouchableOpacity style={st.imgPrevX} onPress={() => setPostImage(null)}>
                    <Ionicons name="close-circle" size={26} color={Colors.primary} />
                  </TouchableOpacity>
                </View>
              )}
              <View style={st.createActs}>
                <TouchableOpacity style={st.createAct} onPress={handlePickImage}>
                  <Ionicons name="image-outline" size={24} color={Colors.primary} />
                  <Text style={st.createActT}>Add Photo</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Pressable>
      </Modal>

      {/* Custom Delete Modal */}
      <Modal visible={!!postToDelete} transparent animationType="fade" onRequestClose={() => setPostToDelete(null)}>
        <Pressable style={st.modalOver} onPress={() => setPostToDelete(null)}>
          <View style={st.deleteSheet}>
            <View style={st.menuHandle} />
            <Text style={st.deleteTitle}>Delete Post?</Text>
            <Text style={st.deleteBody}>This will permanently delete your post. This action cannot be undone.</Text>
            
            <TouchableOpacity style={st.deleteConfirmBtn} onPress={confirmDelete}>
              <Text style={st.deleteConfirmText}>Delete</Text>
            </TouchableOpacity>
            
            <TouchableOpacity style={st.deleteCancelBtn} onPress={() => setPostToDelete(null)}>
              <Text style={st.deleteCancelText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}

const st = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  list: { paddingBottom: 100 },
  header: { paddingHorizontal: 16, paddingTop: 12, paddingBottom: 8 },
  headerTitle: { color: Colors.text.primary, fontSize: 28, fontWeight: '700' },
  search: { flexDirection: 'row', alignItems: 'center', marginHorizontal: 16, marginBottom: 12, backgroundColor: Colors.card, borderRadius: 14, paddingHorizontal: 14, paddingVertical: Platform.OS === 'ios' ? 12 : 8, gap: 8 },
  searchInput: { flex: 1, color: Colors.text.primary, fontSize: 15, padding: 0 },
  moodRow: { paddingHorizontal: 16, paddingBottom: 16, gap: 10 },
  moodChip: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 9, borderRadius: 22, backgroundColor: Colors.card, borderWidth: 0.5, borderColor: Colors.border, gap: 6 },
  moodChipOn: { backgroundColor: Colors.primary },
  moodEmoji: { fontSize: 16 },
  moodText: { color: Colors.text.secondary, fontSize: 14, fontWeight: '500' },
  moodTextOn: { color: '#FFFFFF', fontWeight: '600' },
  post: { backgroundColor: Colors.card, borderRadius: 16, padding: 16, marginHorizontal: 16, marginBottom: 12, borderWidth: 0.5, borderColor: Colors.border },
  postHead: { flexDirection: 'row', alignItems: 'center', marginBottom: 12, gap: 10 },
  postAv: { width: 42, height: 42, borderRadius: 21 },
  postInfo: { flex: 1 },
  postName: { color: Colors.text.primary, fontSize: 15, fontWeight: '600' },
  postTime: { color: Colors.text.quaternary, fontSize: 12, marginTop: 2 },
  postContent: { color: Colors.text.primary, fontSize: 15, lineHeight: 22, marginBottom: 12 },
  postImg: { width: '100%', height: 240, borderRadius: 12, marginBottom: 12 },
  actionsRow: { flexDirection: 'row', alignItems: 'center', gap: 24, marginTop: 4 },
  actionBtn: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  actionText: { color: Colors.text.quaternary, fontSize: 13, fontWeight: '500' },
  commentsSection: { marginTop: 16, paddingTop: 16, borderTopWidth: 0.5, borderTopColor: Colors.border },
  commentRow: { marginBottom: 8 },
  commentBubble: { backgroundColor: Colors.background, borderRadius: 12, padding: 12 },
  commentUser: { color: Colors.primary, fontSize: 12, fontWeight: '600', marginBottom: 2 },
  commentText: { color: Colors.text.primary, fontSize: 13, lineHeight: 18 },
  commentInputRow: { flexDirection: 'row', alignItems: 'center', marginTop: 12, gap: 10 },
  commentInput: { flex: 1, backgroundColor: Colors.background, borderRadius: 20, paddingHorizontal: 16, paddingVertical: 10, color: Colors.text.primary, fontSize: 14 },
  fab: { position: 'absolute', bottom: 30, right: 20, width: 60, height: 60, borderRadius: 30, backgroundColor: Colors.primary, justifyContent: 'center', alignItems: 'center', ...Colors.glow.subtle },
  emptyContainer: { alignItems: 'center', paddingTop: 80, paddingHorizontal: 40 },
  emptyTitle: { color: Colors.text.primary, fontSize: 18, fontWeight: '700', marginTop: 16, marginBottom: 8, textAlign: 'center' },
  emptySubtitle: { color: Colors.text.secondary, fontSize: 14, textAlign: 'center', lineHeight: 20 },
  modalOver: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'flex-end' },
  modal: { backgroundColor: Colors.background, borderTopLeftRadius: 24, borderTopRightRadius: 24, paddingBottom: 40 },
  modalHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 16, borderBottomWidth: 0.5, borderBottomColor: Colors.border },
  modalTitle: { color: Colors.text.primary, fontSize: 17, fontWeight: '700' },
  postBtn: { backgroundColor: Colors.primary, paddingHorizontal: 20, paddingVertical: 8, borderRadius: 16, ...Colors.glow.subtle },
  postBtnT: { color: '#FFFFFF', fontSize: 14, fontWeight: '600' },
  modalBody: { padding: 16 },
  anonToggle: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 16, backgroundColor: Colors.card, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 12, alignSelf: 'flex-start' },
  anonText: { color: Colors.text.tertiary, fontSize: 13, fontWeight: '500' },
  createInp: { color: Colors.text.primary, fontSize: 16, minHeight: 120, textAlignVertical: 'top', padding: 0, lineHeight: 24 },
  imgPrev: { position: 'relative', marginTop: 16 },
  imgPrevImg: { width: '100%', height: 200, borderRadius: 16 },
  imgPrevX: { position: 'absolute', top: 8, right: 8 },
  createActs: { flexDirection: 'row', gap: 20, marginTop: 16, paddingTop: 16, borderTopWidth: 0.5, borderTopColor: Colors.border },
  createAct: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  createActT: { color: Colors.primary, fontSize: 14, fontWeight: '500' },
  
  // Delete Modal Styles
  deleteSheet: { backgroundColor: Colors.card, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, paddingTop: 12, alignItems: 'center' },
  menuHandle: { width: 40, height: 4, backgroundColor: Colors.border, borderRadius: 2, marginBottom: 20 },
  deleteTitle: { color: Colors.text.primary, fontSize: 20, fontWeight: '700', marginBottom: 8 },
  deleteBody: { color: Colors.text.secondary, fontSize: 14, textAlign: 'center', lineHeight: 22, marginBottom: 24 },
  deleteConfirmBtn: { width: '100%', backgroundColor: '#FF2D55', paddingVertical: 16, borderRadius: 16, alignItems: 'center', marginBottom: 12 },
  deleteConfirmText: { color: '#FFFFFF', fontSize: 16, fontWeight: '600' },
  deleteCancelBtn: { width: '100%', paddingVertical: 14, alignItems: 'center' },
  deleteCancelText: { color: Colors.text.tertiary, fontSize: 15, fontWeight: '500' },
});