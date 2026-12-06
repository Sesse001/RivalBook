import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { Colors } from '../theme/colors';
import { useNotificationStore } from '../store/notificationStore';

// ============================================================
// COMPONENT
// ============================================================

interface ReengagementBannerProps {
  lastOpenedDaysAgo?: number;
}

const REENGAGEMENT_MESSAGES = [
  { emoji: '👋', text: "Haven't talked to anyone today" },
  { emoji: '💬', text: 'Someone might be waiting for your reply' },
  { emoji: '⚡', text: 'New people are ready to match' },
  { emoji: '🟢', text: 'Friends are active right now' },
  { emoji: '🔥', text: 'Your community is buzzing' },
];

const ReengagementBanner: React.FC<ReengagementBannerProps> = ({ lastOpenedDaysAgo = 1 }) => {
  const navigation = useNavigation<any>();
  const { notifications, getLastActiveTime } = useNotificationStore();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(-10)).current;

  const unreadCount = notifications.filter(n => !n.read).length;
  const lastActive = getLastActiveTime();

  // Only show if there's reason to re-engage
  const shouldShow = unreadCount > 0 || (lastOpenedDaysAgo >= 1);

  useEffect(() => {
    if (shouldShow) {
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 500,
          delay: 300,
          useNativeDriver: true,
        }),
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 500,
          delay: 300,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [shouldShow]);

  if (!shouldShow) return null;

  const randomMessage = REENGAGEMENT_MESSAGES[Math.floor(Math.random() * REENGAGEMENT_MESSAGES.length)];

  const handlePress = () => {
    if (unreadCount > 0) {
      navigation.navigate('Notifications');
    } else {
      navigation.navigate('LiveMatch');
    }
  };

  return (
    <Animated.View
      style={[
        styles.container,
        {
          opacity: fadeAnim,
          transform: [{ translateY: slideAnim }],
        },
      ]}
    >
      <TouchableOpacity
        style={styles.banner}
        onPress={handlePress}
        activeOpacity={0.8}
      >
        <Text style={styles.emoji}>{randomMessage.emoji}</Text>
        <View style={styles.textContainer}>
          <Text style={styles.title}>{randomMessage.text}</Text>
          <Text style={styles.subtitle}>
            {unreadCount > 0
              ? `${unreadCount} unread notification${unreadCount > 1 ? 's' : ''}`
              : `Last active: ${lastActive}`}
          </Text>
        </View>
        <Ionicons name="chevron-forward" size={18} color={Colors.primary} />
      </TouchableOpacity>
    </Animated.View>
  );
};

export default ReengagementBanner;

// ============================================================
// STYLES
// ============================================================

const styles = StyleSheet.create({
  container: {
    paddingTop: 8,
    marginBottom: 8,
  },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.primary + '10',
    padding: 14,
    borderRadius: 16,
    borderWidth: 0.5,
    borderColor: Colors.primary + '30',
  },
  emoji: {
    fontSize: 22,
    marginRight: 12,
  },
  textContainer: {
    flex: 1,
  },
  title: {
    color: Colors.text.primary,
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 2,
  },
  subtitle: {
    color: Colors.text.tertiary,
    fontSize: 12,
  },
});