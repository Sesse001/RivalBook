import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../theme/colors';

// ============================================================
// TYPES
// ============================================================

interface PostItemProps {
  id: string;
  username: string;
  avatar: string;
  content: string;
  time: string;
  likes: number;
  comments: number;
  onLike: (id: string) => void;
  onComment: (id: string) => void;
}

// ============================================================
// COMPONENT
// ============================================================

const PostItem: React.FC<PostItemProps> = ({
  id,
  username,
  avatar,
  content,
  time,
  likes,
  comments,
  onLike,
  onComment,
}) => {
  const [liked, setLiked] = useState(false);
  const [localLikes, setLocalLikes] = useState(likes);

  const handleLike = () => {
    if (!liked) {
      setLiked(true);
      setLocalLikes(prev => prev + 1);
    } else {
      setLiked(false);
      setLocalLikes(prev => prev - 1);
    }
    onLike(id);
  };

  const handleComment = () => {
    onComment(id);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Image source={{ uri: avatar }} style={styles.avatar} />
        <View style={styles.headerInfo}>
          <Text style={styles.username}>{username}</Text>
          <Text style={styles.time}>{time}</Text>
        </View>
      </View>

      <Text style={styles.content}>{content}</Text>

      <View style={styles.actions}>
        <TouchableOpacity style={styles.actionButton} onPress={handleLike}>
          <Ionicons
            name={liked ? 'heart' : 'heart-outline'}
            size={22}
            color={liked ? Colors.primary : Colors.text.secondary}
          />
          <Text style={[styles.actionText, liked && styles.likedText]}>
            {localLikes}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.actionButton} onPress={handleComment}>
          <Ionicons name="chatbubble-outline" size={20} color={Colors.text.secondary} />
          <Text style={styles.actionText}>{comments}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default PostItem;

// ============================================================
// STYLES
// ============================================================

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 0.5,
    borderBottomColor: Colors.border,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 10,
  },
  headerInfo: {
    flex: 1,
  },
  username: {
    color: Colors.text.primary,
    fontSize: 15,
    fontWeight: '600',
  },
  time: {
    color: Colors.text.tertiary,
    fontSize: 12,
    marginTop: 2,
  },
  content: {
    color: Colors.text.primary,
    fontSize: 15,
    lineHeight: 22,
    marginBottom: 16,
  },
  actions: {
    flexDirection: 'row',
    gap: 24,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  actionText: {
    color: Colors.text.secondary,
    fontSize: 14,
  },
  likedText: {
    color: Colors.primary,
  },
});