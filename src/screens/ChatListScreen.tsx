import React, { useState, useCallback, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  Image,
  SafeAreaView,
  StatusBar,
  RefreshControl,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { Colors } from '../theme/colors';
import NotificationBell from '../components/NotificationBell';
import TouchableFeedback from '../components/TouchableFeedback';
import MoodIndicator from '../components/MoodIndicator';
import MoodSelector from '../components/MoodSelector';
import FirstChecklist from '../components/FirstChecklist';
import { useConversationCue } from '../hooks/useRetentionHooks';
import { useUserStore } from '../store/userStore';

// ============================================================
// TYPES
// ============================================================

interface Story {
  id: string;
  name: string;
  avatar: string;
  viewed: boolean;
  isYou?: boolean;
  hasStory?: boolean;
}

interface Chat {
  id: string;
  name: string;
  message: string;
  time: string;
  avatar: string;
  online: boolean;
  unread: number;
  typing?: boolean;
  activeTime?: string;
  wantsToChat?: boolean;
  repliedToStory?: boolean;
}

interface ActivePerson {
  id: string;
  name: string;
  avatar: string;
  status: string;
}

// ============================================================
// MOCK DATA
// ============================================================

const STORIES_DATA: Story[] = [
  { id: '1', name: 'You', avatar: 'https://i.pravatar.cc/150?img=1', viewed: false, isYou: true, hasStory: false },
  { id: '2', name: 'Alex', avatar: 'https://i.pravatar.cc/150?img=2', viewed: false, hasStory: true },
  { id: '3', name: 'Jordan', avatar: 'https://i.pravatar.cc/150?img=3', viewed: true, hasStory: true },
  { id: '4', name: 'Sam', avatar: 'https://i.pravatar.cc/150?img=4', viewed: false, hasStory: true },
];

const CHATS_DATA: Chat[] = [
  {
    id: '1',
    name: 'Alex',
    message: 'Yo, check this out 🔥',
    time: '2m',
    avatar: 'https://i.pravatar.cc/150?img=2',
    online: true,
    unread: 2,
    activeTime: 'Active now',
    repliedToStory: true,
  },
  {
    id: '2',
    name: 'Jordan',
    message: "Let's talk later",
    time: '10m',
    avatar: 'https://i.pravatar.cc/150?img=3',
    online: false,
    unread: 0,
    activeTime: 'Active 5m ago',
  },
  {
    id: '3',
    name: 'Sam',
    message: '😂😂😂',
    time: '1h',
    avatar: 'https://i.pravatar.cc/150?img=4',
    online: true,
    unread: 1,
    typing: true,
    activeTime: 'Typing...',
    wantsToChat: true,
  },
  {
    id: '4',
    name: 'Taylor',
    message: 'See you tomorrow!',
    time: '3h',
    avatar: 'https://i.pravatar.cc/150?img=5',
    online: false,
    unread: 0,
    activeTime: 'Active 1h ago',
  },
  {
    id: '5',
    name: 'Morgan',
    message: 'Thanks for the help 🙏',
    time: '5h',
    avatar: 'https://i.pravatar.cc/150?img=6',
    online: true,
    unread: 0,
    activeTime: 'Active now',
  },
];

const MOCK_ACTIVE_PEOPLE: ActivePerson[] = [
  { id: 'a1', name: 'Alex', avatar: 'https://i.pravatar.cc/150?img=2', status: 'Active now' },
  { id: 'a2', name: 'Jordan', avatar: 'https://i.pravatar.cc/150?img=3', status: 'Wants to chat' },
  { id: 'a3', name: 'Sam', avatar: 'https://i.pravatar.cc/150?img=4', status: 'Replied to story' },
  { id: 'a4', name: 'Morgan', avatar: 'https://i.pravatar.cc/150?img=6', status: 'Typing...' },
  { id: 'a5', name: 'Casey', avatar: 'https://i.pravatar.cc/150?img=7', status: 'Active now' },
  { id: 'a6', name: 'Riley', avatar: 'https://i.pravatar.cc/150?img=9', status: 'Just joined' },
];

const SMART_NUDGES = [
  'Say hey 👋',
  'Ask about their day',
  'They\'re active now',
  'Send a quick hello',
  'Break the ice 🧊',
];

// ============================================================
// CHAT ITEM COMPONENT
// ============================================================

interface ChatItemProps {
  chat: Chat;
  story?: Story;
  onPress: (chat: Chat) => void;
  onStoryPress?: (story: Story) => void;
}

const ChatItem: React.FC<ChatItemProps> = ({ chat, story, onPress, onStoryPress }) => {
  const hasContinueCue = useConversationCue(chat.id);

  const handleAvatarPress = () => {
    if (story?.hasStory && !story.viewed) {
      onStoryPress?.(story);
    } else {
      onPress(chat);
    }
  };

  const getNudge = () => {
    if (chat.online && chat.unread === 0) {
      return SMART_NUDGES[Math.floor(Math.random() * SMART_NUDGES.length)];
    }
    return null;
  };

  const nudge = getNudge();

  return (
    <TouchableFeedback
      style={styles.chatItem}
      onPress={() => onPress(chat)}
      haptic="light"
    >
      <TouchableOpacity onPress={handleAvatarPress} activeOpacity={0.8}>
        <View style={styles.avatarContainer}>
          {story?.hasStory ? (
            <View style={[styles.storyRingSmall, story.viewed && styles.storyRingSmallViewed]}>
              <Image source={{ uri: chat.avatar }} style={styles.avatar} />
            </View>
          ) : (
            <Image source={{ uri: chat.avatar }} style={styles.avatar} />
          )}
          {chat.online && <View style={styles.onlineDot} />}
        </View>
      </TouchableOpacity>

      <View style={styles.chatInfo}>
        <View style={styles.chatHeader}>
          <View style={styles.nameRow}>
            <Text style={styles.chatName}>{chat.name}</Text>
            {chat.online && chat.unread > 0 && <MoodIndicator mood="active" size="small" />}
            {chat.wantsToChat && (
              <View style={styles.wantsToChatBadge}>
                <Text style={styles.wantsToChatText}>💬</Text>
              </View>
            )}
            {chat.repliedToStory && (
              <View style={styles.storyReplyBadge}>
                <Text style={styles.storyReplyText}>📸</Text>
              </View>
            )}
          </View>
          <Text style={styles.chatTime}>{chat.time}</Text>
        </View>

        <View style={styles.messageRow}>
          {chat.typing ? (
            <Text style={styles.typingText}>Typing...</Text>
          ) : (
            <Text
              style={[styles.chatMessage, chat.unread > 0 && styles.unreadMessage]}
              numberOfLines={1}
            >
              {chat.message}
            </Text>
          )}

          {chat.unread > 0 && !chat.typing && (
            <View style={styles.unreadBadge}>
              <Text style={styles.unreadText}>{chat.unread}</Text>
            </View>
          )}
        </View>

        {/* 🔥 PHASE 9.3: Active time indicator */}
        <View style={styles.activeTimeRow}>
          {chat.online ? (
            <View style={styles.activeDot} />
          ) : null}
          <Text style={[styles.activeTimeText, chat.online && styles.activeTimeOnline]}>
            {chat.activeTime}
          </Text>
        </View>

        {/* 🔥 PHASE 9.3: Smart nudge for inactive chats */}
        {nudge && (
          <View style={styles.nudgeContainer}>
            <Text style={styles.nudgeText}>{nudge}</Text>
          </View>
        )}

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

export default function ChatListScreen() {
  const navigation = useNavigation<any>();
  const [stories, setStories] = useState<Story[]>(STORIES_DATA);
  const [chats, setChats] = useState<Chat[]>(CHATS_DATA);
  const [refreshing, setRefreshing] = useState(false);
  const [showMoodSelector, setShowMoodSelector] = useState(false);

  const { mood, loadUserState } = useUserStore();

  useEffect(() => {
    loadUserState();
  }, []);

  useFocusEffect(
    useCallback(() => {
      CHATS_DATA.forEach(chat => {
        if (chat.avatar) Image.prefetch(chat.avatar);
      });
      STORIES_DATA.forEach(story => {
        if (story.avatar) Image.prefetch(story.avatar);
      });
    }, [])
  );

  const handleRefresh = useCallback(() => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1000);
  }, []);

  const handleStoryPress = (story: Story) => {
    setStories(prev =>
      prev.map(s => (s.id === story.id ? { ...s, viewed: true } : s))
    );

    navigation.navigate('StoryViewer', {
      stories: [
        {
          id: story.id,
          name: story.name,
          avatar: story.avatar,
          imageUrl: `https://picsum.photos/800/1400?random=${Math.floor(Math.random() * 100)}`,
          duration: 5,
        },
        {
          id: story.id + '_2',
          name: story.name,
          avatar: story.avatar,
          imageUrl: `https://picsum.photos/800/1400?random=${Math.floor(Math.random() * 100) + 50}`,
          duration: 5,
        },
      ],
      initialIndex: 0,
    });
  };

  const handleChatPress = (chat: Chat) => {
    setChats(prev =>
      prev.map(c => (c.id === chat.id ? { ...c, unread: 0 } : c))
    );

    navigation.navigate('Conversation', {
      chatId: chat.id,
      name: chat.name,
      avatar: chat.avatar,
      online: chat.online,
    });
  };

  const handleActivePersonPress = (person: ActivePerson) => {
    navigation.navigate('Conversation', {
      chatId: person.id,
      name: person.name,
      avatar: person.avatar,
      online: true,
    });
  };

  const handleNewChat = () => {
    navigation.navigate('NewMessage');
  };

  const handleStartMatch = () => {
    navigation.navigate('LiveMatch');
  };

  const renderStory = ({ item }: { item: Story }) => (
    <TouchableFeedback
      style={styles.storyItem}
      onPress={() => handleStoryPress(item)}
      haptic="light"
    >
      <View style={[styles.storyRingLarge, item.viewed && styles.storyRingLargeViewed]}>
        <Image source={{ uri: item.avatar }} style={styles.storyAvatar} />
        {item.isYou && (
          <View style={styles.addStoryBadge}>
            <Ionicons name="add" size={14} color="#FFF" />
          </View>
        )}
      </View>
      <Text style={styles.storyName} numberOfLines={1}>
        {item.name}
      </Text>
    </TouchableFeedback>
  );

  const renderHeader = () => (
    <>
      <FirstChecklist />

      {/* 🔥 PHASE 9.3: People Active Now strip */}
      <View style={styles.activePeopleSection}>
        <View style={styles.activePeopleHeader}>
          <Text style={styles.activePeopleTitle}>Active now</Text>
          <TouchableOpacity onPress={handleStartMatch}>
            <View style={styles.startMatchMini}>
              <Text style={styles.startMatchMiniIcon}>⚡</Text>
              <Text style={styles.startMatchMiniText}>Match</Text>
            </View>
          </TouchableOpacity>
        </View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.activePeopleList}
        >
          {MOCK_ACTIVE_PEOPLE.map((person) => (
            <TouchableOpacity
              key={person.id}
              style={styles.activePerson}
              onPress={() => handleActivePersonPress(person)}
              activeOpacity={0.7}
            >
              <View style={styles.activePersonAvatarContainer}>
                <Image source={{ uri: person.avatar }} style={styles.activePersonAvatar} />
                <View style={styles.activePersonDot} />
              </View>
              <Text style={styles.activePersonName} numberOfLines={1}>
                {person.name}
              </Text>
              <Text style={styles.activePersonStatus} numberOfLines={1}>
                {person.status}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Stories row */}
      <View style={styles.storiesContainer}>
        <FlatList
          data={stories}
          renderItem={renderStory}
          keyExtractor={(item) => item.id}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.storiesContent}
        />
      </View>
    </>
  );

  const getStoryForChat = (chat: Chat): Story | undefined => {
    return stories.find(s => s.name === chat.name && s.hasStory);
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.background} />

      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Text style={styles.headerTitle}>Chats</Text>
          <TouchableOpacity onPress={() => setShowMoodSelector(true)}>
            <MoodIndicator mood={mood} />
          </TouchableOpacity>
        </View>
        <View style={styles.headerActions}>
          <NotificationBell />
          <TouchableFeedback style={styles.headerButton} haptic="light">
            <Ionicons name="camera-outline" size={24} color="#FFF" />
          </TouchableFeedback>
          <TouchableFeedback style={styles.headerButton} onPress={handleNewChat} haptic="light">
            <Ionicons name="create-outline" size={24} color="#FFF" />
          </TouchableFeedback>
        </View>
      </View>

      <FlatList
        data={chats}
        renderItem={({ item }) => (
          <ChatItem
            chat={item}
            story={getStoryForChat(item)}
            onPress={handleChatPress}
            onStoryPress={handleStoryPress}
          />
        )}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={renderHeader}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={Colors.primary}
            colors={[Colors.primary]}
          />
        }
        initialNumToRender={8}
        maxToRenderPerBatch={5}
        windowSize={5}
        removeClippedSubviews={true}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="chatbubbles-outline" size={64} color={Colors.text.tertiary} />
            <Text style={styles.emptyTitle}>Start a conversation</Text>
            <Text style={styles.emptySubtext}>Your messages will appear here.</Text>
            <TouchableFeedback
              style={styles.emptyButton}
              haptic="light"
              glow="primary"
              onPress={handleNewChat}
            >
              <Text style={styles.emptyButtonText}>New Chat</Text>
            </TouchableFeedback>
          </View>
        }
      />

      <MoodSelector visible={showMoodSelector} onClose={() => setShowMoodSelector(false)} />
    </SafeAreaView>
  );
}

// ============================================================
// STYLES
// ============================================================

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 0.5,
    borderBottomColor: Colors.border,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerTitle: {
    color: Colors.text.primary,
    fontSize: 28,
    fontWeight: '700',
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  headerButton: {
    padding: 4,
  },
  // 🔥 PHASE 9.3: Active People Section
  activePeopleSection: {
    paddingVertical: 12,
    borderBottomWidth: 0.5,
    borderBottomColor: Colors.border,
  },
  activePeopleHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginBottom: 10,
  },
  activePeopleTitle: {
    color: Colors.text.primary,
    fontSize: 15,
    fontWeight: '600',
  },
  startMatchMini: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.primary + '20',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    gap: 4,
  },
  startMatchMiniIcon: {
    fontSize: 12,
  },
  startMatchMiniText: {
    color: Colors.primary,
    fontSize: 12,
    fontWeight: '600',
  },
  activePeopleList: {
    paddingHorizontal: 12,
    gap: 12,
  },
  activePerson: {
    alignItems: 'center',
    width: 64,
  },
  activePersonAvatarContainer: {
    position: 'relative',
    marginBottom: 4,
  },
  activePersonAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
  },
  activePersonDot: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: Colors.online,
    borderWidth: 2,
    borderColor: Colors.background,
  },
  activePersonName: {
    color: Colors.text.primary,
    fontSize: 11,
    fontWeight: '500',
    textAlign: 'center',
  },
  activePersonStatus: {
    color: Colors.text.tertiary,
    fontSize: 9,
    textAlign: 'center',
    marginTop: 1,
  },
  // Stories
  storiesContainer: {
    paddingVertical: 6,
    borderBottomWidth: 0.5,
    borderBottomColor: Colors.border,
    maxHeight: 80,
  },
  storiesContent: {
    paddingHorizontal: 12,
  },
  storyItem: {
    alignItems: 'center',
    marginHorizontal: 6,
    width: 68,
  },
  storyRingLarge: {
    padding: 2,
    borderRadius: 50,
    borderWidth: 2,
    borderColor: Colors.primary,
    shadowColor: Colors.primary,
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 2,
  },
  storyRingLargeViewed: {
    borderColor: Colors.border,
    shadowOpacity: 0,
    elevation: 0,
  },
  storyAvatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
  },
  addStoryBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: Colors.background,
  },
  storyName: {
    color: Colors.text.secondary,
    fontSize: 10,
    marginTop: 3,
    textAlign: 'center',
  },
  listContent: {
    paddingBottom: 20,
  },
  chatItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  avatarContainer: {
    position: 'relative',
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
  },
  storyRingSmall: {
    padding: 2,
    borderRadius: 28,
    borderWidth: 2,
    borderColor: Colors.primary,
    shadowColor: Colors.primary,
    shadowOpacity: 0.25,
    shadowRadius: 3,
    elevation: 2,
  },
  storyRingSmallViewed: {
    borderColor: Colors.border,
    shadowOpacity: 0,
    elevation: 0,
  },
  onlineDot: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: Colors.online,
    borderWidth: 2,
    borderColor: Colors.background,
  },
  chatInfo: {
    flex: 1,
    marginLeft: 12,
  },
  chatHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 2,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  chatName: {
    color: Colors.text.primary,
    fontSize: 16,
    fontWeight: '600',
  },
  wantsToChatBadge: {
    marginLeft: 4,
  },
  wantsToChatText: {
    fontSize: 12,
  },
  storyReplyBadge: {
    marginLeft: 4,
  },
  storyReplyText: {
    fontSize: 12,
  },
  chatTime: {
    color: Colors.text.tertiary,
    fontSize: 12,
  },
  messageRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 1,
  },
  chatMessage: {
    color: Colors.text.tertiary,
    fontSize: 14,
    flex: 1,
  },
  unreadMessage: {
    color: Colors.text.primary,
    fontWeight: '500',
  },
  typingText: {
    color: Colors.typing,
    fontSize: 13,
    fontStyle: 'italic',
  },
  unreadBadge: {
    backgroundColor: Colors.unread,
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 6,
    marginLeft: 8,
  },
  unreadText: {
    color: '#FFF',
    fontSize: 11,
    fontWeight: '700',
  },
  // 🔥 PHASE 9.3: Active time + Nudge
  activeTimeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 3,
  },
  activeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.online,
    marginRight: 4,
  },
  activeTimeText: {
    color: Colors.text.tertiary,
    fontSize: 11,
  },
  activeTimeOnline: {
    color: Colors.online,
  },
  nudgeContainer: {
    marginTop: 4,
  },
  nudgeText: {
    color: Colors.primary,
    fontSize: 11,
    fontStyle: 'italic',
    opacity: 0.8,
  },
  continueCue: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
    gap: 4,
  },
  continueCueText: {
    color: Colors.primary,
    fontSize: 11,
    fontWeight: '500',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 100,
  },
  emptyTitle: {
    color: Colors.text.primary,
    fontSize: 20,
    fontWeight: '600',
    marginTop: 16,
  },
  emptySubtext: {
    color: Colors.text.tertiary,
    fontSize: 14,
    marginTop: 8,
    textAlign: 'center',
  },
  emptyButton: {
    marginTop: 24,
    backgroundColor: Colors.primary,
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 30,
    ...Colors.glow.primary,
  },
  emptyButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});