import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  SafeAreaView,
  StatusBar,
  ScrollView,
  Animated,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { Colors } from '../theme/colors';
import ReengagementBanner from '../components/ReengagementBanner';

// ============================================================
// MOCK DATA
// ============================================================

const MOCK_ACTIVITY = {
  hasActivity: true,
  activePeople: 8,
  repliesWaiting: 3,
  instantMatchAvailable: true,
  liveNow: 4,
  lastChat: {
    name: 'Alex',
    avatar: 'https://i.pravatar.cc/150?img=2',
    message: 'Yo, check this out 🔥',
  },
  onlineUsers: [
    { id: '1', name: 'Alex', avatar: 'https://i.pravatar.cc/150?img=2' },
    { id: '2', name: 'Jordan', avatar: 'https://i.pravatar.cc/150?img=3' },
    { id: '3', name: 'Sam', avatar: 'https://i.pravatar.cc/150?img=4' },
    { id: '4', name: 'Taylor', avatar: 'https://i.pravatar.cc/150?img=5' },
    { id: '5', name: 'Morgan', avatar: 'https://i.pravatar.cc/150?img=6' },
  ],
  suggestedActions: [
    { id: '1', label: 'Reply to Alex', icon: '💬' },
    { id: '2', label: 'Match with someone new', icon: '⚡' },
    { id: '3', label: 'See who\'s online', icon: '🟢' },
  ],
};

// ============================================================
// COMPONENT
// ============================================================

export default function ActionLayerScreen() {
  const navigation = useNavigation<any>();
  const activity = MOCK_ACTIVITY;

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(20)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 400,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 400,
        useNativeDriver: true,
      }),
    ]).start();

    // Subtle pulse on the primary CTA
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.03,
          duration: 1200,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1200,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  const handleStartSomething = () => {
    navigation.navigate('LiveMatch');
  };

  const handleContinueChat = () => {
    navigation.navigate('Conversation', {
      chatId: '1',
      name: activity.lastChat.name,
      avatar: activity.lastChat.avatar,
      online: true,
    });
  };

  const handleOnlineUsers = () => {
    navigation.navigate('MainTabs', { screen: 'Chat' });
  };

  const handleReplies = () => {
    navigation.navigate('MainTabs', { screen: 'Chat' });
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.background} />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View
          style={[
            styles.content,
            {
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }],
            },
          ]}
        >
          {/* Header */}
          <Text style={styles.greeting}>
            {activity.hasActivity ? 'Something is happening' : 'Start something new'}
          </Text>
          <Text style={styles.subtitle}>
            {activity.hasActivity
              ? 'People are active right now'
              : 'The fastest way to talk to someone new'}
          </Text>

          {/* 🔥 PHASE 9.5: Reengagement Banner */}
          <ReengagementBanner />

          {/* Activity Panel */}
          {activity.hasActivity && (
            <View style={styles.activityPanel}>
              <View style={styles.activityRow}>
                <View style={styles.activityItem}>
                  <View style={styles.activityDot} />
                  <Text style={styles.activityValue}>{activity.activePeople}</Text>
                  <Text style={styles.activityLabel}>active now</Text>
                </View>
                <View style={styles.activityDivider} />
                <View style={styles.activityItem}>
                  <Ionicons name="chatbubble" size={16} color={Colors.primary} />
                  <Text style={styles.activityValue}>{activity.repliesWaiting}</Text>
                  <Text style={styles.activityLabel}>replies waiting</Text>
                </View>
                <View style={styles.activityDivider} />
                <View style={styles.activityItem}>
                  <Text style={styles.activityValue}>{activity.liveNow}</Text>
                  <Text style={styles.activityLabel}>live now</Text>
                </View>
              </View>
            </View>
          )}

          {/* PRIMARY CTA — "Start Something" */}
          <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
            <TouchableOpacity
              style={styles.primaryButton}
              onPress={handleStartSomething}
              activeOpacity={0.9}
            >
              <Text style={styles.primaryButtonIcon}>⚡</Text>
              <View style={styles.primaryButtonTextContainer}>
                <Text style={styles.primaryButtonText}>Start Something</Text>
                <Text style={styles.primaryButtonSubtext}>
                  {activity.instantMatchAvailable
                    ? 'Instant match available now'
                    : 'Talk to someone new'}
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={22} color="#FFFFFF" />
            </TouchableOpacity>
          </Animated.View>

          {/* Online Users Strip */}
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>🟢 Online now</Text>
            <TouchableOpacity onPress={handleOnlineUsers}>
              <Text style={styles.seeAll}>See all</Text>
            </TouchableOpacity>
          </View>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.onlineList}
          >
            {activity.onlineUsers.map((user) => (
              <TouchableOpacity
                key={user.id}
                style={styles.onlineUser}
                onPress={() =>
                  navigation.navigate('Conversation', {
                    chatId: user.id,
                    name: user.name,
                    avatar: user.avatar,
                    online: true,
                  })
                }
                activeOpacity={0.7}
              >
                <View style={styles.onlineAvatarContainer}>
                  <Image source={{ uri: user.avatar }} style={styles.onlineAvatar} />
                  <View style={styles.onlineDot} />
                </View>
                <Text style={styles.onlineName} numberOfLines={1}>
                  {user.name}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          {/* Quick Actions */}
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>⚡ Quick actions</Text>
          </View>
          {activity.suggestedActions.map((action) => (
            <TouchableOpacity
              key={action.id}
              style={styles.actionCard}
              onPress={() => {
                if (action.id === '1') handleContinueChat();
                else if (action.id === '2') handleStartSomething();
                else handleOnlineUsers();
              }}
              activeOpacity={0.7}
            >
              <Text style={styles.actionIcon}>{action.icon}</Text>
              <Text style={styles.actionLabel}>{action.label}</Text>
              <Ionicons name="chevron-forward" size={18} color={Colors.text.tertiary} />
            </TouchableOpacity>
          ))}

          {/* Empty State — if no activity */}
          {!activity.hasActivity && (
            <View style={styles.emptyState}>
              <Text style={styles.emptyTitle}>People usually join around now</Text>
              <Text style={styles.emptySubtitle}>
                New matches available soon. Say hi to someone new.
              </Text>
            </View>
          )}
        </Animated.View>
      </ScrollView>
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
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 40,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  greeting: {
    color: Colors.text.primary,
    fontSize: 26,
    fontWeight: '700',
    marginBottom: 4,
  },
  subtitle: {
    color: Colors.text.secondary,
    fontSize: 15,
    marginBottom: 24,
  },
  activityPanel: {
    backgroundColor: Colors.cardElevated,
    borderRadius: 20,
    padding: 16,
    marginBottom: 24,
    borderWidth: 0.5,
    borderColor: Colors.border,
  },
  activityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
  },
  activityItem: {
    alignItems: 'center',
  },
  activityDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.online,
    marginBottom: 6,
  },
  activityValue: {
    color: Colors.text.primary,
    fontSize: 20,
    fontWeight: '700',
  },
  activityLabel: {
    color: Colors.text.tertiary,
    fontSize: 11,
    marginTop: 2,
  },
  activityDivider: {
    width: 1,
    height: 40,
    backgroundColor: Colors.border,
  },
  primaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.primary,
    padding: 18,
    borderRadius: 24,
    marginBottom: 28,
    ...Colors.glow.primary,
  },
  primaryButtonIcon: {
    fontSize: 28,
    marginRight: 14,
  },
  primaryButtonTextContainer: {
    flex: 1,
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
  },
  primaryButtonSubtext: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 13,
    marginTop: 2,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    color: Colors.text.primary,
    fontSize: 16,
    fontWeight: '600',
  },
  seeAll: {
    color: Colors.primary,
    fontSize: 13,
    fontWeight: '500',
  },
  onlineList: {
    gap: 16,
    marginBottom: 24,
  },
  onlineUser: {
    alignItems: 'center',
    width: 60,
  },
  onlineAvatarContainer: {
    position: 'relative',
    marginBottom: 6,
  },
  onlineAvatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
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
  onlineName: {
    color: Colors.text.secondary,
    fontSize: 11,
    textAlign: 'center',
  },
  actionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.card,
    padding: 16,
    borderRadius: 16,
    marginBottom: 8,
    borderWidth: 0.5,
    borderColor: Colors.border,
  },
  actionIcon: {
    fontSize: 22,
    marginRight: 14,
  },
  actionLabel: {
    flex: 1,
    color: Colors.text.primary,
    fontSize: 15,
    fontWeight: '500',
  },
  emptyState: {
    alignItems: 'center',
    paddingTop: 40,
  },
  emptyTitle: {
    color: Colors.text.primary,
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
  },
  emptySubtitle: {
    color: Colors.text.tertiary,
    fontSize: 14,
    textAlign: 'center',
  },
});