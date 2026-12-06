import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, ScrollView, Animated, Modal, Pressable, Dimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { Colors } from '../theme/colors';
import { getOnlineUsers } from '../data/mockUsers';
import { subscribeToOnlineCount } from '../services/presenceService';

const { height } = Dimensions.get('window');

// ── ROTATING SIGNALS ─────────────────────────────────

const ROTATING_SIGNALS = [
  (name: string) => `🟢 ${name} is online now`,
  (name: string) => `💬 ${name} just replied to someone`,
  (name: string) => `👋 ${name} joined recently`,
  (name: string) => `⚡ ${name} is looking to chat`,
];

const REENGAGEMENT_MESSAGES = [
  '👋 Someone new might be here tonight',
  '💬 A conversation could be waiting',
  '⚡ People are around right now',
  '🟢 The room is open tonight',
];

// ── WHISPER SIGNALS ───────────────────────────────────

const WHISPER_SIGNALS = [
  'Someone shared a late-night thought 💭',
  '3 people are listening to the same song 🎧',
  'A quiet conversation just started',
  'Someone nearby is feeling excited ✨',
  'A new vibe entered the room',
  '2 people just discovered each other',
  'Someone smiled at their phone 📱',
  'The room is buzzing softly tonight',
  'It feels quiet in here tonight 🌙',
  'Someone just dropped a thought ✨',
  '2 people are feeling calm right now',
  'A deep conversation is happening',
];

// ── DAILY PROMPTS ─────────────────────────────────────

const DAILY_PROMPTS = [
  { emoji: '💭', text: 'What made today better?' },
  { emoji: '🎵', text: 'What song matches your mood?' },
  { emoji: '✨', text: 'Drop a word that describes your vibe' },
  { emoji: '🌙', text: 'What\'s one thing on your mind?' },
  { emoji: '☕', text: 'If you could be anywhere right now, where?' },
  { emoji: '💬', text: 'Share a thought if you want' },
];

// ── MOOD WEATHER ──────────────────────────────────────

const MOOD_WEATHERS = [
  'Mostly calm 🌙 with scattered excitement ✨',
  'Gentle vibes tonight — people are listening 🎧',
  'Quiet and thoughtful — deep conversations 💭',
  'Warm energy in the room — people are connecting 💬',
  'A peaceful night with soft murmurs 🌙',
];

// ── TYPEWRITER TEXT ───────────────────────────────────

const TypewriterText: React.FC<{ text: string; style: any }> = ({ text, style }) => {
  const [displayed, setDisplayed] = useState('');
  const [cursor, setCursor] = useState(true);

  useEffect(() => {
    setDisplayed('');
    let i = 0;
    const interval = setInterval(() => {
      if (i <= text.length) { setDisplayed(text.substring(0, i)); i++; }
      else { clearInterval(interval); }
    }, 30);
    return () => clearInterval(interval);
  }, [text]);

  useEffect(() => {
    const blink = setInterval(() => setCursor(c => !c), 500);
    return () => clearInterval(blink);
  }, []);

  return (
    <Text style={style}>
      {displayed}
      {displayed.length < text.length && <Text style={{ opacity: cursor ? 1 : 0 }}>|</Text>}
    </Text>
  );
};

// ── PARTICLES ─────────────────────────────────────────

const Particle: React.FC<{ index: number; onlineCount: number }> = ({ index, onlineCount }) => {
  const translateAnim = useRef(new Animated.Value(0)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;
  const speed = 8000 + (index * 2000) + (onlineCount > 5 ? -2000 : 2000);
  const startLeft = `${15 + (index * 23) % 70}%`;

  useEffect(() => {
    const loop1 = Animated.loop(Animated.sequence([
      Animated.timing(translateAnim, { toValue: 1, duration: speed, useNativeDriver: true }),
      Animated.timing(translateAnim, { toValue: 0, duration: speed, useNativeDriver: true }),
    ]));
    loop1.start();

    const loop2 = Animated.loop(Animated.sequence([
      Animated.timing(opacityAnim, { toValue: 1, duration: speed, useNativeDriver: false }),
      Animated.timing(opacityAnim, { toValue: 0, duration: speed, useNativeDriver: false }),
    ]));
    loop2.start();

    return () => { loop1.stop(); loop2.stop(); };
  }, []);

  const translateY = translateAnim.interpolate({ inputRange: [0, 1], outputRange: [height * 0.3, -20] });
  const opacity = opacityAnim.interpolate({ inputRange: [0, 0.3, 0.7, 1], outputRange: [0, 0.4, 0.3, 0] });

  return (
    <Animated.View style={[ps.particle, { left: startLeft, opacity }]}>
      <Animated.View style={[ps.particleInner, {
        transform: [{ translateY }],
        backgroundColor: index % 2 === 0 ? Colors.primary : Colors.secondary,
      }]} />
    </Animated.View>
  );
};

const ps = StyleSheet.create({
  particle: { position: 'absolute' },
  particleInner: { width: 2, height: 2, borderRadius: 1 },
});

// ── MAIN COMPONENT ────────────────────────────────────

export default function ActionHeader() {
  const navigation = useNavigation<any>();

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(20)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const activityFade = useRef(new Animated.Value(0)).current;
  const whisperFade = useRef(new Animated.Value(0)).current;
  const promptSlide = useRef(new Animated.Value(20)).current;
  const sparkleAnim = useRef(new Animated.Value(0)).current;

  const [signalIndex, setSignalIndex] = useState(0);
  const [whisperIndex, setWhisperIndex] = useState(Math.floor(Math.random() * WHISPER_SIGNALS.length));
  const [promptIndex, setPromptIndex] = useState(Math.floor(Math.random() * DAILY_PROMPTS.length));
  const [moodWeather] = useState(MOOD_WEATHERS[Math.floor(Math.random() * MOOD_WEATHERS.length)]);
  const [reengagementMessage] = useState(REENGAGEMENT_MESSAGES[Math.floor(Math.random() * REENGAGEMENT_MESSAGES.length)]);
  const [onlineCount, setOnlineCount] = useState(0);
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [showQuickSheet, setShowQuickSheet] = useState(false);
  const [showRipple, setShowRipple] = useState(false);
  const [vibeDropped, setVibeDropped] = useState(false);
  const vibeBubble = useRef(new Animated.Value(0)).current;
  const [vibeWord, setVibeWord] = useState('');
  const rippleAnim = useRef(new Animated.Value(0)).current;

  const onlineUsers = getOnlineUsers();
  const firstOnline = onlineUsers[0];

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 400, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: 0, duration: 300, useNativeDriver: true }),
    ]).start();

    Animated.timing(activityFade, { toValue: 1, duration: 500, delay: 200, useNativeDriver: true }).start();
    Animated.timing(whisperFade, { toValue: 1, duration: 600, delay: 400, useNativeDriver: true }).start();
    Animated.timing(promptSlide, { toValue: 0, duration: 400, delay: 300, useNativeDriver: true }).start();

    Animated.sequence([
      Animated.timing(sparkleAnim, { toValue: 1, duration: 300, useNativeDriver: true }),
      Animated.timing(sparkleAnim, { toValue: 0, duration: 500, useNativeDriver: true }),
    ]).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.08, duration: 1200, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 1200, useNativeDriver: true }),
      ])
    ).start();
  }, []);

  useEffect(() => {
    const unsubscribe = subscribeToOnlineCount((count) => setOnlineCount(count));
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const interval = setInterval(() => setSignalIndex(prev => (prev + 1) % ROTATING_SIGNALS.length), 5000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const interval = setInterval(() => setWhisperIndex(prev => (prev + 1) % WHISPER_SIGNALS.length), 5000);
    return () => clearInterval(interval);
  }, []);

  const handleSeeWhosHere = () => {
    setShowRipple(true);
    rippleAnim.setValue(0);
    Animated.timing(rippleAnim, { toValue: 1, duration: 600, useNativeDriver: true }).start(() => setShowRipple(false));
    navigation.navigate('LiveMatch');
  };

  const handleTapPerson = (user: typeof onlineUsers[0]) => {
    if (!user.hasStory) {
      navigation.navigate('Conversation', { chatId: user.id, name: user.name, avatar: user.avatar, online: true });
      return;
    }
    setSelectedUser(user);
    setShowQuickSheet(true);
  };

  const handleGoToChat = () => { setShowQuickSheet(false); if (selectedUser) navigation.navigate('Conversation', { chatId: selectedUser.id, name: selectedUser.name, avatar: selectedUser.avatar, online: true }); };
  const handleViewStory = () => { setShowQuickSheet(false); if (selectedUser) navigation.navigate('StoryViewer', { stories: [{ id: selectedUser.id, name: selectedUser.name, avatar: selectedUser.avatar, imageUrl: selectedUser.avatar }], initialIndex: 0 }); };

  const handleVibeDrop = () => {
    const words = ['coffee ☕', 'calm 🌙', 'tired 😴', 'happy ✨', 'thinking 💭', 'music 🎧', 'reading 📚', 'chilling 🧘'];
    const word = words[Math.floor(Math.random() * words.length)];
    setVibeWord(word);
    setVibeDropped(true);
    vibeBubble.setValue(0);
    Animated.sequence([
      Animated.timing(vibeBubble, { toValue: 1, duration: 400, useNativeDriver: true }),
      Animated.delay(3000),
      Animated.timing(vibeBubble, { toValue: 0, duration: 400, useNativeDriver: true }),
    ]).start(() => setVibeDropped(false));
    setPromptIndex(prev => (prev + 1) % DAILY_PROMPTS.length);
  };

  const getGreeting = (): string => {
    const hour = new Date().getHours();
    const name = 'Sarah';
    if (hour < 12) return `Good morning, ${name} ☀️`;
    if (hour < 17) return `Good afternoon, ${name} 🌤️`;
    if (hour < 21) return `Good evening, ${name} 🌅`;
    return `Good evening, ${name} 🌙`;
  };

  const getSignalText = (): string => {
    if (onlineCount === 0) return 'People usually join around this time';
    const signalFn = ROTATING_SIGNALS[signalIndex];
    return signalFn(firstOnline?.name || 'Someone');
  };

  const rippleScale = rippleAnim.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0, 1.5, 2] });
  const rippleOpacity = rippleAnim.interpolate({ inputRange: [0, 0.3, 1], outputRange: [0.3, 0.1, 0] });
  const sparkleScale = sparkleAnim.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0.8, 1.2, 1] });

  return (
    <Animated.View style={[styles.container, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
      {/* Floating particles */}
      {[0, 1, 2, 3, 4].map(i => (<Particle key={i} index={i} onlineCount={onlineCount} />))}

      {/* Ripple */}
      {showRipple && <Animated.View style={[styles.ripple, { transform: [{ scale: rippleScale }], opacity: rippleOpacity }]} />}

      {/* Vibe drop bubble */}
      {vibeDropped && (
        <Animated.View style={[styles.vibeBubble, { opacity: vibeBubble, transform: [{ translateY: vibeBubble.interpolate({ inputRange: [0, 1], outputRange: [0, -100] }) }] }]}>
          <Text style={styles.vibeBubbleText}>{vibeWord}</Text>
        </Animated.View>
      )}

      {/* Greeting + Personal Sparkle */}
      <View style={styles.greetingRow}>
        <Text style={styles.welcome}>{getGreeting()}</Text>
        <Animated.View style={[styles.sparkleDot, { transform: [{ scale: sparkleScale }], opacity: sparkleAnim }]} />
      </View>

      {/* Re-engagement message */}
      <View style={styles.reengagementRow}>
        <Text style={styles.reengagementText}>{reengagementMessage}</Text>
      </View>

      {/* Signal Row */}
      <View style={styles.signalRow}>
        <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
          <Ionicons name="pulse" size={16} color={Colors.online} />
        </Animated.View>
        <Text style={styles.signalText}>{getSignalText()}</Text>
        <Text style={styles.signalCount}>{onlineCount} around</Text>
      </View>

      {/* Online Now Strip */}
      <Animated.View style={[styles.activityStrip, { opacity: activityFade }]}>
        <Animated.View style={[styles.activityDot, { transform: [{ scale: pulseAnim }] }]} />
        <Text style={styles.activityText}>{onlineCount > 0 ? `${onlineCount} ${onlineCount === 1 ? 'person' : 'others'} here` : 'Quiet right now'}</Text>
        {onlineUsers.length > 0 && (
          <View style={styles.activityAvatars}>
            {onlineUsers.slice(0, 3).map((user, i) => (
              <Image key={user.id} source={{ uri: user.avatar }} style={[styles.activityAvatar, { marginLeft: i > 0 ? -10 : 0 }]} />
            ))}
            {onlineCount > 3 && (
              <View style={[styles.activityAvatar, styles.activityCount]}><Text style={styles.activityCountText}>{onlineCount - 3} more</Text></View>
            )}
          </View>
        )}
      </Animated.View>

      {/* Mood Weather */}
      <Animated.View style={[styles.weatherRow, { opacity: activityFade }]}>
        <Text style={styles.weatherText}>{moodWeather}</Text>
      </Animated.View>

      {/* Whisper Signal */}
      <Animated.View style={[styles.whisperContainer, { opacity: whisperFade }]}>
        <TypewriterText text={WHISPER_SIGNALS[whisperIndex]} style={styles.whisperText} />
      </Animated.View>

      {/* Daily Prompt Card */}
      <Animated.View style={[styles.promptCard, { opacity: activityFade, transform: [{ translateY: promptSlide }] }]}>
        <TouchableOpacity style={styles.promptContent} onPress={handleVibeDrop} activeOpacity={0.8}>
          <Text style={styles.promptEmoji}>{DAILY_PROMPTS[promptIndex].emoji}</Text>
          <Text style={styles.promptText}>{DAILY_PROMPTS[promptIndex].text}</Text>
          <View style={styles.promptAction}>
            <Text style={styles.promptActionText}>Drop a vibe</Text>
            <Ionicons name="arrow-forward" size={14} color={Colors.primary} />
          </View>
        </TouchableOpacity>
      </Animated.View>

      {/* CTA */}
      <TouchableOpacity style={styles.mainAction} onPress={handleSeeWhosHere} activeOpacity={0.9}>
        <Text style={styles.mainActionIcon}>👀</Text>
        <View style={styles.mainActionTextContainer}>
          <Text style={styles.mainActionText}>{onlineCount > 0 ? "See who's here" : 'No one here yet'}</Text>
          <Text style={styles.mainActionSubtext}>{onlineCount > 0 ? "Say hi when you're ready" : 'Check back tonight'}</Text>
        </View>
        <Ionicons name="chevron-forward" size={20} color="#FFFFFF" />
      </TouchableOpacity>

      {/* People Strip */}
      {onlineUsers.length > 0 && (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.peopleList}>
          {onlineUsers.slice(0, 8).map((user, index) => (
            <TouchableOpacity key={user.id} style={styles.person} onPress={() => handleTapPerson(user)} activeOpacity={0.7}>
              <View style={styles.avatarContainer}>
                <Image source={{ uri: user.avatar }} style={[styles.avatar, index === 0 && styles.firstAvatar, user.hasStory && { borderColor: Colors.secondary, borderWidth: 2 }]} />
                <Animated.View style={[styles.onlineDot, { transform: [{ scale: pulseAnim }] }]} />
                <Text style={styles.moodEmoji}>{user.mood || '😊'}</Text>
              </View>
              <Text style={[styles.personName, index === 0 && styles.firstPersonName]} numberOfLines={1}>{user.name}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      )}

      {/* Quick-Action Sheet */}
      <Modal visible={showQuickSheet} transparent animationType="fade">
        <Pressable style={sheet.overlay} onPress={() => setShowQuickSheet(false)}>
          <View style={sheet.card}>
            {selectedUser && (
              <>
                <Image source={{ uri: selectedUser.avatar }} style={sheet.avatar} />
                <Text style={sheet.name}>{selectedUser.name}</Text>
                <Text style={sheet.subtitle}>What would you like to do?</Text>
              </>
            )}
            <TouchableOpacity style={sheet.option} onPress={handleGoToChat}>
              <View style={[sheet.iconCircle, { backgroundColor: Colors.primary + '20' }]}><Ionicons name="chatbubble" size={22} color={Colors.primary} /></View>
              <View style={sheet.optionInfo}><Text style={sheet.optionText}>Send a message</Text><Text style={sheet.optionHint}>Start a conversation</Text></View>
              <Ionicons name="chevron-forward" size={18} color={Colors.text.tertiary} />
            </TouchableOpacity>
            <TouchableOpacity style={sheet.option} onPress={handleViewStory}>
              <View style={[sheet.iconCircle, { backgroundColor: Colors.secondary + '20' }]}><Ionicons name="camera" size={22} color={Colors.secondary} /></View>
              <View style={sheet.optionInfo}><Text style={sheet.optionText}>View story</Text><Text style={sheet.optionHint}>See what they posted</Text></View>
              <Ionicons name="chevron-forward" size={18} color={Colors.text.tertiary} />
            </TouchableOpacity>
            <TouchableOpacity style={sheet.cancel} onPress={() => setShowQuickSheet(false)}><Text style={sheet.cancelText}>Cancel</Text></TouchableOpacity>
          </View>
        </Pressable>
      </Modal>
    </Animated.View>
  );
}

const sheet = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'flex-end' },
  card: { backgroundColor: Colors.card, borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 24, alignItems: 'center', gap: 6 },
  avatar: { width: 72, height: 72, borderRadius: 36, marginBottom: 4 },
  name: { color: Colors.text.primary, fontSize: 20, fontWeight: '700', marginBottom: 2 },
  subtitle: { color: Colors.text.secondary, fontSize: 13, marginBottom: 20 },
  option: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.background, paddingVertical: 16, paddingHorizontal: 16, borderRadius: 16, width: '100%', gap: 14 },
  iconCircle: { width: 44, height: 44, borderRadius: 22, justifyContent: 'center', alignItems: 'center' },
  optionInfo: { flex: 1 },
  optionText: { color: Colors.text.primary, fontSize: 16, fontWeight: '600' },
  optionHint: { color: Colors.text.tertiary, fontSize: 12, marginTop: 2 },
  cancel: { paddingVertical: 16, marginTop: 4 },
  cancelText: { color: Colors.text.tertiary, fontSize: 15, fontWeight: '500' },
});

const styles = StyleSheet.create({
  container: { backgroundColor: Colors.background, paddingBottom: 8, overflow: 'hidden' },
  ripple: { position: 'absolute', top: '50%', left: '45%', width: 40, height: 40, borderRadius: 20, backgroundColor: Colors.primary, zIndex: 100 },
  vibeBubble: { position: 'absolute', top: '50%', alignSelf: 'center', backgroundColor: Colors.primary + '30', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, zIndex: 100 },
  vibeBubbleText: { color: Colors.primary, fontSize: 16, fontWeight: '600' },
  greetingRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingTop: 16, gap: 8 },
  welcome: { color: Colors.text.primary, fontSize: 26, fontWeight: '700' },
  sparkleDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: Colors.primary },
  reengagementRow: { paddingVertical: 6, paddingHorizontal: 16, marginBottom: 4, alignItems: 'center' },
  reengagementText: { color: Colors.text.secondary, fontSize: 12, fontStyle: 'italic', opacity: 0.8 },
  signalRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 12, marginHorizontal: 16, marginTop: 4, backgroundColor: Colors.card, borderRadius: 20, gap: 8, borderWidth: 0.5, borderColor: Colors.border },
  signalText: { color: Colors.online, fontSize: 14, fontWeight: '600' },
  signalCount: { color: Colors.text.secondary, fontSize: 12, opacity: 0.7 },
  activityStrip: { flexDirection: 'row', alignItems: 'center', marginHorizontal: 16, marginTop: 10, paddingHorizontal: 14, paddingVertical: 10, backgroundColor: Colors.card, borderRadius: 16, gap: 8, borderWidth: 0.5, borderColor: Colors.border },
  activityDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: Colors.online },
  activityText: { flex: 1, color: Colors.text.secondary, fontSize: 13, fontWeight: '500' },
  activityAvatars: { flexDirection: 'row', alignItems: 'center' },
  activityAvatar: { width: 24, height: 24, borderRadius: 12, borderWidth: 1.5, borderColor: Colors.card },
  activityCount: { backgroundColor: Colors.card, justifyContent: 'center', alignItems: 'center', marginLeft: -10 },
  activityCountText: { color: Colors.text.quaternary, fontSize: 8, fontWeight: '700' },
  weatherRow: { marginHorizontal: 16, marginTop: 6, alignItems: 'center' },
  weatherText: { color: Colors.text.quaternary, fontSize: 11, fontStyle: 'italic' },
  whisperContainer: { marginHorizontal: 16, marginTop: 8, paddingVertical: 6, alignItems: 'center', minHeight: 22 },
  whisperText: { color: Colors.text.quaternary, fontSize: 13, fontStyle: 'italic' },
  promptCard: { marginHorizontal: 16, marginTop: 8, backgroundColor: Colors.card, borderRadius: 16, borderWidth: 0.5, borderColor: Colors.primary + '30', overflow: 'hidden' },
  promptContent: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, paddingVertical: 14, gap: 10 },
  promptEmoji: { fontSize: 24 },
  promptText: { flex: 1, color: Colors.text.primary, fontSize: 14, fontWeight: '500' },
  promptAction: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: Colors.primary + '15', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 12 },
  promptActionText: { color: Colors.primary, fontSize: 12, fontWeight: '600' },
  mainAction: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.primary, marginHorizontal: 16, marginTop: 14, padding: 16, borderRadius: 20, gap: 12, ...Colors.glow.subtle },
  mainActionIcon: { fontSize: 28 },
  mainActionTextContainer: { flex: 1 },
  mainActionText: { color: '#FFFFFF', fontSize: 17, fontWeight: '700' },
  mainActionSubtext: { color: 'rgba(255,255,255,0.8)', fontSize: 13, marginTop: 2 },
  peopleList: { paddingHorizontal: 12, paddingVertical: 16, gap: 12 },
  person: { alignItems: 'center', width: 56 },
  avatarContainer: { position: 'relative', marginBottom: 4 },
  avatar: { width: 48, height: 48, borderRadius: 24 },
  firstAvatar: { width: 54, height: 54, borderRadius: 27, borderWidth: 2, borderColor: Colors.primary, shadowColor: Colors.primary, shadowOpacity: 0.3, shadowRadius: 4, elevation: 3 },
  onlineDot: { position: 'absolute', bottom: 0, right: 0, width: 10, height: 10, borderRadius: 5, backgroundColor: Colors.online, borderWidth: 2, borderColor: Colors.background },
  moodEmoji: { position: 'absolute', top: -4, left: -4, fontSize: 14, backgroundColor: Colors.background, borderRadius: 8, paddingHorizontal: 2, overflow: 'hidden' },
  personName: { color: Colors.text.secondary, fontSize: 10, textAlign: 'center', marginTop: 4 },
  firstPersonName: { color: Colors.text.primary, fontWeight: '600' },
});