import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity, Image,
  SafeAreaView, StatusBar, KeyboardAvoidingView, Platform,
  TextInput, Alert, Modal, Pressable, Keyboard,
  TouchableWithoutFeedback, Animated, ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Colors } from '../theme/colors';
import ReactionPicker, { ReactionType } from '../components/chat/ReactionPicker';
import MessageReactions from '../components/chat/MessageReactions';
import TypingIndicator from '../components/chat/TypingIndicator';
import VoiceRecorder from '../components/chat/VoiceRecorder';
import QuickReplyChips from '../components/QuickReplyChips';
import { sendMessage, subscribeToMessages, getOrCreateChat } from '../services/chatService';
import { analytics } from '../services/analyticsService';
import { auth } from '../firebase/config';

// ── TYPES ────────────────────────────────────────────

interface Message {
  id: string; text?: string; type: 'text' | 'image' | 'voice';
  uri?: string; duration?: number; isSent: boolean; time: string;
  status?: 'sending' | 'sent' | 'delivered' | 'opened';
  isNew?: boolean; clientSendTime?: number; replyTo?: string;
}

interface RouteParams {
  chatId: string; name: string; avatar: string; online: boolean;
  prefillMessage?: string;
}

// ── ANIMATED MESSAGE ─────────────────────────────────

const AnimatedMessage: React.FC<{ children: React.ReactNode; isNew?: boolean }> = ({ children, isNew }) => {
  const slideAnim = useRef(new Animated.Value(isNew ? 12 : 0)).current;
  const fadeAnim = useRef(new Animated.Value(isNew ? 0 : 1)).current;
  const scaleAnim = useRef(new Animated.Value(isNew ? 0.96 : 1)).current;

  useEffect(() => {
    if (isNew) {
      Animated.parallel([
        Animated.spring(slideAnim, { toValue: 0, friction: 8, tension: 100, useNativeDriver: true }),
        Animated.timing(fadeAnim, { toValue: 1, duration: 180, useNativeDriver: true }),
        Animated.spring(scaleAnim, { toValue: 1, friction: 8, tension: 100, useNativeDriver: true }),
      ]).start();
    }
  }, [isNew]);

  return (
    <Animated.View style={{ transform: [{ translateY: slideAnim }, { scale: scaleAnim }], opacity: fadeAnim }}>
      {children}
    </Animated.View>
  );
};

// ── WARM EXIT DIALOG ─────────────────────────────────

const ExitDialog: React.FC<{
  visible: boolean; onClose: () => void; onKeepTalking: () => void;
  onMeetSomeone: () => void; onGoHome: () => void; partnerName: string;
}> = ({ visible, onClose, onKeepTalking, onMeetSomeone, onGoHome, partnerName }) => {
  if (!visible) return null;
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={es.overlay} onPress={onClose}>
        <View style={es.card}>
          <Text style={es.emoji}>👋</Text>
          <Text style={es.title}>Heading out?</Text>
          <Text style={es.subtitle}>No pressure — {partnerName} will still be here when you come back.</Text>
          <TouchableOpacity style={es.primaryButton} onPress={onKeepTalking}>
            <Ionicons name="chatbubbles" size={20} color="#FFF" />
            <Text style={es.primaryText}>Keep talking</Text>
          </TouchableOpacity>
          <TouchableOpacity style={es.secondaryButton} onPress={onMeetSomeone}>
            <Ionicons name="people" size={18} color={Colors.primary} />
            <Text style={es.secondaryText}>Meet someone else</Text>
          </TouchableOpacity>
          <TouchableOpacity style={es.tertiaryButton} onPress={onGoHome}>
            <Text style={es.tertiaryText}>Go home</Text>
          </TouchableOpacity>
        </View>
      </Pressable>
    </Modal>
  );
};

const es = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'center', alignItems: 'center', padding: 24 },
  card: { backgroundColor: Colors.card, borderRadius: 24, padding: 28, width: '100%', maxWidth: 340, alignItems: 'center', borderWidth: 0.5, borderColor: Colors.border },
  emoji: { fontSize: 48, marginBottom: 12 },
  title: { color: Colors.text.primary, fontSize: 20, fontWeight: '700', marginBottom: 8 },
  subtitle: { color: Colors.text.secondary, fontSize: 14, textAlign: 'center', lineHeight: 20, marginBottom: 24 },
  primaryButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: Colors.primary, paddingVertical: 14, borderRadius: 16, width: '100%', gap: 8, marginBottom: 10, ...Colors.glow.subtle },
  primaryText: { color: '#FFFFFF', fontSize: 16, fontWeight: '600' },
  secondaryButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: Colors.primary + '15', paddingVertical: 12, borderRadius: 16, width: '100%', gap: 8, marginBottom: 10 },
  secondaryText: { color: Colors.primary, fontSize: 15, fontWeight: '500' },
  tertiaryButton: { paddingVertical: 10 },
  tertiaryText: { color: Colors.text.tertiary, fontSize: 14 },
});

// ── POETIC TIMESTAMPS ────────────────────────────────

const getPoeticTime = (timeStr: string): string => {
  const hour = parseInt(timeStr.split(':')[0]);
  if (isNaN(hour)) return timeStr;
  if (hour >= 22 || hour < 5) return 'Late night 🌙';
  if (hour >= 5 && hour < 8) return 'Early morning 🌅';
  if (hour >= 8 && hour < 12) return 'Morning ☀️';
  if (hour >= 12 && hour < 17) return 'Afternoon 🌤️';
  if (hour >= 17 && hour < 22) return 'Evening 🌅';
  return timeStr;
};

// ── PRESENCE INDICATOR ───────────────────────────────

const PresenceIndicator: React.FC<{ bothHere: boolean }> = ({ bothHere }) => {
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (bothHere) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, { toValue: 0.5, duration: 800, useNativeDriver: true }),
          Animated.timing(pulseAnim, { toValue: 1, duration: 800, useNativeDriver: true }),
        ])
      ).start();
    } else {
      pulseAnim.setValue(1);
    }
  }, [bothHere]);

  if (!bothHere) return null;

  return (
    <Animated.View style={[pr.container, { opacity: pulseAnim }]}>
      <View style={pr.dot} />
      <Text style={pr.text}>You're both here</Text>
    </Animated.View>
  );
};

const pr = StyleSheet.create({
  container: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 4, gap: 6 },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: Colors.online },
  text: { color: Colors.online, fontSize: 11, fontWeight: '500' },
});

// ── MAIN COMPONENT ────────────────────────────────────

const ConversationScreen: React.FC = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const insets = useSafeAreaInsets();
  const { name, avatar, online, prefillMessage } = route.params as RouteParams;
  const DRAFT_KEY = `draft_${(route.params as RouteParams).chatId || 'new'}`;

  const [messages, setMessages] = useState<Message[]>([]);
  const [chatId, setChatId] = useState<string | null>(null);
  const [inputText, setInputText] = useState(prefillMessage || '');
  const [isTyping, setIsTyping] = useState(false);
  const [showReactionPicker, setShowReactionPicker] = useState<string | null>(null);
  const [reactions, setReactions] = useState<Record<string, Record<ReactionType, number>>>({});
  const [userReactions, setUserReactions] = useState<Record<string, ReactionType>>({});
  const [showMediaOptions, setShowMediaOptions] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [showImagePreview, setShowImagePreview] = useState(false);
  const [showQuickReplies, setShowQuickReplies] = useState(true);
  const [socialSignal, setSocialSignal] = useState<string | null>(null);
  const [conversationPhase, setConversationPhase] = useState<'icebreaker' | 'flow' | 'vulnerable' | 'silence' | 'ending'>('icebreaker');
  const [silenceTimer, setSilenceTimer] = useState<number>(0);
  const [showSilenceOptions, setShowSilenceOptions] = useState(false);
  const [silenceLevel, setSilenceLevel] = useState<45 | 90>(45);
  const [showExitDialog, setShowExitDialog] = useState(false);
  const [authReady, setAuthReady] = useState(false);
  const [replyTo, setReplyTo] = useState<Message | null>(null);
  const [bothHere, setBothHere] = useState(false);

  const flatListRef = useRef<FlatList>(null);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const silenceIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const hasSentFirstMessage = useRef(false);
  const sendRipple = useRef(new Animated.Value(0)).current;

  useEffect(() => { if (avatar) Image.prefetch(avatar); }, [avatar]);
  useEffect(() => { if (prefillMessage) setInputText(prefillMessage); }, [prefillMessage]);

  useEffect(() => {
    (async () => { try { const s = await AsyncStorage.getItem(DRAFT_KEY); if (s && !inputText) setInputText(s); } catch (e) {} })();
  }, []);

  useEffect(() => {
    const t = setTimeout(async () => {
      if (inputText.trim()) { try { await AsyncStorage.setItem(DRAFT_KEY, inputText); } catch (e) {} }
      else { try { await AsyncStorage.removeItem(DRAFT_KEY); } catch (e) {} }
    }, 1000);
    return () => clearTimeout(t);
  }, [inputText]);

  // ── CHAT INITIALIZATION ──
  useEffect(() => {
    let unsub: (() => void) | undefined;
    (async () => {
      const u = auth.currentUser;
      if (!u) { 
        setTimeout(() => setAuthReady(true), 500); 
        return; 
      }
      setAuthReady(true);
      
      const { chatId: targetUid } = route.params as RouteParams;
      
      try {
        const actualChatId = await getOrCreateChat(targetUid);
        setChatId(actualChatId);
        analytics.chatStarted(targetUid);
        
        unsub = subscribeToMessages(actualChatId, (msgs) => {
          setMessages(msgs.map((m: any) => ({
            id: m.id, text: m.text, type: 'text',
            isSent: m.senderId === auth.currentUser?.uid,
            time: m.createdAt?.toDate?.()?.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) || 'now',
            status: 'opened', isNew: true, clientSendTime: m.clientSendTime,
          })));
        });
      } catch (e) {
        console.error('Error setting up chat:', e);
      }
    });
    
    return () => { if (unsub) unsub(); };
  }, []);

  useEffect(() => {
    if (Math.random() > 0.6) {
      setIsTyping(true);
      typingTimeoutRef.current = setTimeout(() => setIsTyping(false), 3000);
    }
    return () => { if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current); };
  }, []);

  useEffect(() => {
    const last = [...messages].reverse().find(m => m.isSent);
    if (last) {
      silenceIntervalRef.current = setInterval(() => {
        setSilenceTimer(prev => {
          const n = prev + 1;
          if (n === 45 && !showSilenceOptions) { setSilenceLevel(45); setShowSilenceOptions(true); analytics.silenceRescueShown(45); }
          if (n === 90) { setSilenceLevel(90); setShowSilenceOptions(true); analytics.silenceRescueShown(90); }
          return n;
        });
      }, 1000);
    }
    return () => { if (silenceIntervalRef.current) clearInterval(silenceIntervalRef.current); };
  }, [messages]);

  useEffect(() => {
    if (online && messages.length > 0) {
      setBothHere(true);
      const t = setTimeout(() => setBothHere(false), 10000);
      return () => clearTimeout(t);
    }
  }, [online, messages.length]);

  const detectPhase = (text: string) => {
    const triggers = ['honestly', 'life', 'stressed', 'sad', 'lonely', 'scared', 'worried', 'tired of', 'i guess', 'whatever', 'idk', "i don't know", 'just tired', "it's hard", 'not sure', 'maybe', 'kinda', 'sort of'];
    if (triggers.some(t => text.toLowerCase().includes(t))) {
      setConversationPhase('vulnerable');
      setSocialSignal("You don't have to fix it. Just listen.");
      analytics.vulnerablePhaseEntered();
      setTimeout(() => setSocialSignal(null), 4000);
    }
  };

  const triggerSendRipple = () => {
    sendRipple.setValue(0);
    Animated.timing(sendRipple, { toValue: 1, duration: 400, useNativeDriver: true }).start();
  };

  const handleSendText = async () => {
    if (!inputText.trim() || !chatId) return;
    detectPhase(inputText);
    try {
      await sendMessage({ text: inputText.trim(), chatId });
      await AsyncStorage.removeItem(DRAFT_KEY);
      if (!hasSentFirstMessage.current) { hasSentFirstMessage.current = true; analytics.firstMessageSent(); }
      else { analytics.messageSent(); }
      triggerSendRipple();
      setInputText(''); setShowQuickReplies(false); setReplyTo(null);
      setSilenceTimer(0); setShowSilenceOptions(false); setSilenceLevel(45);
      if (conversationPhase === 'icebreaker') setConversationPhase('flow');
    } catch (e) { console.error('Send failed:', e); analytics.messageRetry(); }
  };

  const handleLongPress = (messageId: string) => {
    const msg = messages.find(m => m.id === messageId);
    if (msg) setReplyTo(msg);
    setShowReactionPicker(messageId);
  };

  const handleReactionSelect = (reaction: ReactionType) => {
    if (showReactionPicker) {
      const mid = showReactionPicker;
      const cur = userReactions[mid];
      if (cur === reaction) {
        setReactions(p => { const m = { ...p[mid] }; m[reaction] = Math.max(0, (m[reaction] || 0) - 1); return { ...p, [mid]: m }; });
        setUserReactions(p => { const u = { ...p }; delete u[mid]; return u; });
      } else {
        if (cur) { setReactions(p => { const m = { ...p[mid] }; m[cur] = Math.max(0, (m[cur] || 0) - 1); m[reaction] = (m[reaction] || 0) + 1; return { ...p, [mid]: m }; }); }
        else { setReactions(p => ({ ...p, [mid]: { ...p[mid], [reaction]: (p[mid]?.[reaction] || 0) + 1 } })); }
        setUserReactions(p => ({ ...p, [mid]: reaction }));
      }
    }
    setShowReactionPicker(null);
  };

  const handlePickImage = async () => {
    const p = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!p.granted) { Alert.alert('Permission Required', 'Please allow access to your photo library.'); return; }
    const r = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'] as any, quality: 0.8 });
    if (!r.canceled && r.assets[0]) { setSelectedImage(r.assets[0].uri); setShowImagePreview(true); }
    setShowMediaOptions(false);
  };

  const handleTakePhoto = async () => {
    const p = await ImagePicker.requestCameraPermissionsAsync();
    if (!p.granted) { Alert.alert('Permission Required', 'Please allow access to your camera.'); return; }
    const r = await ImagePicker.launchCameraAsync({ quality: 0.8 });
    if (!r.canceled && r.assets[0]) { setSelectedImage(r.assets[0].uri); setShowImagePreview(true); }
    setShowMediaOptions(false);
  };

  const handleSendImage = (uri: string) => {
    const newMessage: Message = { id: Date.now().toString(), type: 'image', uri, isSent: true, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), status: 'sending', isNew: true };
    setMessages(prev => [newMessage, ...prev]);
    setSelectedImage(null); setShowImagePreview(false);
    setTimeout(() => flatListRef.current?.scrollToOffset({ offset: 0, animated: true }), 50);
    setTimeout(() => setMessages(prev => prev.map(m => m.id === newMessage.id ? { ...m, status: 'sent' } : m)), 500);
  };

  const getPhaseChips = (): { emoji: string; text: string }[] => {
    switch (conversationPhase) {
      case 'icebreaker': return [{ emoji: '👋', text: "Hey, how's your night?" }, { emoji: '💬', text: "What's your vibe tonight?" }, { emoji: '✨', text: 'Tell me something random' }];
      case 'flow': return [{ emoji: '🔥', text: "That's interesting" }, { emoji: '💬', text: 'Tell me more' }, { emoji: '😂', text: 'I get that' }];
      case 'vulnerable': return [{ emoji: '🤝', text: 'I hear you' }, { emoji: '💙', text: 'That sounds real' }, { emoji: '🫂', text: 'Thanks for sharing that' }];
      case 'silence': return [{ emoji: '👋', text: 'Still here?' }, { emoji: '💭', text: 'Take your time' }];
      case 'ending': return [{ emoji: '👋', text: 'Nice talking to you' }, { emoji: '🌟', text: 'Catch you next time' }];
      default: return [{ emoji: '👋', text: 'Hey' }, { emoji: '💬', text: "How's it going?" }];
    }
  };

  const renderMessage = ({ item, index }: { item: Message; index: number }) => {
    const isMe = item.isSent;
    const mr = reactions[item.id] || {};
    const ur = userReactions[item.id];
    const prevMsg = index < messages.length - 1 ? messages[index + 1] : null;
    const repliedMsg = item.replyTo ? messages.find(m => m.id === item.replyTo) : null;

    const getDayLabel = (msg: Message, prev: Message | null): string | null => {
      if (!prev) return null;
      const msgH = parseInt(msg.time.split(':')[0]);
      const prevH = parseInt(prev.time.split(':')[0]);
      if (isNaN(msgH) || isNaN(prevH)) return null;
      if (msgH < 6 && prevH >= 18) return 'Late Night 🌙';
      if (msgH >= 6 && prevH < 6) return 'Earlier Today';
      if (msgH >= 12 && prevH < 12) return 'Afternoon 🌤️';
      return null;
    };

    const dayLabel = getDayLabel(item, prevMsg);
    const hasReactions = Object.keys(mr).length > 0;

    return (
      <>
        {dayLabel && (
          <View style={st.dayDivider}>
            <View style={st.dayLine} /><Text style={st.dayText}>{dayLabel}</Text><View style={st.dayLine} />
          </View>
        )}
        <AnimatedMessage isNew={item.isNew}>
          <Pressable onLongPress={() => handleLongPress(item.id)} style={[st.messageContainer, isMe ? st.messageRight : st.messageLeft]}>
            {!isMe && <Image source={{ uri: avatar }} style={st.messageAvatar} />}
            <View style={[st.messageContent, isMe && st.messageContentRight]}>
              {repliedMsg && (
                <View style={st.replyBubble}>
                  <View style={st.replyBubbleLine} />
                  <View style={st.replyBubbleContent}>
                    <Text style={st.replyBubbleName}>{repliedMsg.isSent ? 'You' : name}</Text>
                    <Text style={st.replyBubbleText} numberOfLines={1}>{repliedMsg.text}</Text>
                  </View>
                </View>
              )}
              {item.type === 'text' && (
                <View style={[st.bubble, isMe ? st.myBubble : st.theirBubble]}>
                  <Text style={[st.messageText, isMe && st.myMessageText]}>{item.text}</Text>
                </View>
              )}
              {item.type === 'image' && item.uri && (
                <TouchableOpacity onPress={() => { setSelectedImage(item.uri || null); setShowImagePreview(true); }}>
                  <Image source={{ uri: item.uri }} style={st.messageImage} />
                </TouchableOpacity>
              )}
              <View style={st.messageFooter}>
                <Text style={st.messageTime}>{getPoeticTime(item.time)}</Text>
                {isMe && (
                  <Text style={st.statusOnly}>
                    {item.status === 'opened' ? '✓✓' : item.status === 'delivered' ? '✓✓' : '✓'}
                  </Text>
                )}
              </View>
              {hasReactions && <MessageReactions reactions={mr} userReaction={ur} onAddReaction={() => setShowReactionPicker(item.id)} onRemoveReaction={(r) => {
                const cur = userReactions[item.id];
                if (cur === r) { setReactions(p => { const m = { ...p[item.id] }; m[r] = Math.max(0, (m[r] || 0) - 1); return { ...p, [item.id]: m }; }); setUserReactions(p => { const u = { ...p }; delete u[item.id]; return u; }); }
                else { if (cur) { setReactions(p => { const m = { ...p[item.id] }; m[cur] = Math.max(0, (m[cur] || 0) - 1); m[r] = (m[r] || 0) + 1; return { ...p, [item.id]: m }; }); } else { setReactions(p => ({ ...p, [item.id]: { ...p[item.id], [r]: (p[item.id]?.[r] || 0) + 1 } })); } setUserReactions(p => ({ ...p, [item.id]: r })); }
                setShowReactionPicker(null);
              }} isSent={isMe} />}
            </View>
          </Pressable>
        </AnimatedMessage>
      </>
    );
  };

  return (
    <KeyboardAvoidingView style={st.keyboardAvoid} behavior={Platform.OS === 'ios' ? 'padding' : 'height'} keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}>
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <SafeAreaView style={st.container}>
          <StatusBar barStyle="light-content" backgroundColor={Colors.background} />
          <View style={st.header}>
            <TouchableOpacity style={st.backButton} onPress={() => setShowExitDialog(true)}><Ionicons name="arrow-back" size={24} color={Colors.text.primary} /></TouchableOpacity>
            <TouchableOpacity style={st.profileButton}><View style={st.avatarContainer}><Image source={{ uri: avatar }} style={st.avatar} />{online && <View style={st.onlineDot} />}</View></TouchableOpacity>
            <View style={st.headerInfo}><Text style={st.name}>{name}</Text><Text style={st.status}>{online ? 'Online' : 'Offline'}</Text></View>
            <TouchableOpacity style={st.headerAction} onPress={() => navigation.navigate('Call', { callType: 'voice', partnerName: name, partnerAvatar: avatar })}><Ionicons name="call-outline" size={22} color={Colors.text.primary} /></TouchableOpacity>
            <TouchableOpacity style={st.headerAction} onPress={() => navigation.navigate('Call', { callType: 'video', partnerName: name, partnerAvatar: avatar })}><Ionicons name="videocam-outline" size={22} color={Colors.text.primary} /></TouchableOpacity>
          </View>

          {socialSignal && <View style={st.socialSignal}><Text style={st.socialSignalText}>{socialSignal}</Text></View>}

          {showSilenceOptions && (
            <View style={st.silenceRescue}>
              <Text style={st.silenceText}>{silenceLevel === 45 ? 'No rush — people reply in their own time.' : 'Want to hang here a bit, or meet someone new?'}</Text>
              <View style={st.silenceActions}>
                <TouchableOpacity style={st.silenceButton} onPress={() => { setShowSilenceOptions(false); setSilenceTimer(0); setSilenceLevel(45); analytics.silenceRescueDismissed(); }}><Text style={st.silenceButtonText}>{silenceLevel === 45 ? 'No rush' : 'Wait a bit more'}</Text></TouchableOpacity>
                <TouchableOpacity style={st.silenceButtonOutline} onPress={() => { analytics.silenceRescueExit(); navigation.navigate('LiveMatch'); }}><Text style={st.silenceButtonOutlineText}>Meet someone else</Text></TouchableOpacity>
              </View>
            </View>
          )}

          <PresenceIndicator bothHere={bothHere} />

          <FlatList
            ref={flatListRef} data={messages} renderItem={renderMessage}
            keyExtractor={(i) => i.id} contentContainerStyle={st.messagesContent}
            showsVerticalScrollIndicator={false} inverted keyboardShouldPersistTaps="handled"
            initialNumToRender={10} maxToRenderPerBatch={5} windowSize={5}
            ListHeaderComponent={isTyping ? <TypingIndicator /> : null}
          />

          {showReactionPicker && (
            <View style={st.reactionPickerOverlay}>
              <Pressable style={st.reactionPickerBackdrop} onPress={() => setShowReactionPicker(null)} />
              <View style={st.reactionPickerContainer}><ReactionPicker onSelect={handleReactionSelect} onClose={() => setShowReactionPicker(null)} /></View>
            </View>
          )}

          <ExitDialog visible={showExitDialog} onClose={() => setShowExitDialog(false)} onKeepTalking={() => setShowExitDialog(false)} onMeetSomeone={() => { setShowExitDialog(false); navigation.navigate('LiveMatch'); }} onGoHome={() => { setShowExitDialog(false); navigation.navigate('MainTabs', { screen: 'Home' }); }} partnerName={name} />

          {replyTo && (
            <View style={st.replyPreview}>
              <View style={st.replyLine} />
              <View style={st.replyContent}><Text style={st.replyName}>{replyTo.isSent ? 'You' : name}</Text><Text style={st.replyText} numberOfLines={1}>{replyTo.text}</Text></View>
              <TouchableOpacity onPress={() => setReplyTo(null)}><Ionicons name="close" size={20} color={Colors.text.tertiary} /></TouchableOpacity>
            </View>
          )}

          {!authReady ? (
            <View style={st.authGate}><ActivityIndicator size="small" color={Colors.primary} /><Text style={st.authGateText}>Connecting...</Text></View>
          ) : (
            <>
              {showQuickReplies && inputText === '' && conversationPhase !== 'vulnerable' && (
                <QuickReplyChips suggestions={getPhaseChips()} onSelect={(r) => { setInputText(r); setShowQuickReplies(false); }} />
              )}
              <View style={[st.inputContainer, { paddingBottom: Math.max(insets.bottom, 8) }]}>
                <TouchableOpacity style={st.attachButton} onPress={() => setShowMediaOptions(true)}>
                  <Ionicons name="add-circle-outline" size={28} color={Colors.text.secondary} />
                </TouchableOpacity>
                <View style={st.inputWrapper}>
                  <TextInput style={st.input} value={inputText} onChangeText={setInputText} placeholder="Message..." placeholderTextColor={Colors.text.tertiary} multiline />
                </View>
                {inputText.trim() ? (
                  <TouchableOpacity style={st.sendButton} onPress={handleSendText}>
                    <Animated.View style={{ transform: [{ scale: sendRipple.interpolate({ inputRange: [0, 0.5, 1], outputRange: [1, 1.2, 1] }) }] }}>
                      <Ionicons name="send" size={22} color={Colors.primary} />
                    </Animated.View>
                  </TouchableOpacity>
                ) : (
                  <VoiceRecorder onSend={() => {}} onCancel={() => {}} />
                )}
              </View>
            </>
          )}

          <Modal visible={showImagePreview} transparent animationType="fade">
            <View style={st.imagePreviewOverlay}>
              <TouchableOpacity style={st.imagePreviewClose} onPress={() => setShowImagePreview(false)}><Ionicons name="close" size={28} color="#FFF" /></TouchableOpacity>
              {selectedImage && <Image source={{ uri: selectedImage }} style={st.imagePreviewFull} resizeMode="contain" />}
              <View style={st.imagePreviewActions}>
                <TouchableOpacity style={st.imagePreviewBtn} onPress={() => setShowImagePreview(false)}><Text style={st.imagePreviewBtnText}>Cancel</Text></TouchableOpacity>
                <TouchableOpacity style={[st.imagePreviewBtn, st.imagePreviewSendBtn]} onPress={() => selectedImage && handleSendImage(selectedImage)}><Text style={st.imagePreviewSendText}>Send</Text></TouchableOpacity>
              </View>
            </View>
          </Modal>

          <Modal visible={showMediaOptions} transparent animationType="slide">
            <Pressable style={st.modalOverlay} onPress={() => setShowMediaOptions(false)}>
              <View style={st.mediaSheet}>
                <View style={st.mediaSheetHandle} />
                <Text style={st.mediaSheetTitle}>Share Content</Text>
                <View style={st.mediaGrid2}>
                  <TouchableOpacity style={st.mediaOption2} onPress={handleTakePhoto}>
                    <View style={[st.mediaIcon2, { backgroundColor: Colors.primary + '20' }]}><Ionicons name="camera" size={26} color={Colors.primary} /></View>
                    <Text style={st.mediaLabel2}>Camera</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={st.mediaOption2} onPress={handlePickImage}>
                    <View style={[st.mediaIcon2, { backgroundColor: Colors.online + '20' }]}><Ionicons name="images" size={26} color={Colors.online} /></View>
                    <Text style={st.mediaLabel2}>Gallery</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={st.mediaOption2} onPress={() => Alert.alert('Coming Soon', 'Voice notes will be available soon! 🎤')}>
                    <View style={[st.mediaIcon2, { backgroundColor: '#9C27B0' + '20' }]}><Ionicons name="mic" size={26} color="#9C27B0" /></View>
                    <Text style={st.mediaLabel2}>Voice Note</Text>
                    <Text style={st.comingSoonBadge}>Soon</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </Pressable>
          </Modal>
        </SafeAreaView>
      </TouchableWithoutFeedback>
    </KeyboardAvoidingView>
  );
};

export default ConversationScreen;

const st = StyleSheet.create({
  keyboardAvoid: { flex: 1, backgroundColor: Colors.background },
  container: { flex: 1, backgroundColor: Colors.background },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, paddingVertical: 8, borderBottomWidth: 0.5, borderBottomColor: Colors.border },
  backButton: { padding: 8 },
  profileButton: { marginRight: 10 },
  avatarContainer: { position: 'relative' },
  avatar: { width: 38, height: 38, borderRadius: 19 },
  onlineDot: { position: 'absolute', bottom: 0, right: 0, width: 10, height: 10, borderRadius: 5, backgroundColor: Colors.online, borderWidth: 2, borderColor: Colors.background },
  headerInfo: { flex: 1 },
  name: { color: Colors.text.primary, fontSize: 16, fontWeight: '600' },
  status: { color: Colors.text.tertiary, fontSize: 12 },
  headerAction: { padding: 8, marginLeft: 4 },
  socialSignal: { alignItems: 'center', paddingVertical: 6, backgroundColor: Colors.primary + '08' },
  socialSignalText: { color: Colors.primary, fontSize: 12, fontWeight: '500', fontStyle: 'italic' },
  silenceRescue: { paddingHorizontal: 16, paddingVertical: 10, backgroundColor: Colors.card, borderBottomWidth: 0.5, borderBottomColor: Colors.border, alignItems: 'center' },
  silenceText: { color: Colors.text.secondary, fontSize: 13, marginBottom: 8 },
  silenceActions: { flexDirection: 'row', gap: 10 },
  silenceButton: { backgroundColor: Colors.primary, paddingHorizontal: 16, paddingVertical: 8, borderRadius: 16 },
  silenceButtonText: { color: '#FFFFFF', fontSize: 13, fontWeight: '600' },
  silenceButtonOutline: { borderWidth: 1, borderColor: Colors.primary, paddingHorizontal: 16, paddingVertical: 8, borderRadius: 16 },
  silenceButtonOutlineText: { color: Colors.primary, fontSize: 13, fontWeight: '500' },
  messagesContent: { paddingHorizontal: 8, paddingVertical: 16, paddingBottom: 8 },
  messageContainer: { marginBottom: 10, flexDirection: 'row', alignItems: 'flex-end' },
  messageLeft: { justifyContent: 'flex-start', marginRight: 40 },
  messageRight: { justifyContent: 'flex-end', marginLeft: 40 },
  messageAvatar: { width: 28, height: 28, borderRadius: 14, marginRight: 8 },
  messageContent: { maxWidth: '100%' },
  messageContentRight: { alignItems: 'flex-end' },
  bubble: { paddingHorizontal: 14, paddingVertical: 10, borderRadius: 22 },
  myBubble: { backgroundColor: Colors.primary, borderBottomRightRadius: 6 },
  theirBubble: { backgroundColor: Colors.card, borderBottomLeftRadius: 6 },
  messageText: { color: Colors.text.primary, fontSize: 15, lineHeight: 21 },
  myMessageText: { color: '#FFFFFF' },
  messageImage: { width: 200, height: 200, borderRadius: 16, marginBottom: 4 },
  messageFooter: { flexDirection: 'row', alignItems: 'center', marginTop: 4, paddingHorizontal: 4, gap: 4 },
  messageTime: { color: Colors.text.quaternary, fontSize: 10 },
  statusOnly: { color: Colors.text.quaternary, fontSize: 10 },
  dayDivider: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8, paddingHorizontal: 16, gap: 8 },
  dayLine: { flex: 1, height: 0.5, backgroundColor: Colors.border },
  dayText: { color: Colors.text.quaternary, fontSize: 11, fontWeight: '500' },
  replyBubble: { flexDirection: 'row', marginBottom: 4, gap: 6 },
  replyBubbleLine: { width: 2, borderRadius: 1, backgroundColor: Colors.primary },
  replyBubbleContent: { flex: 1, backgroundColor: Colors.background, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 4 },
  replyBubbleName: { color: Colors.primary, fontSize: 10, fontWeight: '600' },
  replyBubbleText: { color: Colors.text.tertiary, fontSize: 11, marginTop: 1 },
  reactionPickerOverlay: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, justifyContent: 'center', alignItems: 'center', zIndex: 1000 },
  reactionPickerBackdrop: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.3)' },
  reactionPickerContainer: { zIndex: 1001 },
  imagePreviewOverlay: { flex: 1, backgroundColor: '#000', justifyContent: 'center' },
  imagePreviewClose: { position: 'absolute', top: 50, left: 20, zIndex: 10, padding: 8 },
  imagePreviewFull: { width: '100%', height: '80%' },
  imagePreviewActions: { position: 'absolute', bottom: 40, left: 20, right: 20, flexDirection: 'row', justifyContent: 'space-between' },
  imagePreviewBtn: { paddingHorizontal: 24, paddingVertical: 12, borderRadius: 30, backgroundColor: 'rgba(255,255,255,0.2)' },
  imagePreviewBtnText: { color: '#FFF', fontSize: 16, fontWeight: '500' },
  imagePreviewSendBtn: { backgroundColor: Colors.primary },
  imagePreviewSendText: { color: '#FFF', fontSize: 16, fontWeight: '600' },
  replyPreview: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 8, backgroundColor: Colors.card, borderTopWidth: 0.5, borderTopColor: Colors.border, gap: 8 },
  replyLine: { width: 3, height: 32, borderRadius: 2, backgroundColor: Colors.primary },
  replyContent: { flex: 1 },
  replyName: { color: Colors.primary, fontSize: 12, fontWeight: '600', marginBottom: 2 },
  replyText: { color: Colors.text.secondary, fontSize: 13 },
  authGate: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 16, borderTopWidth: 0.5, borderTopColor: Colors.border, gap: 8 },
  authGateText: { color: Colors.text.secondary, fontSize: 14 },
  inputContainer: { flexDirection: 'row', alignItems: 'flex-end', paddingHorizontal: 12, paddingVertical: 10, borderTopWidth: 0.5, borderTopColor: Colors.border, backgroundColor: Colors.background },
  attachButton: { padding: 8, marginRight: 4 },
  inputWrapper: { flex: 1, backgroundColor: Colors.card, borderRadius: 24, paddingHorizontal: 16, paddingVertical: Platform.OS === 'ios' ? 10 : 8, maxHeight: 120 },
  input: { color: Colors.text.primary, fontSize: 15, padding: 0 },
  sendButton: { padding: 8, marginLeft: 4 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  mediaSheet: { backgroundColor: Colors.background, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, paddingBottom: 40 },
  mediaSheetHandle: { width: 40, height: 4, backgroundColor: Colors.border, borderRadius: 2, alignSelf: 'center', marginBottom: 16 },
  mediaSheetTitle: { color: Colors.text.primary, fontSize: 18, fontWeight: '600', textAlign: 'center', marginBottom: 20 },
  mediaGrid2: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, justifyContent: 'center' },
  mediaOption2: { width: '30%', alignItems: 'center', paddingVertical: 12, position: 'relative' },
  mediaIcon2: { width: 56, height: 56, borderRadius: 28, justifyContent: 'center', alignItems: 'center', marginBottom: 8 },
  mediaLabel2: { color: Colors.text.secondary, fontSize: 12, fontWeight: '500' },
  comingSoonBadge: { position: 'absolute', top: 4, right: 8, backgroundColor: Colors.gold, paddingHorizontal: 6, paddingVertical: 1, borderRadius: 6, fontSize: 9, color: '#000', fontWeight: '700', overflow: 'hidden' },
});