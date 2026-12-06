import React, { useState, useCallback, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, SectionList, StatusBar, RefreshControl, TextInput, Platform, Animated } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { Colors } from '../theme/colors';
import TouchableFeedback from '../components/TouchableFeedback';
import ActiveNowRow from '../components/ActiveNowRow';
import FriendCard from '../components/FriendCard';

// ── TYPES ────────────────────────────────────────────

interface ActiveUser { id: string; name: string; avatar: string; mood?: string; }
interface Friend { id: string; name: string; avatar: string; online?: boolean; subtext?: string; mood?: string; }
interface Suggestion { id: string; name: string; avatar: string; subtext?: string; mood?: string; }
interface SectionData { title: string; subtitle?: string; data: any[]; type: 'recent' | 'friends' | 'suggestions' | 'more_friends' | 'more_suggestions'; }

// ── MOCK DATA ─────────────────────────────────────────

const MOCK_ACTIVE_NOW: ActiveUser[] = [
  { id: 'a1', name: 'Alex', avatar: 'https://i.pravatar.cc/150?img=2', mood: '😊' },
  { id: 'a2', name: 'Jordan', avatar: 'https://i.pravatar.cc/150?img=3', mood: '🎧' },
  { id: 'a3', name: 'Sam', avatar: 'https://i.pravatar.cc/150?img=4', mood: '💭' },
  { id: 'a4', name: 'Taylor', avatar: 'https://i.pravatar.cc/150?img=5', mood: '✨' },
  { id: 'a5', name: 'Morgan', avatar: 'https://i.pravatar.cc/150?img=6', mood: '🌙' },
  { id: 'a6', name: 'Casey', avatar: 'https://i.pravatar.cc/150?img=7', mood: '☕' },
];

const MOCK_RECENT_FRIENDS: Friend[] = [
  { id: 'r1', name: 'Alex', avatar: 'https://i.pravatar.cc/150?img=2', online: true, subtext: 'You shared a calm evening 🌙', mood: '😊' },
  { id: 'r2', name: 'Sam', avatar: 'https://i.pravatar.cc/150?img=4', online: true, subtext: 'Active now', mood: '💭' },
  { id: 'r3', name: 'Jordan', avatar: 'https://i.pravatar.cc/150?img=3', online: false, subtext: 'Chatted yesterday', mood: '🎧' },
];

const MOCK_ALL_FRIENDS: Friend[] = [
  { id: 'f1', name: 'Alex', avatar: 'https://i.pravatar.cc/150?img=2', online: true, subtext: 'Feeling creative ✨', mood: '😊' },
  { id: 'f2', name: 'Jordan', avatar: 'https://i.pravatar.cc/150?img=3', online: false, subtext: 'Last seen 2h ago', mood: '🎧' },
  { id: 'f3', name: 'Sam', avatar: 'https://i.pravatar.cc/150?img=4', online: true, subtext: 'Deep in thought 💭', mood: '💭' },
  { id: 'f4', name: 'Taylor', avatar: 'https://i.pravatar.cc/150?img=5', online: false, subtext: 'Last seen yesterday', mood: '✨' },
  { id: 'f5', name: 'Morgan', avatar: 'https://i.pravatar.cc/150?img=6', online: true, subtext: 'Night owl mode 🌙', mood: '🌙' },
  { id: 'f6', name: 'Casey', avatar: 'https://i.pravatar.cc/150?img=7', online: false, subtext: 'Last seen 3h ago', mood: '☕' },
  { id: 'f7', name: 'Riley', avatar: 'https://i.pravatar.cc/150?img=9', online: true, subtext: 'Vibing to music 🎧', mood: '🎵' },
  { id: 'f8', name: 'Quinn', avatar: 'https://i.pravatar.cc/150?img=10', online: false, subtext: 'Last seen 1d ago', mood: '📚' },
  { id: 'f9', name: 'Dakota', avatar: 'https://i.pravatar.cc/150?img=17', online: true, subtext: 'Active now', mood: '🔥' },
  { id: 'f10', name: 'Finley', avatar: 'https://i.pravatar.cc/150?img=18', online: false, subtext: 'Last seen 5h ago', mood: '🧘' },
];

const MOCK_SUGGESTIONS: Suggestion[] = [
  { id: 's1', name: 'Emma Watson', avatar: 'https://i.pravatar.cc/150?img=32', subtext: 'Active around the same time as you', mood: '🌙' },
  { id: 's2', name: 'Chris Evans', avatar: 'https://i.pravatar.cc/150?img=12', subtext: 'Shares your music vibe 🎧', mood: '🎧' },
  { id: 's3', name: 'Zendaya', avatar: 'https://i.pravatar.cc/150?img=25', subtext: 'Also loves late-night talks', mood: '💭' },
  { id: 's4', name: 'Tom Holland', avatar: 'https://i.pravatar.cc/150?img=28', subtext: 'Nearby and often online at night', mood: '✨' },
  { id: 's5', name: 'Billie Eilish', avatar: 'https://i.pravatar.cc/150?img=40', subtext: 'Shares your calm energy 🌙', mood: '🌙' },
  { id: 's6', name: 'Timothée', avatar: 'https://i.pravatar.cc/150?img=44', subtext: 'Fellow night thinker', mood: '💭' },
];

// ── COMPONENT ─────────────────────────────────────────

export default function FriendsScreen() {
  const navigation = useNavigation<any>();
  const [refreshing, setRefreshing] = useState(false);
  const [activeUsers] = useState<ActiveUser[]>(MOCK_ACTIVE_NOW);
  const [pendingRequests, setPendingRequests] = useState<Record<string, boolean>>({});
  const [visibleFriends] = useState(MOCK_ALL_FRIENDS.slice(0, 6));
  const [visibleSuggestions] = useState(MOCK_SUGGESTIONS.slice(0, 3));
  const [search, setSearch] = useState('');
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, { toValue: 1, duration: 400, useNativeDriver: true }).start();
  }, []);

  const handleRefresh = useCallback(() => { setRefreshing(true); setTimeout(() => setRefreshing(false), 1000); }, []);

  const handleActiveUserPress = (user: ActiveUser) => {
    navigation.navigate('Conversation', { chatId: user.id, name: user.name, avatar: user.avatar, online: true });
  };

  const handleFriendPress = (friend: Friend) => {
    navigation.navigate('UserProfile', { userId: friend.id });
  };

  const handleMessagePress = (friend: Friend) => {
    navigation.navigate('Conversation', { chatId: friend.id, name: friend.name, avatar: friend.avatar, online: friend.online || false });
  };

  const handleSayHi = (suggestion: Suggestion) => {
    if (pendingRequests[suggestion.id]) return;
    setPendingRequests(prev => ({ ...prev, [suggestion.id]: true }));
  };

  const handleMoreFriends = () => navigation.navigate('FriendsList');
  const handleMoreSuggestions = () => navigation.navigate('SuggestionsList');
  const handleDiscoverPress = () => navigation.navigate('Discover');
  const handleScanQR = () => navigation.navigate('QRCode', { screen: 'scan' });
  const handleMyQR = () => navigation.navigate('QRCode', { screen: 'myCode' });

  const q = search.toLowerCase().trim();
  const filteredRecent = q ? MOCK_RECENT_FRIENDS.filter(f => f.name.toLowerCase().includes(q)) : MOCK_RECENT_FRIENDS;
  const filteredFriends = q ? MOCK_ALL_FRIENDS.filter(f => f.name.toLowerCase().includes(q)) : visibleFriends;
  const filteredSuggestions = q ? MOCK_SUGGESTIONS.filter(s => s.name.toLowerCase().includes(q)) : visibleSuggestions;

  const sections: SectionData[] = [
    ...(filteredRecent.length > 0 ? [{ title: 'Recently Interacted', subtitle: 'Shared moments', data: filteredRecent, type: 'recent' as const }] : []),
    { title: `Your Friends (${MOCK_ALL_FRIENDS.length})`, subtitle: `${MOCK_ALL_FRIENDS.filter(f => f.online).length} online now`, data: [...filteredFriends.slice(0, 6), { id: 'more_friends', type: 'more' }], type: 'friends' as const },
    { title: 'People Around Your Vibe', subtitle: 'Folks active around the same time as you', data: [...filteredSuggestions.slice(0, 3), { id: 'more_suggestions', type: 'more' }], type: 'suggestions' as const },
  ];

  const renderSectionHeader = (title: string, subtitle?: string) => (
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {subtitle && <Text style={styles.sectionSubtitle}>{subtitle}</Text>}
    </View>
  );

  const renderItem = ({ item, section }: { item: any; section: SectionData }) => {
    if (item.type === 'more') {
      const isFriends = section.type === 'friends';
      return (
        <TouchableFeedback style={styles.moreCard} onPress={isFriends ? handleMoreFriends : handleMoreSuggestions} haptic="light">
          <View style={styles.moreDots}><View style={styles.dot} /><View style={styles.dot} /><View style={styles.dot} /></View>
          <Text style={styles.moreText}>{isFriends ? 'More friends' : 'More people'}</Text>
          <Ionicons name="chevron-forward" size={16} color={Colors.text.tertiary} />
        </TouchableFeedback>
      );
    }
    const isSuggestion = section.type === 'suggestions';
    const isPending = pendingRequests[item.id];
    return (
      <FriendCard
        id={item.id} name={item.name} avatar={item.avatar}
        online={item.online} subtext={isPending ? 'Request sent ✨' : item.subtext}
        mood={item.mood}
        isFriend={!isSuggestion}
        onPress={() => isSuggestion ? handleSayHi(item) : handleFriendPress(item)}
        onActionPress={() => isSuggestion ? handleSayHi(item) : handleMessagePress(item)}
        actionLabel={isSuggestion ? (isPending ? 'Sent ✨' : 'Say hi ✨') : 'Message'}
        actionIcon={isSuggestion ? (isPending ? 'time-outline' : 'hand-left-outline') : 'chatbubble-outline'}
        actionDisabled={isPending}
      />
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.background} />
      <Animated.View style={{ flex: 1, opacity: fadeAnim }}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Friends</Text>
          <View style={styles.headerActions}>
            <TouchableFeedback style={styles.headerIconButton} onPress={handleDiscoverPress} haptic="light">
              <Ionicons name="person-add-outline" size={22} color={Colors.text.primary} />
            </TouchableFeedback>
            <TouchableFeedback style={styles.headerIconButton} onPress={handleScanQR} haptic="light">
              <Ionicons name="qr-code-outline" size={22} color={Colors.text.primary} />
            </TouchableFeedback>
            <TouchableFeedback style={styles.headerIconButton} onPress={handleMyQR} haptic="light">
              <Ionicons name="share-outline" size={22} color={Colors.text.primary} />
            </TouchableFeedback>
          </View>
        </View>

        <View style={styles.searchContainer}>
          <Ionicons name="search" size={18} color={Colors.text.tertiary} />
          <TextInput style={styles.searchInput} value={search} onChangeText={setSearch} placeholder="Search by name or vibe..." placeholderTextColor={Colors.text.tertiary} autoCorrect={false} />
          {search !== '' && (
            <TouchableFeedback onPress={() => setSearch('')} haptic="light">
              <Ionicons name="close-circle" size={18} color={Colors.text.tertiary} />
            </TouchableFeedback>
          )}
        </View>

        <SectionList
          sections={sections}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          renderSectionHeader={({ section: { title, subtitle } }) => renderSectionHeader(title, subtitle)}
          ListHeaderComponent={<ActiveNowRow users={activeUsers} onPress={handleActiveUserPress} />}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          stickySectionHeadersEnabled={false}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor={Colors.primary} colors={[Colors.primary]} />}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Ionicons name="people-outline" size={48} color={Colors.text.tertiary} />
              <Text style={styles.emptyTitle}>Your room is quiet for now 🌙</Text>
              <Text style={styles.emptySubtitle}>People who share your vibe will show up here.</Text>
            </View>
          }
        />
      </Animated.View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 0.5, borderBottomColor: Colors.border },
  headerTitle: { color: Colors.text.primary, fontSize: 28, fontWeight: '700' },
  headerActions: { flexDirection: 'row', gap: 16 },
  headerIconButton: { padding: 4 },
  searchContainer: { flexDirection: 'row', alignItems: 'center', marginHorizontal: 16, marginTop: 12, marginBottom: 4, backgroundColor: Colors.card, borderRadius: 14, paddingHorizontal: 14, paddingVertical: Platform.OS === 'ios' ? 12 : 8, gap: 8, borderWidth: 0.5, borderColor: Colors.border },
  searchInput: { flex: 1, color: Colors.text.primary, fontSize: 15, padding: 0 },
  sectionHeader: { paddingHorizontal: 16, paddingTop: 16, paddingBottom: 6 },
  sectionTitle: { color: Colors.text.secondary, fontSize: 14, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.5 },
  sectionSubtitle: { color: Colors.text.quaternary, fontSize: 11, marginTop: 2, fontStyle: 'italic' },
  listContent: { paddingBottom: 20 },
  moreCard: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 14, marginHorizontal: 16, backgroundColor: Colors.card, borderRadius: 14, marginTop: 4, borderWidth: 0.5, borderColor: Colors.border, borderStyle: 'dashed' },
  moreDots: { flexDirection: 'row', gap: 4, marginRight: 12 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: Colors.text.tertiary },
  moreText: { flex: 1, color: Colors.text.secondary, fontSize: 14, fontWeight: '500' },
  emptyContainer: { alignItems: 'center', paddingTop: 80 },
  emptyTitle: { color: Colors.text.primary, fontSize: 16, fontWeight: '600', marginTop: 12 },
  emptySubtitle: { color: Colors.text.tertiary, fontSize: 13, marginTop: 4, textAlign: 'center' },
});