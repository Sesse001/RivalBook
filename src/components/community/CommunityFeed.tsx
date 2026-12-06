import React, { useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Modal, TextInput, Pressable, Image, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { Colors } from '../../theme/colors';
import PostCard from '../PostCard';

interface Post {
  id: string; username: string; avatar: string; content: string; time: string;
  likes: number; comments: number; boosts: number;
}

const MOCK_POSTS: Post[] = [
  { id: 'p1', username: 'Alex', avatar: 'https://i.pravatar.cc/150?img=2', content: 'Just hit 100k members! 🎉🔥', time: '2h ago', likes: 234, comments: 45, boosts: 89 },
  { id: 'p2', username: 'Jordan', avatar: 'https://i.pravatar.cc/150?img=3', content: 'New update dropping next week. Stay tuned! 👀', time: '5h ago', likes: 156, comments: 28, boosts: 42 },
  { id: 'p3', username: 'Sam', avatar: 'https://i.pravatar.cc/150?img=4', content: 'Who else is excited? 🙌', time: '1d ago', likes: 89, comments: 12, boosts: 15 },
];

const CommunityFeed: React.FC = () => {
  const [posts] = useState<Post[]>(MOCK_POSTS);
  const [showCreate, setShowCreate] = useState(false);
  const [postText, setPostText] = useState('');
  const [postImage, setPostImage] = useState<string | null>(null);

  const handlePickImage = async () => {
    const p = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!p.granted) { Alert.alert('Permission needed', 'Allow access to photos'); return; }
    const r = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ImagePicker.MediaTypeOptions.Images, quality: 0.8 });
    if (!r.canceled && r.assets[0]) setPostImage(r.assets[0].uri);
  };

  const handleCreatePost = () => {
    if (!postText.trim() && !postImage) return;
    setShowCreate(false);
    setPostText('');
    setPostImage(null);
  };

  const renderHeader = () => (
    <TouchableOpacity style={styles.createPostButton} onPress={() => setShowCreate(true)}>
      <Ionicons name="create-outline" size={20} color={Colors.text.secondary} />
      <Text style={styles.createPostText}>Share something with the community...</Text>
    </TouchableOpacity>
  );

  return (
    <>
      <FlatList
        data={posts}
        renderItem={({ item }) => (
          <PostCard
            id={item.id} username={item.username} avatar={item.avatar}
            content={item.content} time={item.time}
            likes={item.likes} comments={item.comments} boosts={item.boosts}
            onLike={() => {}} onComment={() => {}} onBoost={() => {}} onSave={() => {}}
          />
        )}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={<View style={styles.emptyContainer}><Text style={styles.emptyText}>No posts yet</Text></View>}
      />

      <Modal visible={showCreate} transparent animationType="slide" onRequestClose={() => setShowCreate(false)}>
        <Pressable style={styles.modalOver} onPress={() => setShowCreate(false)}>
          <View style={styles.modal}>
            <View style={styles.modalHead}>
              <TouchableOpacity onPress={() => setShowCreate(false)}>
                <Ionicons name="close" size={24} color={Colors.text.primary} />
              </TouchableOpacity>
              <Text style={styles.modalTitle}>Share to Community</Text>
              <TouchableOpacity onPress={handleCreatePost} style={styles.postBtn}>
                <Text style={styles.postBtnT}>Post</Text>
              </TouchableOpacity>
            </View>
            <TextInput
              style={styles.modalInput}
              value={postText}
              onChangeText={setPostText}
              placeholder="What's on your mind?"
              placeholderTextColor={Colors.text.tertiary}
              multiline
              autoFocus
            />
            {postImage && (
              <View style={styles.imgPreview}>
                <Image source={{ uri: postImage }} style={styles.imgPreviewImg} />
                <TouchableOpacity style={styles.imgPreviewX} onPress={() => setPostImage(null)}>
                  <Ionicons name="close-circle" size={24} color={Colors.primary} />
                </TouchableOpacity>
              </View>
            )}
            <View style={styles.modalActions}>
              <TouchableOpacity style={styles.modalAction} onPress={handlePickImage}>
                <Ionicons name="image-outline" size={22} color={Colors.primary} />
                <Text style={styles.modalActionText}>Photo</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.modalAction}>
                <Ionicons name="videocam-outline" size={22} color={Colors.secondary} />
                <Text style={styles.modalActionText}>Video</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Pressable>
      </Modal>
    </>
  );
};

export default CommunityFeed;

const styles = StyleSheet.create({
  listContent: { paddingBottom: 20 },
  createPostButton: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.card, marginHorizontal: 16, marginVertical: 16, paddingHorizontal: 16, paddingVertical: 14, borderRadius: 30, borderWidth: 0.5, borderColor: Colors.border },
  createPostText: { color: Colors.text.tertiary, fontSize: 15, marginLeft: 10 },
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingTop: 60 },
  emptyText: { color: Colors.text.tertiary, fontSize: 16 },
  modalOver: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'flex-end' },
  modal: { backgroundColor: Colors.background, borderTopLeftRadius: 24, borderTopRightRadius: 24, paddingBottom: 30 },
  modalHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 14, borderBottomWidth: 0.5, borderBottomColor: Colors.border },
  modalTitle: { color: Colors.text.primary, fontSize: 17, fontWeight: '700' },
  postBtn: { backgroundColor: Colors.primary, paddingHorizontal: 20, paddingVertical: 8, borderRadius: 16, ...Colors.glow.subtle },
  postBtnT: { color: '#FFFFFF', fontSize: 14, fontWeight: '600' },
  modalInput: { color: Colors.text.primary, fontSize: 15, minHeight: 100, textAlignVertical: 'top', padding: 16 },
  imgPreview: { position: 'relative', marginHorizontal: 16, marginTop: 8 },
  imgPreviewImg: { width: '100%', height: 200, borderRadius: 12 },
  imgPreviewX: { position: 'absolute', top: 8, right: 8 },
  modalActions: { flexDirection: 'row', gap: 20, paddingHorizontal: 16, paddingTop: 12, borderTopWidth: 0.5, borderTopColor: Colors.border, marginTop: 12 },
  modalAction: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  modalActionText: { color: Colors.text.secondary, fontSize: 13 },
});