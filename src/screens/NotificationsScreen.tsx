import React, { useMemo } from 'react';
import {
  View, Text, StyleSheet, FlatList, StatusBar, TouchableOpacity, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../theme/colors';
import { useNotificationStore, Notification } from '../store/notificationStore';
import NotificationItem from '../components/NotificationItem';

const NotificationsScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const { notifications, markAsRead, markAllAsRead } = useNotificationStore();

  const groupedNotifications = useMemo(() => {
    const today: Notification[] = [];
    const earlier: Notification[] = [];
    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    notifications.forEach((n) => {
      if (n.timestamp >= todayStart) { today.push(n); }
      else { earlier.push(n); }
    });
    return { today, earlier };
  }, [notifications]);

  const handleNotificationPress = (notification: Notification) => {
    markAsRead(notification.id);
    switch (notification.type) {
      case 'message':
      case 'reply_chat':
        if (notification.data?.chatId) {
          navigation.navigate('Conversation', {
            chatId: notification.data.chatId,
            name: notification.title.replace(' sent you a message', '').replace(' replied to you', ''),
            avatar: notification.avatar, online: true,
          });
        }
        break;
      case 'someone_wants_to_talk':
        if (notification.data?.chatId) {
          navigation.navigate('Conversation', {
            chatId: notification.data.chatId,
            name: notification.title.replace(' wants to chat', ''),
            avatar: notification.avatar, online: true,
          });
        }
        break;
      case 'story_reply':
        if (notification.data?.chatId) {
          navigation.navigate('Conversation', {
            chatId: notification.data.chatId,
            name: notification.title.replace(' responded to your story', ''),
            avatar: notification.avatar, online: true,
          });
        }
        break;
      case 'match_active': navigation.navigate('LiveMatch'); break;
      case 'people_online': navigation.navigate('MainTabs', { screen: 'Chat' }); break;
      case 'friend_request': navigation.navigate('MainTabs', { screen: 'Friends' }); break;
      case 'community_post':
        if (notification.data?.communityId) {
          navigation.navigate('CommunityDetail', {
            communityId: notification.data.communityId,
            name: notification.title.replace('New post in ', ''),
            description: '', icon: '👥', memberCount: 0, onlineCount: 0, type: 'public',
          });
        }
        break;
      case 'mention': Alert.alert('Post Detail', 'Post detail coming soon!'); break;
      default: break;
    }
  };

  const handleMarkAllRead = () => { markAllAsRead(); };

  const renderSection = (title: string, data: Notification[]) => {
    if (data.length === 0) return null;
    return (
      <View style={s.section}>
        <Text style={s.sectionTitle}>{title}</Text>
        {data.map((item) => (
          <NotificationItem key={item.id} notification={item} onPress={() => handleNotificationPress(item)} />
        ))}
      </View>
    );
  };

  const total = groupedNotifications.today.length + groupedNotifications.earlier.length;
  const hasUnread = notifications.some(n => !n.read);

  return (
    <SafeAreaView style={s.container} edges={['top', 'bottom']}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.background} />
      <View style={s.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={s.backButton}>
          <Ionicons name="arrow-back" size={24} color={Colors.text.primary} />
        </TouchableOpacity>
        <Text style={s.headerTitle}>Notifications</Text>
        {hasUnread ? (
          <TouchableOpacity onPress={handleMarkAllRead} style={s.markReadButton}>
            <Text style={s.markReadText}>Mark all read</Text>
          </TouchableOpacity>
        ) : <View style={s.markReadButton} />}
      </View>
      <FlatList
        data={[]}
        renderItem={() => null}
        ListHeaderComponent={<>{renderSection('Today', groupedNotifications.today)}{renderSection('Earlier', groupedNotifications.earlier)}</>}
        ListEmptyComponent={
          <View style={s.emptyContainer}>
            <Ionicons name="notifications-off-outline" size={64} color={Colors.text.tertiary} />
            <Text style={s.emptyTitle}>{total > 0 ? 'No more notifications' : 'No notifications yet'}</Text>
            <Text style={s.emptySubtitle}>{total > 0 ? "You're all caught up! 🎉" : "We'll notify you when something happens"}</Text>
          </View>
        }
        ListFooterComponent={total > 0 ? <View style={s.footerContainer}><Text style={s.footerText}>No more notifications</Text><Text style={s.footerSubtext}>You're all caught up! 🎉</Text></View> : null}
        contentContainerStyle={s.listContent}
      />
    </SafeAreaView>
  );
};

export default NotificationsScreen;

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 0.5, borderBottomColor: Colors.border },
  backButton: { padding: 4 },
  headerTitle: { color: Colors.text.primary, fontSize: 20, fontWeight: '700' },
  markReadButton: { padding: 4 },
  markReadText: { color: Colors.primary, fontSize: 14, fontWeight: '500' },
  listContent: { paddingBottom: 20 },
  section: { marginBottom: 8 },
  sectionTitle: { color: Colors.text.secondary, fontSize: 14, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.5, paddingHorizontal: 16, paddingTop: 16, paddingBottom: 8 },
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingTop: 100 },
  emptyTitle: { color: Colors.text.primary, fontSize: 18, fontWeight: '600', marginTop: 16 },
  emptySubtitle: { color: Colors.text.tertiary, fontSize: 14, marginTop: 8, textAlign: 'center' },
  footerContainer: { alignItems: 'center', paddingVertical: 24 },
  footerText: { color: Colors.text.secondary, fontSize: 14, fontWeight: '500' },
  footerSubtext: { color: Colors.text.tertiary, fontSize: 13, marginTop: 4 },
});