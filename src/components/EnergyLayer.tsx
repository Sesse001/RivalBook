import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { Colors } from '../theme/colors';
import { MOCK_USERS, getOnlineUsers } from '../data/mockUsers';

// ============================================================
// COMPONENT
// ============================================================

export default function EnergyLayer() {
  const navigation = useNavigation<any>();
  const [currentSignal, setCurrentSignal] = useState(0);
  const fadeAnim = useRef(new Animated.Value(1)).current;
  const slideAnim = useRef(new Animated.Value(0)).current;

  const onlineUsers = getOnlineUsers();
  const onlineCount = onlineUsers.length;
  const typingUsers = onlineUsers.filter(u => u.isTyping);
  const storyUsers = onlineUsers.filter(u => u.hasStory && !u.storyViewed);
  const wantToChatUsers = onlineUsers.filter(u => u.wantsToChat);

  // 🔥 Tier 1 — Personal (real names from mock data)
  const ENERGY_SIGNALS: { id: string; icon: string; text: string; color: string; tier: number; action?: () => void }[] = [
    ...(typingUsers.length > 0 ? [{
      id: 'typing',
      icon: 'text' as const,
      text: `${typingUsers[0].name} is typing...`,
      color: Colors.typing,
      tier: 1,
      action: () => navigation.navigate('Conversation', {
        chatId: typingUsers[0].id,
        name: typingUsers[0].name,
        avatar: typingUsers[0].avatar,
        online: true,
      }),
    }] : []),
    ...(storyUsers.length > 0 ? [{
      id: 'story',
      icon: 'camera' as const,
      text: `${storyUsers[0].name} has a new story`,
      color: '#9C27B0',
      tier: 1,
      action: () => navigation.navigate('StoryViewer', {
        stories: [{
          id: storyUsers[0].id,
          name: storyUsers[0].name,
          avatar: storyUsers[0].avatar,
          imageUrl: `https://picsum.photos/800/1400?random=${Math.floor(Math.random() * 100)}`,
          duration: 5,
        }],
        initialIndex: 0,
      }),
    }] : []),
    ...(wantToChatUsers.length > 0 ? [{
      id: 'wantstochat',
      icon: 'chatbubble-ellipses' as const,
      text: `${wantToChatUsers[0].name} wants to chat`,
      color: Colors.primary,
      tier: 1,
      action: () => navigation.navigate('LiveMatch'),
    }] : []),
    ...(onlineUsers.length > 0 ? [{
      id: 'online_personal',
      icon: 'person-circle' as const,
      text: `${onlineUsers[0].name} is online now`,
      color: Colors.online,
      tier: 1,
      action: () => navigation.navigate('Conversation', {
        chatId: onlineUsers[0].id,
        name: onlineUsers[0].name,
        avatar: onlineUsers[0].avatar,
        online: true,
      }),
    }] : []),
    // Tier 2 — Social
    ...(onlineCount >= 3 ? [{
      id: 'friends_active',
      icon: 'people' as const,
      text: `${onlineCount} friends active now`,
      color: Colors.online,
      tier: 2,
      action: () => navigation.navigate('MainTabs', { screen: 'Friends' }),
    }] : []),
    // Tier 3 — Generic fallback
    {
      id: 'generic_online',
      icon: 'pulse' as const,
      text: onlineCount > 0 ? `${onlineCount} people online now` : 'People usually join around this time',
      color: Colors.text.secondary,
      tier: 3,
    },
  ].filter(Boolean);

  useEffect(() => {
    if (ENERGY_SIGNALS.length <= 1) return;
    
    const interval = setInterval(() => {
      Animated.parallel([
        Animated.timing(fadeAnim, { toValue: 0, duration: 300, useNativeDriver: true }),
        Animated.timing(slideAnim, { toValue: -10, duration: 300, useNativeDriver: true }),
      ]).start(() => {
        setCurrentSignal(prev => (prev + 1) % ENERGY_SIGNALS.length);
        slideAnim.setValue(10);
        Animated.parallel([
          Animated.timing(fadeAnim, { toValue: 1, duration: 300, useNativeDriver: true }),
          Animated.timing(slideAnim, { toValue: 0, duration: 300, useNativeDriver: true }),
        ]).start();
      });
    }, 3500);

    return () => clearInterval(interval);
  }, [ENERGY_SIGNALS.length]);

  const signal = ENERGY_SIGNALS[currentSignal];

  const SignalContent = (
    <>
      <Ionicons name={signal.icon as any} size={16} color={signal.color} />
      <Text style={[styles.text, { color: signal.color }]}>{signal.text}</Text>
      {signal.action && <Ionicons name="chevron-forward" size={14} color={signal.color} />}
    </>
  );

  if (signal.action) {
    return (
      <TouchableOpacity style={styles.container} onPress={signal.action} activeOpacity={0.8}>
        <Animated.View style={[styles.innerContainer, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
          {SignalContent}
        </Animated.View>
      </TouchableOpacity>
    );
  }

  return (
    <Animated.View style={[styles.container, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
      <View style={styles.innerContainer}>{SignalContent}</View>
    </Animated.View>
  );
}

// ============================================================
// STYLES
// ============================================================

const styles = StyleSheet.create({
  container: { marginHorizontal: 16, marginTop: 8 },
  innerContainer: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    paddingVertical: 10, paddingHorizontal: 16,
    backgroundColor: Colors.card, borderRadius: 20, gap: 8,
    borderWidth: 0.5, borderColor: Colors.border,
  },
  text: { fontSize: 13, fontWeight: '600' },
});