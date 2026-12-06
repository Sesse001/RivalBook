import React, { memo, useState, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, Animated, Share, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { Colors } from '../theme/colors';
import ReactionPicker, { ReactionType } from './chat/ReactionPicker';
import PostReactions from './PostReactions';
import MomentumSignal from './MomentumSignal';
import PostMedia from './PostMedia';
import { useMomentumSignal } from '../hooks/useMomentumSignal';
import { HapticsFeedback } from '../utils/haptics';
import TouchableFeedback from './TouchableFeedback';

interface PostCardProps {
  id: string; username: string; avatar: string; content: string; time: string;
  likes: number; comments: number; boosts: number;
  onLike: (id: string) => void; onComment: (id: string) => void;
  onBoost: (id: string) => void; onSave: (id: string) => void;
  onReaction?: (id: string, reaction: ReactionType) => void;
  onReplyInChat?: (id: string, content: string) => void;
  reason?: string; source?: 'friend' | 'community' | 'trending' | 'boosted';
  isOnline?: boolean; userId?: string;
  reactions?: Record<ReactionType, number>; userReaction?: ReactionType;
  mediaUri?: string; mediaType?: 'image' | 'video';
}

const CONVERSATION_STARTERS = [
  { emoji: '💬', label: 'Ask them about this', prefix: 'Hey, about your post — ' },
  { emoji: '🔥', label: 'React in chat', prefix: '🔥 ' },
  { emoji: '👋', label: 'Say hi', prefix: 'Hey! ' },
];

const PostCard: React.FC<PostCardProps> = ({
  id, username, avatar, content, time, likes: initialLikes, comments, boosts: initialBoosts,
  onLike, onComment, onBoost, onSave, onReaction, onReplyInChat,
  reason, source, isOnline = false, userId = '1', reactions = {} as Record<ReactionType, number>, userReaction,
  mediaUri, mediaType,
}) => {
  const navigation = useNavigation<any>();
  const [liked, setLiked] = useState(false);
  const [saved, setSaved] = useState(false);
  const [boosted, setBoosted] = useState(false);
  const [localLikes, setLocalLikes] = useState(initialLikes);
  const [localBoosts, setLocalBoosts] = useState(initialBoosts);
  const [showReactionPicker, setShowReactionPicker] = useState(false);
  const [isVisible, setIsVisible] = useState(true);
  const [showStarters, setShowStarters] = useState(false);

  const scaleAnim = useRef(new Animated.Value(1)).current;
  const boostScaleAnim = useRef(new Animated.Value(1)).current;
  const saveRotateAnim = useRef(new Animated.Value(0)).current;
  const shareTranslateY = useRef(new Animated.Value(0)).current;
  const cardFadeAnim = useRef(new Animated.Value(0)).current;
  const heartScaleAnim = useRef(new Animated.Value(0)).current;
  const lastTapRef = useRef<number>(0);

  const { shouldShow: showMomentum, message: momentumMessage } = useMomentumSignal(
    { id, likes: localLikes, comments, boosts: localBoosts }, isVisible
  );

  React.useEffect(() => {
    Animated.timing(cardFadeAnim, { toValue: 1, duration: 250, useNativeDriver: true }).start();
  }, []);

  const animateLike = () => {
    Animated.sequence([
      Animated.timing(scaleAnim, { toValue: 0.95, duration: 50, useNativeDriver: true }),
      Animated.spring(scaleAnim, { toValue: 1.05, friction: 3, tension: 200, useNativeDriver: true }),
      Animated.spring(scaleAnim, { toValue: 1, friction: 3, tension: 200, useNativeDriver: true }),
    ]).start();
    heartScaleAnim.setValue(0.3);
    Animated.spring(heartScaleAnim, { toValue: 1, friction: 4, tension: 200, useNativeDriver: true }).start(() => {
      Animated.timing(heartScaleAnim, { toValue: 0, duration: 150, useNativeDriver: true }).start();
    });
  };

  const animateBoost = () => {
    Animated.sequence([
      Animated.timing(boostScaleAnim, { toValue: 0.9, duration: 50, useNativeDriver: true }),
      Animated.spring(boostScaleAnim, { toValue: 1.08, friction: 2, tension: 200, useNativeDriver: true }),
      Animated.spring(boostScaleAnim, { toValue: 1, friction: 3, tension: 200, useNativeDriver: true }),
    ]).start();
  };

  const animateSave = (saving: boolean) => {
    Animated.spring(saveRotateAnim, { toValue: saving ? 1 : 0, friction: 5, tension: 150, useNativeDriver: true }).start();
  };

  const animateShare = () => {
    Animated.sequence([
      Animated.timing(shareTranslateY, { toValue: -5, duration: 100, useNativeDriver: true }),
      Animated.timing(shareTranslateY, { toValue: 0, duration: 150, useNativeDriver: true }),
    ]).start();
  };

  const handleDoubleTap = () => {
    if (!liked) {
      HapticsFeedback.light();
      setLiked(true); setLocalLikes(prev => prev + 1);
      animateLike(); onLike(id);
    }
  };

  const handlePress = () => {
    const now = Date.now();
    if (lastTapRef.current && (now - lastTapRef.current) < 300) handleDoubleTap();
    lastTapRef.current = now;
  };

  const handleLongPress = () => setShowReactionPicker(true);

  const handleReactionSelect = (reaction: ReactionType) => {
    setShowReactionPicker(false);
    onReaction?.(id, reaction);
  };

  const handleLikePress = () => {
    if (!liked) { HapticsFeedback.light(); setLiked(true); setLocalLikes(prev => prev + 1); animateLike(); }
    else { setLiked(false); setLocalLikes(prev => prev - 1); }
    onLike(id);
  };

  const handleBoost = () => {
    if (!boosted) { HapticsFeedback.medium(); setBoosted(true); setLocalBoosts(prev => prev + 1); animateBoost(); }
    else { setBoosted(false); setLocalBoosts(prev => prev - 1); }
    onBoost(id);
  };

  const handleSave = () => { setSaved(!saved); animateSave(!saved); onSave(id); };

  const handleShare = async () => {
    animateShare();
    try { await Share.share({ message: `${username}: ${content}\n\nShared from RivalBook` }); } catch {}
  };

  const handleComment = () => onComment(id);

  const handleReplyInChat = () => {
    if (onReplyInChat) onReplyInChat(id, content);
    else navigation.navigate('Conversation', { chatId: userId, name: username, avatar, online: isOnline, prefillMessage: `About your post: "${content.substring(0, 50)}${content.length > 50 ? '...' : ''}"` });
  };

  const handleStarterPress = (starter: typeof CONVERSATION_STARTERS[0]) => {
    navigation.navigate('Conversation', { chatId: userId, name: username, avatar, online: isOnline, prefillMessage: `${starter.prefix}${content.length > 30 ? content.substring(0, 30) + '...' : content}` });
  };

  const handleUsernamePress = () => navigation.navigate('Conversation', { chatId: userId, name: username, avatar, online: isOnline });

  const spin = saveRotateAnim.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '15deg'] });

  const getSourceColor = (): string => {
    switch (source) { case 'friend': return Colors.online; case 'community': return '#9C27B0'; case 'trending': return Colors.primary; case 'boosted': return '#FFD700'; default: return Colors.text.tertiary; }
  };

  const getSourceIcon = (): string => {
    switch (source) { case 'friend': return 'people'; case 'community': return 'people-circle'; case 'trending': return 'flame'; case 'boosted': return 'flash'; default: return 'information-circle'; }
  };

  return (
    <Pressable onPress={handlePress} onLongPress={handleLongPress}>
      <Animated.View style={[styles.container, { opacity: cardFadeAnim, transform: [{ scale: boostScaleAnim }] }]}>
        <Animated.View style={[styles.heartOverlay, { opacity: heartScaleAnim, transform: [{ scale: heartScaleAnim }] }]}>
          <Ionicons name="heart" size={60} color={Colors.primary} />
        </Animated.View>
        {reason && (
          <View style={[styles.sourceTag, { borderLeftColor: getSourceColor() }]}>
            <Ionicons name={getSourceIcon() as any} size={12} color={getSourceColor()} />
            <Text style={[styles.sourceText, { color: getSourceColor() }]}>{reason}</Text>
          </View>
        )}
        {showMomentum && momentumMessage && !reason && <MomentumSignal message={momentumMessage} />}
        <View style={styles.header}>
          <TouchableFeedback onPress={handleUsernamePress} haptic="light">
            <View style={styles.avatarContainer}>
              <Image source={{ uri: avatar }} style={styles.avatar} />
              {isOnline && <View style={styles.onlineDot} />}
            </View>
          </TouchableFeedback>
          <View style={styles.headerInfo}>
            <TouchableFeedback onPress={handleUsernamePress} haptic="light">
              <Text style={styles.username}>{username}</Text>
            </TouchableFeedback>
            <Text style={styles.time}>{time}</Text>
          </View>
        </View>
        <Text style={styles.content}>{content}</Text>
        {mediaUri && mediaType && <PostMedia uri={mediaUri} type={mediaType} />}
        <TouchableOpacity style={styles.startersToggle} onPress={() => setShowStarters(!showStarters)} activeOpacity={0.7}>
          <Ionicons name="chatbubble-ellipses-outline" size={16} color={Colors.primary} />
          <Text style={styles.startersToggleText}>{showStarters ? 'Hide quick replies' : 'Talk to ' + username.split(' ')[0]}</Text>
        </TouchableOpacity>
        {showStarters && (
          <View style={styles.startersContainer}>
            {CONVERSATION_STARTERS.map((starter, index) => (
              <TouchableOpacity key={index} style={styles.starterChip} onPress={() => handleStarterPress(starter)} activeOpacity={0.7}>
                <Text style={styles.starterEmoji}>{starter.emoji}</Text>
                <Text style={styles.starterLabel}>{starter.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}
        {!showStarters && (
          <TouchableFeedback style={styles.replyInChatButton} onPress={handleReplyInChat} haptic="light">
            <Ionicons name="chatbubble-outline" size={14} color={Colors.primary} />
            <Text style={styles.replyInChatText}>Reply in chat</Text>
          </TouchableFeedback>
        )}
        <PostReactions reactions={(reactions || {}) as Record<ReactionType, number>} onPress={() => setShowReactionPicker(true)} />
        <View style={styles.actions}>
          <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
            <TouchableFeedback style={styles.actionButton} onPress={handleLikePress} haptic="light">
              <Ionicons name={liked ? 'heart' : 'heart-outline'} size={22} color={liked ? Colors.primary : Colors.text.secondary} />
              <Text style={[styles.actionText, liked && styles.likedText]}>{localLikes}</Text>
            </TouchableFeedback>
          </Animated.View>
          <TouchableFeedback style={styles.actionButton} onPress={handleComment} haptic="light">
            <Ionicons name="chatbubble-outline" size={20} color={Colors.text.secondary} />
            <Text style={styles.actionText}>{comments}</Text>
          </TouchableFeedback>
          <TouchableFeedback style={styles.actionButton} onPress={handleBoost} haptic="medium">
            <Ionicons name={boosted ? 'flash' : 'flash-outline'} size={22} color={boosted ? '#FFD700' : Colors.text.secondary} />
            <Text style={[styles.actionText, boosted && styles.boostedText]}>{localBoosts}</Text>
          </TouchableFeedback>
          <Animated.View style={{ transform: [{ rotate: spin }] }}>
            <TouchableFeedback style={styles.actionButton} onPress={handleSave} haptic="light">
              <Ionicons name={saved ? 'bookmark' : 'bookmark-outline'} size={22} color={saved ? Colors.primary : Colors.text.secondary} />
            </TouchableFeedback>
          </Animated.View>
          <Animated.View style={{ transform: [{ translateY: shareTranslateY }] }}>
            <TouchableFeedback style={styles.actionButton} onPress={handleShare} haptic="light">
              <Ionicons name="share-social-outline" size={22} color={Colors.text.secondary} />
            </TouchableFeedback>
          </Animated.View>
        </View>
        {showReactionPicker && (
          <View style={styles.reactionPickerOverlay}>
            <Pressable style={styles.reactionPickerBackdrop} onPress={() => setShowReactionPicker(false)} />
            <View style={styles.reactionPickerContainer}>
              <ReactionPicker onSelect={handleReactionSelect} onClose={() => setShowReactionPicker(false)} />
            </View>
          </View>
        )}
      </Animated.View>
    </Pressable>
  );
};

export default memo(PostCard);

const styles = StyleSheet.create({
  container: { backgroundColor: Colors.card, marginHorizontal: 12, marginVertical: 8, paddingHorizontal: 16, paddingVertical: 16, borderRadius: 20, ...Colors.glow.subtle, shadowOffset: { width: 0, height: 2 }, position: 'relative' },
  heartOverlay: { position: 'absolute', top: '40%', left: '40%', zIndex: 100, pointerEvents: 'none' },
  sourceTag: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 12, paddingBottom: 8, borderBottomWidth: 0.5, borderBottomColor: Colors.border, borderLeftWidth: 3, paddingLeft: 8 },
  sourceText: { fontSize: 12, fontWeight: '500' },
  header: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  avatarContainer: { position: 'relative', marginRight: 10 },
  avatar: { width: 40, height: 40, borderRadius: 20 },
  onlineDot: { position: 'absolute', bottom: 0, right: 0, width: 10, height: 10, borderRadius: 5, backgroundColor: Colors.online, borderWidth: 1.5, borderColor: Colors.card },
  headerInfo: { flex: 1 },
  username: { color: Colors.text.primary, fontSize: 15, fontWeight: '600' },
  time: { color: Colors.text.tertiary, fontSize: 12, marginTop: 2 },
  content: { color: Colors.text.primary, fontSize: 15, lineHeight: 22, marginBottom: 8 },
  startersToggle: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 8, paddingVertical: 6, paddingHorizontal: 10, backgroundColor: Colors.primary + '10', borderRadius: 12, alignSelf: 'flex-start' },
  startersToggleText: { color: Colors.primary, fontSize: 13, fontWeight: '500' },
  startersContainer: { flexDirection: 'row', gap: 8, marginBottom: 12 },
  starterChip: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.card, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 16, borderWidth: 0.5, borderColor: Colors.border, gap: 4 },
  starterEmoji: { fontSize: 14 },
  starterLabel: { color: Colors.text.primary, fontSize: 12, fontWeight: '500' },
  replyInChatButton: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 8 },
  replyInChatText: { color: Colors.primary, fontSize: 13, fontWeight: '500' },
  actions: { flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center', paddingTop: 8, borderTopWidth: 0.5, borderTopColor: Colors.border },
  actionButton: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 8, paddingVertical: 4 },
  actionText: { color: Colors.text.secondary, fontSize: 13, fontWeight: '500' },
  likedText: { color: Colors.primary },
  boostedText: { color: '#FFD700' },
  reactionPickerOverlay: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, justifyContent: 'center', alignItems: 'center', zIndex: 1000 },
  reactionPickerBackdrop: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.3)' },
  reactionPickerContainer: { zIndex: 1001 },
});