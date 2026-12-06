import React, { useState, useCallback, useEffect } from 'react';
import { View, Text, FlatList, StyleSheet, Image, TouchableOpacity, RefreshControl } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { Colors } from '../theme/colors';
import NotificationBell from './NotificationBell';
import TouchableFeedback from './TouchableFeedback';
import MoodIndicator from './MoodIndicator';
import MoodSelector from './MoodSelector';
import { useConversationCue } from '../hooks/useRetentionHooks';
import { useUserStore } from '../store/userStore';
import { MOCK_USERS } from '../data/mockUsers';

// ============================================================
// TYPES
// ============================================================

interface Chat {
  id: string; name: string; message: string; time: string; avatar: string;
  online: boolean; unread: number; typing?: boolean; activeTime?: string;
  wantsToChat?: boolean; repliedToStory?: boolean; hasStory?: boolean;
  isGroup?: boolean; groupEmoji?: string;
}

// ============================================================
// MOCK DATA
// ============================================================

const CHATS_DATA: Chat[] = MOCK_USERS.slice(0, 8).map(user => ({
  id: user.id, name: user.name,
  message: user.isTyping ? 'Typing...' : user.wantsToChat ? 'Hey, want to talk?' : 'Last message preview',
  time: user.lastActive, avatar: user.avatar,
  online: user.online, unread: user.unreadCount || 0,
  typing: user.isTyping, activeTime: user.lastActive,
  wantsToChat: user.wantsToChat, hasStory: user.hasStory, repliedToStory: false,
}));

const GROUP_CHATS: Chat[] = [
  { id: 'pg1', name: 'Late Night Thoughts', message: 'Sam: The night is when my brain wakes up...', time: '10:07 PM', avatar: '', online: true, unread: 3, activeTime: 'Active now', isGroup: true, groupEmoji: '🌙' },
  { id: 'pg2', name: 'Music Vibes', message: 'Jordan: Check out this new track I found 🔥', time: '9:45 PM', avatar: '', online: true, unread: 0, activeTime: '5 online', isGroup: true, groupEmoji: '🎧' },
  { id: 'pg3', name: 'Deep Talk', message: 'Alex: Anyone else up late thinking about life?', time: '10:02 PM', avatar: '', online: true, unread: 1, activeTime: '2 online', isGroup: true, groupEmoji: '💭' },
];

const SMART_NUDGES = ['Say hey 👋', 'Ask about their day', "They're active now", 'Send a quick hello', 'Break the ice 🧊'];

// ============================================================
// CHAT ITEM COMPONENT
// ============================================================

interface ChatItemProps { chat: Chat; onPress: (chat: Chat) => void; }

const ChatItem: React.FC<ChatItemProps> = ({ chat, onPress }) => {
  const hasContinueCue = useConversationCue(chat.id);
  const nudge = chat.online && chat.unread === 0 && !chat.isGroup ? SMART_NUDGES[Math.floor(Math.random() * SMART_NUDGES.length)] : null;

  return (
    <TouchableFeedback style={styles.chatItem} onPress={() => onPress(chat)} haptic="light">
      <View style={styles.avatarContainer}>
        {chat.isGroup ? (
          <View style={[styles.avatar, styles.groupAvatar]}>
            <Text style={styles.groupEmoji}>{chat.groupEmoji}</Text>
          </View>
        ) : (
          <Image source={{ uri: chat.avatar }} style={styles.avatar} />
        )}
        {chat.online && <View style={styles.onlineDot} />}
      </View>
      <View style={styles.chatInfo}>
        <View style={styles.chatHeader}>
          <View style={styles.nameRow}>
            <Text style={styles.chatName}>{chat.name}</Text>
            {chat.isGroup && <Ionicons name="people" size={12} color={Colors.text.tertiary} />}
            {chat.wantsToChat && <Text style={styles.wantsToChatBadge}>💬</Text>}
            {chat.repliedToStory && <Text style={styles.storyReplyBadge}>📸</Text>}
          </View>
          <Text style={styles.chatTime}>{chat.time}</Text>
        </View>
        <View style={styles.messageRow}>
          {chat.typing ? (
            <Text style={styles.typingText}>Typing...</Text>
          ) : (
            <Text style={[styles.chatMessage, chat.unread > 0 && styles.unreadMessage]} numberOfLines={1}>{chat.message}</Text>
          )}
          {chat.unread > 0 && !chat.typing && (
            <View style={styles.unreadBadge}><Text style={styles.unreadText}>{chat.unread}</Text></View>
          )}
        </View>
        <View style={styles.activeTimeRow}>
          {chat.online ? <View style={styles.activeDot} /> : null}
          <Text style={[styles.activeTimeText, chat.online && styles.activeTimeOnline]}>{chat.activeTime}</Text>
        </View>
        {nudge && <View style={styles.nudgeContainer}><Text style={styles.nudgeText}>{nudge}</Text></View>}
        {hasContinueCue && chat.unread === 0 && (
          <View style={styles.continueCue}>
            <Ionicons name="return-down-back-outline" size={12} color={Colors.primary} />
            <Text style={styles.continueCueText}>Continue conversation</Text>
          </View>
        )}
      </View>
    </TouchableFeedback>
  );
};

// ============================================================
// MAIN COMPONENT
// ============================================================

interface ChatListContentProps { ListHeaderComponent?: React.ReactElement; }

export default function ChatListContent({ ListHeaderComponent }: ChatListContentProps) {
  const navigation = useNavigation<any>();
  const allChats = [...GROUP_CHATS, ...CHATS_DATA];
  const [chats, setChats] = useState<Chat[]>(allChats);
  const [refreshing, setRefreshing] = useState(false);
  const [showMoodSelector, setShowMoodSelector] = useState(false);
  const { mood, loadUserState } = useUserStore();

  useEffect(() => { loadUserState(); }, []);

  useFocusEffect(useCallback(() => {
    CHATS_DATA.forEach(chat => { if (chat.avatar) Image.prefetch(chat.avatar); });
  }, []));

  const handleRefresh = useCallback(() => { setRefreshing(true); setTimeout(() => setRefreshing(false), 1000); }, []);

  const handleChatPress = (chat: Chat) => {
    setChats(prev => prev.map(c => (c.id === chat.id ? { ...c, unread: 0 } : c)));
    if (chat.isGroup) {
      navigation.navigate('GroupChat', { groupId: chat.id, groupName: chat.name, groupEmoji: chat.groupEmoji });
    } else {
      navigation.navigate('Conversation', { chatId: chat.id, name: chat.name, avatar: chat.avatar, online: chat.online });
    }
  };

  const handleNewChat = () => { navigation.navigate('LiveMatch'); };

  const fullHeader = (
    <>
      {ListHeaderComponent}
    </>
  );

  const getGreeting = (): string => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Morning';
    if (hour < 17) return 'Afternoon';
    if (hour < 21) return 'Evening';
    return 'Tonight';
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Text style={styles.headerTitle}>{getGreeting()}</Text>
          <TouchableOpacity onPress={() => setShowMoodSelector(true)}><MoodIndicator mood={mood} /></TouchableOpacity>
        </View>
        <View style={styles.headerActions}>
          <NotificationBell />
          <TouchableFeedback style={styles.headerButton} onPress={handleNewChat} haptic="light"><Ionicons name="create-outline" size={24} color="#FFF" /></TouchableFeedback>
        </View>
      </View>
      <FlatList
        data={chats}
        renderItem={({ item }) => <ChatItem chat={item} onPress={handleChatPress} />}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={fullHeader}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor={Colors.primary} colors={[Colors.primary]} />}
        initialNumToRender={10} maxToRenderPerBatch={5} windowSize={5} removeClippedSubviews={true}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="moon-outline" size={64} color={Colors.text.tertiary} />
            <Text style={styles.emptyTitle}>Real people. Real talk.</Text>
            <Text style={styles.emptySubtext}>Conversations you join will show up here. No rush.</Text>
            <TouchableFeedback style={styles.emptyButton} haptic="light" glow="primary" onPress={handleNewChat}>
              <Text style={styles.emptyButtonText}>See who's around</Text>
            </TouchableFeedback>
          </View>
        }
      />
      <MoodSelector visible={showMoodSelector} onClose={() => setShowMoodSelector(false)} />
    </View>
  );
}

// ============================================================
// STYLES
// ============================================================

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 0.5, borderBottomColor: Colors.border },
  headerLeft: { flexDirection: 'row', alignItems: 'center' },
  headerTitle: { color: Colors.text.primary, fontSize: 28, fontWeight: '700' },
  headerActions: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  headerButton: { padding: 4 },
  listContent: { paddingBottom: 20 },
  chatItem: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12 },
  avatarContainer: { position: 'relative' },
  avatar: { width: 52, height: 52, borderRadius: 26 },
  groupAvatar: { backgroundColor: Colors.card, justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: Colors.border },
  groupEmoji: { fontSize: 24 },
  onlineDot: { position: 'absolute', bottom: 0, right: 0, width: 12, height: 12, borderRadius: 6, backgroundColor: Colors.online, borderWidth: 2, borderColor: Colors.background },
  chatInfo: { flex: 1, marginLeft: 12 },
  chatHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 2 },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  chatName: { color: Colors.text.primary, fontSize: 16, fontWeight: '600' },
  wantsToChatBadge: { marginLeft: 4, fontSize: 12 },
  storyReplyBadge: { marginLeft: 4, fontSize: 12 },
  chatTime: { color: Colors.text.tertiary, fontSize: 12 },
  messageRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 1 },
  chatMessage: { color: Colors.text.tertiary, fontSize: 14, flex: 1 },
  unreadMessage: { color: Colors.text.primary, fontWeight: '500' },
  typingText: { color: Colors.typing, fontSize: 13, fontStyle: 'italic' },
  unreadBadge: { backgroundColor: Colors.unread, borderRadius: 10, minWidth: 20, height: 20, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 6, marginLeft: 8 },
  unreadText: { color: '#FFF', fontSize: 11, fontWeight: '700' },
  activeTimeRow: { flexDirection: 'row', alignItems: 'center', marginTop: 3 },
  activeDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: Colors.online, marginRight: 4 },
  activeTimeText: { color: Colors.text.tertiary, fontSize: 11 },
  activeTimeOnline: { color: Colors.online },
  nudgeContainer: { marginTop: 4 },
  nudgeText: { color: Colors.primary, fontSize: 11, fontStyle: 'italic', opacity: 0.8 },
  continueCue: { flexDirection: 'row', alignItems: 'center', marginTop: 4, gap: 4 },
  continueCueText: { color: Colors.primary, fontSize: 11, fontWeight: '500' },
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingTop: 100 },
  emptyTitle: { color: Colors.text.primary, fontSize: 20, fontWeight: '600', marginTop: 16 },
  emptySubtext: { color: Colors.text.tertiary, fontSize: 14, marginTop: 8, textAlign: 'center' },
  emptyButton: { marginTop: 24, backgroundColor: Colors.primary, paddingHorizontal: 24, paddingVertical: 14, borderRadius: 30, ...Colors.glow.primary },
  emptyButtonText: { color: '#FFFFFF', fontSize: 16, fontWeight: '600' },
});