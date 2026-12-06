import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { Colors } from '../theme/colors';
import { getOnlineUsers, getUsersWithStories } from '../data/mockUsers';

// ============================================================
// COMPONENT
// ============================================================

export default function FastActions() {
  const navigation = useNavigation<any>();
  const onlineUsers = getOnlineUsers();
  const storyUsers = getUsersWithStories().filter(u => u.online && !u.storyViewed);

  const actions = [
    {
      id: 'match',
      icon: 'flash' as const,
      label: 'Start Match',
      subtitle: onlineUsers.length > 0 ? `${onlineUsers.length} people ready` : 'Join the queue',
      color: '#FFD700',
      bgColor: '#FFD70015',
      action: () => navigation.navigate('LiveMatch'),
    },
    ...(onlineUsers.length > 0 ? [{
      id: 'continue_chat',
      icon: 'chatbubble' as const,
      label: onlineUsers[0].name,
      subtitle: 'Continue conversation',
      color: Colors.primary,
      bgColor: Colors.primary + '15',
      action: () => navigation.navigate('Conversation', {
        chatId: onlineUsers[0].id,
        name: onlineUsers[0].name,
        avatar: onlineUsers[0].avatar,
        online: true,
      }),
    }] : []),
    ...(storyUsers.length > 0 ? [{
      id: 'story',
      icon: 'camera' as const,
      label: storyUsers[0].name,
      subtitle: 'New story',
      color: '#9C27B0',
      bgColor: '#9C27B015',
      action: () => navigation.navigate('StoryViewer', {
        stories: [{ id: storyUsers[0].id, name: storyUsers[0].name, avatar: storyUsers[0].avatar, imageUrl: `https://picsum.photos/800/1400?random=${Math.floor(Math.random() * 100)}`, duration: 5 }],
        initialIndex: 0,
      }),
    }] : []),
  ].filter(Boolean);

  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.container}>
      {actions.map((action) => (
        <TouchableOpacity key={action.id} style={[styles.button, { backgroundColor: action.bgColor }]} onPress={action.action} activeOpacity={0.7}>
          <Ionicons name={action.icon} size={18} color={action.color} />
          <View>
            <Text style={[styles.label, { color: action.color }]}>{action.label}</Text>
            <Text style={styles.subtitle}>{action.subtitle}</Text>
          </View>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );
}

// ============================================================
// STYLES
// ============================================================

const styles = StyleSheet.create({
  container: { paddingHorizontal: 14, paddingVertical: 10, gap: 8 },
  button: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 14, paddingVertical: 10, borderRadius: 20, gap: 8,
    borderWidth: 0.5, borderColor: Colors.border,
  },
  label: { fontSize: 13, fontWeight: '600' },
  subtitle: { fontSize: 10, color: Colors.text.tertiary, marginTop: 1 },
});