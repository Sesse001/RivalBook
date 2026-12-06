import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { Colors } from '../theme/colors';
import { FeedPrompt, HeatLevel } from '../data/feedPrompts';
import { getUserById } from '../data/mockUsers';

// ============================================================
// CONVERSATION POST CARD
// ============================================================

interface ConversationPostCardProps {
  post: FeedPrompt;
  isRecommended?: boolean;
}

export default function ConversationPostCard({ post, isRecommended }: ConversationPostCardProps) {
  const navigation = useNavigation<any>();
  const [showActions, setShowActions] = useState(false);
  const [localChatsStarted, setLocalChatsStarted] = useState(post.chatsStarted);
  const [localRepliesNow, setLocalRepliesNow] = useState(post.repliesNow);

  const author = getUserById(post.authorId);

  const handleReply = () => {
    setLocalRepliesNow(prev => prev + 1);
    Alert.alert('Reply', `Reply to: "${post.prompt}"`);
  };

  const handleTalkToAuthor = () => {
    setLocalChatsStarted(prev => prev + 1);
    if (author) {
      navigation.navigate('Conversation', {
        chatId: author.id,
        name: author.name,
        avatar: author.avatar,
        online: author.online,
        prefillMessage: `About your post: "${post.prompt.substring(0, 60)}..."`,
      });
    }
  };

  const handleJoinDiscussion = () => {
    Alert.alert('Discussion', 'Live discussion coming soon! 🚀');
  };

  const getHeatColor = (heat: HeatLevel): string => {
    switch (heat) {
      case 'warming': return '#4CAF50';
      case 'active': return '#FF9800';
      case 'popping': return Colors.primary;
    }
  };

  const getIntentColor = (): string => {
    switch (post.intent) {
      case 'sharing': return Colors.text.secondary;
      case 'opinions': return Colors.online;
      case 'chat': return Colors.primary;
      case 'debate': return '#FF6B35';
    }
  };

  return (
    <View style={[styles.container, isRecommended && styles.recommended]}>
      {/* Recommended badge */}
      {isRecommended && (
        <View style={styles.recommendedBadge}>
          <Text style={styles.recommendedText}>✨ Good one to jump into</Text>
        </View>
      )}

      {/* Author + Intent */}
      <View style={styles.header}>
        {author && <Image source={{ uri: author.avatar }} style={styles.avatar} />}
        <View style={styles.headerInfo}>
          <Text style={styles.authorName}>{post.authorName}</Text>
          <View style={styles.intentRow}>
            <View style={[styles.intentDot, { backgroundColor: getIntentColor() }]} />
            <Text style={styles.intentLabel}>{post.intentLabel}</Text>
            <Text style={styles.timePosted}>· {post.timePosted}</Text>
          </View>
        </View>
      </View>

      {/* Prompt */}
      <Text style={styles.prompt}>{post.prompt}</Text>

      {/* Heat + Stats */}
      <View style={styles.statsRow}>
        <Text style={styles.heatLabel}>{post.heatLabel}</Text>
        <Text style={styles.statsText}>
          🔥 {localChatsStarted} chats · 💬 {localRepliesNow} replies
        </Text>
      </View>

      {/* One-tap action (collapsed) */}
      {!showActions && (
        <TouchableOpacity
          style={styles.replyButton}
          onPress={() => setShowActions(true)}
          activeOpacity={0.7}
        >
          <Text style={styles.replyButtonText}>Tap to join</Text>
          <Ionicons name="chevron-forward" size={16} color={Colors.primary} />
        </TouchableOpacity>
      )}

      {/* Expanded actions */}
      {showActions && (
        <View style={styles.actionsRow}>
          <TouchableOpacity style={styles.actionButton} onPress={handleReply}>
            <Ionicons name="chatbubble-outline" size={18} color={Colors.text.primary} />
            <Text style={styles.actionLabel}>Reply</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.actionButton, styles.actionPrimary]} onPress={handleTalkToAuthor}>
            <Ionicons name="person-outline" size={18} color="#FFFFFF" />
            <Text style={styles.actionPrimaryLabel}>Talk to {post.authorName.split(' ')[0]}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionButton} onPress={handleJoinDiscussion}>
            <Ionicons name="people-outline" size={18} color={Colors.text.primary} />
            <Text style={styles.actionLabel}>Join</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

// ============================================================
// STYLES
// ============================================================

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.cardElevated,
    marginHorizontal: 12,
    marginVertical: 8,
    padding: 16,
    borderRadius: 20,
    borderWidth: 0.5,
    borderColor: Colors.border,
  },
  recommended: {
    borderColor: Colors.primary,
    borderWidth: 1.5,
    ...Colors.glow.subtle,
  },
  recommendedBadge: {
    marginBottom: 8,
  },
  recommendedText: {
    color: Colors.primary,
    fontSize: 12,
    fontWeight: '600',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    marginRight: 10,
  },
  headerInfo: {
    flex: 1,
  },
  authorName: {
    color: Colors.text.primary,
    fontSize: 14,
    fontWeight: '600',
  },
  intentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
  },
  intentDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 4,
  },
  intentLabel: {
    color: Colors.text.secondary,
    fontSize: 11,
  },
  timePosted: {
    color: Colors.text.tertiary,
    fontSize: 11,
    marginLeft: 2,
  },
  prompt: {
    color: Colors.text.primary,
    fontSize: 16,
    fontWeight: '500',
    lineHeight: 22,
    marginBottom: 12,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  heatLabel: {
    color: Colors.text.secondary,
    fontSize: 12,
    fontWeight: '500',
  },
  statsText: {
    color: Colors.text.tertiary,
    fontSize: 12,
  },
  replyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.primary + '10',
    paddingVertical: 10,
    borderRadius: 14,
    gap: 6,
  },
  replyButtonText: {
    color: Colors.primary,
    fontSize: 14,
    fontWeight: '600',
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 4,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.card,
    paddingVertical: 10,
    borderRadius: 14,
    gap: 4,
    borderWidth: 0.5,
    borderColor: Colors.border,
  },
  actionPrimary: {
    backgroundColor: Colors.primary,
    flex: 1.5,
    borderWidth: 0,
  },
  actionLabel: {
    color: Colors.text.primary,
    fontSize: 12,
    fontWeight: '500',
  },
  actionPrimaryLabel: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
});