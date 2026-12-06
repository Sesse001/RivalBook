import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  Image,
  Animated,
  Vibration,
  Platform,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { Colors } from '../theme/colors';
import { useLiveMatch, MatchMode } from '../hooks/useLiveMatch';
import LiveControls from '../components/LiveControls';

const SEARCHING_MESSAGES = [
  'Finding someone near you...',
  'Matching interests...',
  'Almost there...',
  'Someone wants to talk...',
];

const MOOD_TAGS = [
  { id: 'talkative', emoji: '💬', label: 'Talkative' },
  { id: 'gaming', emoji: '🎮', label: 'Gaming' },
  { id: 'chill', emoji: '🧘', label: 'Chill' },
  { id: 'advice', emoji: '💡', label: 'Advice' },
  { id: 'music', emoji: '🎵', label: 'Music' },
  { id: 'funny', emoji: '😂', label: 'Funny' },
];

const PRESENCE_PHRASES = [
  '12 people ready now',
  '8 others looking to talk',
  '15 people active nearby',
  '10 matches waiting',
];

const LiveMatchScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const [selectedMode, setSelectedMode] = useState<MatchMode | null>(null);
  const [messageIndex, setMessageIndex] = useState(0);
  const [showConnectionText, setShowConnectionText] = useState(false);
  const [showExitOptions, setShowExitOptions] = useState(false);
  const [showDelight, setShowDelight] = useState(false);
  const [selectedMoods, setSelectedMoods] = useState<string[]>([]);
  const [presencePhrase] = useState(
    PRESENCE_PHRASES[Math.floor(Math.random() * PRESENCE_PHRASES.length)]
  );
  const [showPostMatchOptions, setShowPostMatchOptions] = useState(false);

  const { isSearching, isConnected, matchedUser, mode, startMatching, cancelMatching, endSession } = useLiveMatch();

  const pulseAnim = useRef(new Animated.Value(1)).current;
  const zoomAnim = useRef(new Animated.Value(1)).current;
  const avatarFadeAnim = useRef(new Animated.Value(0)).current;
  const gradientAnim = useRef(new Animated.Value(0)).current;
  const exitOverlayAnim = useRef(new Animated.Value(0)).current;
  const delightOpacity = useRef(new Animated.Value(0)).current;
  const presencePulse = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(presencePulse, { toValue: 1.05, duration: 1500, useNativeDriver: true }),
        Animated.timing(presencePulse, { toValue: 1, duration: 1500, useNativeDriver: true }),
      ])
    ).start();
  }, []);

  useEffect(() => {
    if (isSearching) {
      const interval = setInterval(() => {
        setMessageIndex(prev => (prev + 1) % SEARCHING_MESSAGES.length);
      }, 1200);
      return () => clearInterval(interval);
    }
  }, [isSearching]);

  useEffect(() => {
    if (isSearching) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, { toValue: 1.02, duration: 800, useNativeDriver: true }),
          Animated.timing(pulseAnim, { toValue: 0.98, duration: 800, useNativeDriver: true }),
        ])
      ).start();
    } else {
      pulseAnim.setValue(1);
    }
  }, [isSearching]);

  useEffect(() => {
    if (isConnected || isSearching) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(gradientAnim, { toValue: 1, duration: 8000, useNativeDriver: false }),
          Animated.timing(gradientAnim, { toValue: 0, duration: 8000, useNativeDriver: false }),
        ])
      ).start();
    }
  }, [isConnected, isSearching]);

  useEffect(() => {
    if (isConnected && matchedUser && !showConnectionText) {
      pulseAnim.setValue(1);
      if (Platform.OS !== 'web') { Vibration.vibrate(10); }
      Animated.sequence([
        Animated.timing(zoomAnim, { toValue: 1.05, duration: 150, useNativeDriver: true }),
        Animated.timing(zoomAnim, { toValue: 1, duration: 200, useNativeDriver: true }),
      ]).start();
      Animated.timing(avatarFadeAnim, { toValue: 1, duration: 300, useNativeDriver: true }).start();
      setShowDelight(true);
      Animated.sequence([
        Animated.timing(delightOpacity, { toValue: 0.6, duration: 300, useNativeDriver: true }),
        Animated.timing(delightOpacity, { toValue: 0, duration: 500, useNativeDriver: true }),
      ]).start(() => setShowDelight(false));
      setShowConnectionText(true);
      setTimeout(() => {
        setShowConnectionText(false);
        setShowPostMatchOptions(true);
      }, 1200);
    }
  }, [isConnected, matchedUser]);

  const toggleMood = (moodId: string) => {
    setSelectedMoods(prev =>
      prev.includes(moodId) ? prev.filter(id => id !== moodId) : prev.length < 3 ? [...prev, moodId] : prev
    );
  };

  const handleModeSelect = (mode: MatchMode) => {
    Animated.sequence([
      Animated.timing(zoomAnim, { toValue: 0.96, duration: 40, useNativeDriver: true }),
      Animated.timing(zoomAnim, { toValue: 1, duration: 80, useNativeDriver: true }),
    ]).start();
    setSelectedMode(mode);
    setTimeout(() => { startMatching(mode); }, 100);
  };

  const handleStartMatch = () => { handleModeSelect('video'); };

  const handleCancel = () => { cancelMatching(); setSelectedMode(null); };

  const handleEnd = () => {
    Animated.timing(exitOverlayAnim, { toValue: 1, duration: 150, useNativeDriver: true }).start();
    setShowExitOptions(true);
    setShowPostMatchOptions(false);
  };

  const handleFindAnother = () => {
    setShowExitOptions(false);
    setShowPostMatchOptions(false);
    exitOverlayAnim.setValue(0);
    endSession();
    setSelectedMode(null);
    if (mode) { setTimeout(() => { startMatching(mode); }, 200); }
  };

  const handleContinueChat = () => {
    setShowPostMatchOptions(false);
    if (matchedUser) {
      navigation.navigate('Conversation', {
        chatId: matchedUser.id, name: matchedUser.name, avatar: matchedUser.avatar, online: true,
      });
    }
  };

  const handleAddFriend = () => {
    setShowPostMatchOptions(false);
    if (matchedUser) {
      navigation.navigate('UserProfile', { userId: matchedUser.id });
    }
  };

  const handleBackToDiscover = () => {
    endSession();
    navigation.navigate('MainTabs', { screen: 'Home' });
  };

  const handleBack = () => {
    if (isConnected) { handleEnd(); }
    else if (isSearching) { cancelMatching(); setSelectedMode(null); }
    else { navigation.goBack(); }
  };

  if (!selectedMode && !isSearching && !isConnected) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor={Colors.background} />
        <View style={styles.header}>
          <TouchableOpacity onPress={handleBack} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color={Colors.text.primary} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Quick Match</Text>
          <View style={{ width: 40 }} />
        </View>
        <ScrollView style={styles.matchScrollView} contentContainerStyle={styles.matchScrollContent} showsVerticalScrollIndicator={false}>
          <Animated.View style={[styles.presenceContainer, { transform: [{ scale: presencePulse }] }]}>
            <View style={styles.presenceDot} />
            <Text style={styles.presenceText}>{presencePhrase}</Text>
          </Animated.View>
          <Text style={styles.sectionTitle}>Choose mode</Text>
          <TouchableOpacity style={styles.modeCard} onPress={() => handleModeSelect('video')} activeOpacity={0.8}>
            <View style={[styles.modeIcon, { backgroundColor: Colors.primary + '20' }]}>
              <Ionicons name="videocam" size={32} color={Colors.primary} />
            </View>
            <View style={styles.modeInfo}>
              <Text style={styles.modeTitle}>Video Call</Text>
              <Text style={styles.modeDescription}>Face to face conversation</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={Colors.text.tertiary} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.modeCard} onPress={() => handleModeSelect('voice')} activeOpacity={0.8}>
            <View style={[styles.modeIcon, { backgroundColor: Colors.online + '20' }]}>
              <Ionicons name="call" size={32} color={Colors.online} />
            </View>
            <View style={styles.modeInfo}>
              <Text style={styles.modeTitle}>Voice Call</Text>
              <Text style={styles.modeDescription}>Just talk, no camera</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={Colors.text.tertiary} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.modeCard} onPress={() => handleModeSelect('text')} activeOpacity={0.8}>
            <View style={[styles.modeIcon, { backgroundColor: '#9C27B0' + '20' }]}>
              <Ionicons name="chatbubble" size={32} color="#9C27B0" />
            </View>
            <View style={styles.modeInfo}>
              <Text style={styles.modeTitle}>Text Chat</Text>
              <Text style={styles.modeDescription}>Start with messages</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={Colors.text.tertiary} />
          </TouchableOpacity>
          <Text style={styles.sectionTitle}>Your mood</Text>
          <Text style={styles.sectionSubtitle}>Optional — helps find better matches</Text>
          <View style={styles.moodContainer}>
            {MOOD_TAGS.map((mood) => (
              <TouchableOpacity
                key={mood.id}
                style={[styles.moodTag, selectedMoods.includes(mood.id) && styles.moodTagSelected]}
                onPress={() => toggleMood(mood.id)} activeOpacity={0.7}
              >
                <Text style={styles.moodEmoji}>{mood.emoji}</Text>
                <Text style={[styles.moodLabel, selectedMoods.includes(mood.id) && styles.moodLabelSelected]}>{mood.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
          <TouchableOpacity style={styles.bigMatchButton} onPress={handleStartMatch} activeOpacity={0.9}>
            <Text style={styles.bigMatchIcon}>⚡</Text>
            <Text style={styles.bigMatchText}>Start Match</Text>
            <Text style={styles.bigMatchSubtext}>Connect with someone instantly</Text>
          </TouchableOpacity>
        </ScrollView>
      </SafeAreaView>
    );
  }

  if (isSearching) {
    const gradientStyle = {
      backgroundColor: gradientAnim.interpolate({
        inputRange: [0, 0.5, 1],
        outputRange: ['#1a1a2e', '#16213e', '#1a1a2e'],
      }),
    };
    return (
      <Animated.View style={[styles.container, gradientStyle]}>
        <StatusBar barStyle="light-content" backgroundColor="#1a1a2e" />
        <View style={styles.header}>
          <TouchableOpacity onPress={handleCancel} style={styles.backButton}>
            <Ionicons name="close" size={24} color={Colors.text.primary} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Finding someone...</Text>
          <View style={{ width: 40 }} />
        </View>
        <View style={styles.searchingContainer}>
          <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
            <View style={styles.placeholderAvatar}>
              <Ionicons name="person" size={50} color={Colors.text.tertiary} />
            </View>
          </Animated.View>
          <Text style={styles.searchingText}>{SEARCHING_MESSAGES[messageIndex]}</Text>
          <Text style={styles.searchingSubtext}>{mode === 'video' ? 'Video' : mode === 'voice' ? 'Voice' : 'Text'} match</Text>
          <View style={styles.searchTips}>
            <Text style={styles.tipText}>💡 Be yourself</Text>
            <Text style={styles.tipText}>💡 Start with a smile</Text>
            <Text style={styles.tipText}>💡 Ask about their day</Text>
          </View>
        </View>
      </Animated.View>
    );
  }

  const gradientStyle = {
    backgroundColor: gradientAnim.interpolate({
      inputRange: [0, 0.5, 1],
      outputRange: ['#0a0a0a', '#121212', '#0a0a0a'],
    }),
  };

  return (
    <Animated.View style={[styles.sessionContainer, gradientStyle]}>
      <StatusBar barStyle="light-content" backgroundColor="#000000" />
      <Animated.View style={[styles.videoPlaceholder, { transform: [{ scale: zoomAnim }] }]}>
        {showDelight && (
          <Animated.View style={[styles.delightOverlay, { opacity: delightOpacity }]}>
            <View style={styles.delightGlow} />
          </Animated.View>
        )}
        {matchedUser && (
          <>
            <Animated.Image source={{ uri: matchedUser.avatar }} style={[styles.matchedAvatar, { opacity: avatarFadeAnim }]} />
            <Animated.Text style={[styles.matchedName, { opacity: avatarFadeAnim }]}>{matchedUser.name}</Animated.Text>
            {mode === 'video' && (
              <View style={styles.selfVideo}>
                <Image source={{ uri: 'https://i.pravatar.cc/150?img=1' }} style={styles.selfAvatar} />
              </View>
            )}
            {showConnectionText && (
              <Animated.View style={[styles.connectionOverlay, { opacity: showConnectionText ? 1 : 0 }]}>
                <Text style={styles.connectionText}>You're connected!</Text>
              </Animated.View>
            )}
          </>
        )}
      </Animated.View>
      {showPostMatchOptions && (
        <View style={styles.postMatchOptions}>
          <Text style={styles.postMatchTitle}>What would you like to do?</Text>
          <View style={styles.postMatchButtons}>
            <TouchableOpacity style={styles.postMatchButton} onPress={handleContinueChat}>
              <Ionicons name="chatbubble" size={20} color="#FFFFFF" />
              <Text style={styles.postMatchButtonText}>Continue Chat</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.postMatchButtonOutline} onPress={handleFindAnother}>
              <Ionicons name="refresh" size={20} color={Colors.primary} />
              <Text style={styles.postMatchButtonOutlineText}>Next Person</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.postMatchButtonOutline} onPress={handleAddFriend}>
              <Ionicons name="person-add" size={20} color={Colors.online} />
              <Text style={[styles.postMatchButtonOutlineText, { color: Colors.online }]}>Add Friend</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
      <LiveControls onEnd={handleEnd} isHost={false} />
      {showExitOptions && (
        <Animated.View style={[styles.exitOverlay, { opacity: exitOverlayAnim }]}>
          <View style={styles.exitContent}>
            <Text style={styles.exitTitle}>Session ended</Text>
            <Text style={styles.exitSubtitle}>That was quick.</Text>
            <TouchableOpacity style={styles.exitButton} onPress={handleFindAnother}>
              <Ionicons name="refresh" size={20} color="#FFFFFF" />
              <Text style={styles.exitButtonText}>Find another</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.exitSecondaryButton} onPress={handleBackToDiscover}>
              <Text style={styles.exitSecondaryText}>Go home</Text>
            </TouchableOpacity>
          </View>
        </Animated.View>
      )}
    </Animated.View>
  );
};

export default LiveMatchScreen;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 0.5, borderBottomColor: Colors.border },
  backButton: { padding: 8 },
  headerTitle: { color: Colors.text.primary, fontSize: 18, fontWeight: '600' },
  matchScrollView: { flex: 1 },
  matchScrollContent: { padding: 20, paddingBottom: 40 },
  presenceContainer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: Colors.card, paddingVertical: 12, paddingHorizontal: 20, borderRadius: 30, marginBottom: 24, alignSelf: 'center', borderWidth: 0.5, borderColor: Colors.border },
  presenceDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: Colors.online, marginRight: 8 },
  presenceText: { color: Colors.text.primary, fontSize: 14, fontWeight: '500' },
  sectionTitle: { color: Colors.text.primary, fontSize: 18, fontWeight: '700', marginBottom: 12, marginTop: 8 },
  sectionSubtitle: { color: Colors.text.tertiary, fontSize: 13, marginBottom: 12, marginTop: -8 },
  modeCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.card, padding: 16, borderRadius: 16, marginBottom: 8, borderWidth: 0.5, borderColor: Colors.border },
  modeIcon: { width: 56, height: 56, borderRadius: 28, justifyContent: 'center', alignItems: 'center', marginRight: 16 },
  modeInfo: { flex: 1 },
  modeTitle: { color: Colors.text.primary, fontSize: 16, fontWeight: '600', marginBottom: 4 },
  modeDescription: { color: Colors.text.tertiary, fontSize: 13 },
  moodContainer: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 28 },
  moodTag: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.card, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, borderWidth: 0.5, borderColor: Colors.border, gap: 6 },
  moodTagSelected: { backgroundColor: Colors.primary + '20', borderColor: Colors.primary },
  moodEmoji: { fontSize: 14 },
  moodLabel: { color: Colors.text.secondary, fontSize: 13, fontWeight: '500' },
  moodLabelSelected: { color: Colors.primary },
  bigMatchButton: { alignItems: 'center', backgroundColor: Colors.primary, padding: 24, borderRadius: 24, ...Colors.glow.primary },
  bigMatchIcon: { fontSize: 36, marginBottom: 8 },
  bigMatchText: { color: '#FFFFFF', fontSize: 22, fontWeight: '700', marginBottom: 4 },
  bigMatchSubtext: { color: 'rgba(255,255,255,0.8)', fontSize: 14 },
  searchingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingBottom: 80 },
  placeholderAvatar: { width: 100, height: 100, borderRadius: 50, backgroundColor: Colors.card, justifyContent: 'center', alignItems: 'center', borderWidth: 2, borderColor: Colors.primary + '40' },
  searchingText: { color: Colors.text.primary, fontSize: 18, fontWeight: '600', marginTop: 24 },
  searchingSubtext: { color: Colors.text.tertiary, fontSize: 14, marginTop: 8 },
  searchTips: { marginTop: 40, alignItems: 'center', gap: 8 },
  tipText: { color: Colors.text.tertiary, fontSize: 13, fontStyle: 'italic' },
  sessionContainer: { flex: 1, backgroundColor: '#000000' },
  videoPlaceholder: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  delightOverlay: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(255, 45, 85, 0.08)', justifyContent: 'center', alignItems: 'center' },
  delightGlow: { width: 200, height: 200, borderRadius: 100, backgroundColor: 'rgba(255, 45, 85, 0.15)', ...Colors.glow.primary },
  matchedAvatar: { width: 120, height: 120, borderRadius: 60, borderWidth: 3, borderColor: Colors.primary },
  matchedName: { color: '#FFFFFF', fontSize: 20, fontWeight: '600', marginTop: 16 },
  selfVideo: { position: 'absolute', top: 60, right: 20, width: 80, height: 80, borderRadius: 12, overflow: 'hidden', borderWidth: 2, borderColor: Colors.primary },
  selfAvatar: { width: '100%', height: '100%' },
  connectionOverlay: { position: 'absolute', bottom: 100, backgroundColor: 'rgba(255, 45, 85, 0.15)', paddingHorizontal: 20, paddingVertical: 10, borderRadius: 30 },
  connectionText: { color: Colors.primary, fontSize: 16, fontWeight: '600' },
  postMatchOptions: { position: 'absolute', bottom: 140, left: 20, right: 20, backgroundColor: 'rgba(0,0,0,0.9)', borderRadius: 24, padding: 20 },
  postMatchTitle: { color: '#FFFFFF', fontSize: 16, fontWeight: '600', textAlign: 'center', marginBottom: 16 },
  postMatchButtons: { gap: 8 },
  postMatchButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: Colors.primary, paddingVertical: 14, borderRadius: 20, gap: 8 },
  postMatchButtonText: { color: '#FFFFFF', fontSize: 15, fontWeight: '600' },
  postMatchButtonOutline: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: 'transparent', paddingVertical: 12, borderRadius: 20, borderWidth: 1, borderColor: Colors.border, gap: 8 },
  postMatchButtonOutlineText: { color: Colors.primary, fontSize: 14, fontWeight: '500' },
  exitOverlay: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0, 0, 0, 0.85)', justifyContent: 'center', alignItems: 'center' },
  exitContent: { alignItems: 'center', padding: 30 },
  exitTitle: { color: '#FFFFFF', fontSize: 24, fontWeight: '700', marginBottom: 8 },
  exitSubtitle: { color: Colors.text.secondary, fontSize: 16, marginBottom: 40 },
  exitButton: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.primary, paddingHorizontal: 30, paddingVertical: 16, borderRadius: 30, gap: 10, marginBottom: 16 },
  exitButtonText: { color: '#FFFFFF', fontSize: 16, fontWeight: '600' },
  exitSecondaryButton: { paddingVertical: 12 },
  exitSecondaryText: { color: Colors.text.secondary, fontSize: 15 },
});