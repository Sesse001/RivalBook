import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../theme/colors';
import { Notification, NotificationType } from '../store/notificationStore';

// ============================================================
// TYPES
// ============================================================

interface NotificationItemProps {
  notification: Notification;
  onPress: () => void;
}

// ============================================================
// TYPE CONFIG
// ============================================================

const getTypeConfig = (type: NotificationType) => {
  const configs: Record<NotificationType, { icon: string; color: string; bgColor: string }> = {
    message: { icon: 'chatbubble', color: Colors.primary, bgColor: Colors.primary + '20' },
    friend_request: { icon: 'person-add', color: Colors.online, bgColor: Colors.online + '20' },
    community_post: { icon: 'people', color: '#9C27B0', bgColor: '#9C27B020' },
    mention: { icon: 'at', color: Colors.primary, bgColor: Colors.primary + '20' },
    like: { icon: 'heart', color: Colors.primary, bgColor: Colors.primary + '20' },
    reaction: { icon: 'happy', color: '#FFD700', bgColor: '#FFD70020' },
    reply_chat: { icon: 'chatbubble-ellipses', color: Colors.primary, bgColor: Colors.primary + '20' },
    trending: { icon: 'flame', color: '#FF6B35', bgColor: '#FF6B3520' },
    system: { icon: 'information-circle', color: Colors.text.tertiary, bgColor: Colors.card },
    // 🔥 PHASE 9.5: New types
    someone_wants_to_talk: { icon: 'chatbubble', color: Colors.online, bgColor: Colors.online + '20' },
    match_active: { icon: 'flash', color: '#FFD700', bgColor: '#FFD70020' },
    people_online: { icon: 'people', color: Colors.online, bgColor: Colors.online + '20' },
    story_reply: { icon: 'camera', color: '#9C27B0', bgColor: '#9C27B020' },
  };

  return configs[type] || { icon: 'notifications', color: Colors.text.tertiary, bgColor: Colors.card };
};

// ============================================================
// TIME FORMATTER
// ============================================================

const formatTime = (timestamp: Date): string => {
  const now = new Date();
  const diff = now.getTime() - timestamp.getTime();
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes}m`;
  if (hours < 24) return `${hours}h`;
  if (days < 7) return `${days}d`;
  return timestamp.toLocaleDateString();
};

// ============================================================
// COMPONENT
// ============================================================

const NotificationItem: React.FC<NotificationItemProps> = ({
  notification,
  onPress,
}) => {
  const config = getTypeConfig(notification.type);

  return (
    <TouchableOpacity
      style={[styles.container, !notification.read && styles.unread]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={[styles.iconContainer, { backgroundColor: config.bgColor }]}>
        {notification.avatar ? (
          <Image source={{ uri: notification.avatar }} style={styles.avatar} />
        ) : notification.icon ? (
          <Text style={styles.emojiIcon}>{notification.icon}</Text>
        ) : (
          <Ionicons name={config.icon as any} size={22} color={config.color} />
        )}
      </View>

      <View style={styles.content}>
        <Text style={styles.title}>{notification.title}</Text>
        {notification.subtitle && (
          <Text style={styles.subtitle} numberOfLines={1}>
            {notification.subtitle}
          </Text>
        )}
      </View>

      <View style={styles.rightSection}>
        <Text style={styles.time}>{formatTime(notification.timestamp)}</Text>
        {!notification.read && <View style={styles.unreadDot} />}
      </View>
    </TouchableOpacity>
  );
};

export default NotificationItem;

// ============================================================
// STYLES
// ============================================================

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: Colors.background,
    borderBottomWidth: 0.5,
    borderBottomColor: Colors.border,
  },
  unread: {
    backgroundColor: Colors.card,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
  },
  emojiIcon: {
    fontSize: 26,
  },
  content: {
    flex: 1,
  },
  title: {
    color: Colors.text.primary,
    fontSize: 15,
    fontWeight: '500',
    marginBottom: 4,
  },
  subtitle: {
    color: Colors.text.tertiary,
    fontSize: 13,
  },
  rightSection: {
    alignItems: 'flex-end',
    marginLeft: 8,
  },
  time: {
    color: Colors.text.tertiary,
    fontSize: 12,
    marginBottom: 4,
  },
  unreadDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: Colors.primary,
    ...Colors.glow.primary,
  },
});