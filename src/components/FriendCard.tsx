import React from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../theme/colors';

interface FriendCardProps {
  id: string; name: string; avatar: string; subtext?: string; online?: boolean;
  mood?: string; isFriend?: boolean; onPress: () => void; onActionPress?: () => void;
  onLongPress?: () => void; actionLabel?: string; actionIcon?: string; actionDisabled?: boolean;
}

const getMoodColor = (mood?: string): string => {
  if (!mood) return Colors.online;
  if (mood.includes('😊') || mood.includes('✨') || mood.includes('🔥')) return '#FFD700';
  if (mood.includes('🎧') || mood.includes('🎵')) return Colors.secondary;
  if (mood.includes('💭') || mood.includes('📚')) return '#9C27B0';
  if (mood.includes('🌙') || mood.includes('🧘')) return Colors.primary;
  if (mood.includes('☕')) return '#FF9800';
  return Colors.online;
};

const FriendCard: React.FC<FriendCardProps> = ({
  name, avatar, subtext, online, mood, isFriend = true,
  onPress, onActionPress, onLongPress, actionLabel = 'Message',
  actionIcon = 'chatbubble-outline', actionDisabled = false,
}) => {
  const moodColor = getMoodColor(mood);

  return (
    <TouchableOpacity style={styles.container} onPress={onPress} onLongPress={onLongPress} activeOpacity={0.7}>
      <View style={styles.avatarContainer}>
        {/* Mood aura ring */}
        {mood && <View style={[styles.moodAura, { borderColor: moodColor }]} />}
        <Image source={{ uri: avatar }} style={styles.avatar} />
        {online && <View style={[styles.onlineDot, { backgroundColor: moodColor }]} />}
      </View>
      <View style={styles.info}>
        <Text style={styles.name}>{name}</Text>
        {subtext && <Text style={[styles.subtext, actionDisabled && { color: Colors.gold }]}>{subtext}</Text>}
      </View>
      <TouchableOpacity
        style={[styles.actionButton, actionDisabled && styles.actionButtonDisabled]}
        onPress={onActionPress} disabled={actionDisabled} activeOpacity={0.7}
      >
        <Ionicons name={actionIcon as any} size={18} color={actionDisabled ? Colors.text.quaternary : Colors.primary} />
        <Text style={[styles.actionText, actionDisabled && styles.actionTextDisabled]}>{actionLabel}</Text>
      </TouchableOpacity>
    </TouchableOpacity>
  );
};

export default FriendCard;

const styles = StyleSheet.create({
  container: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12 },
  avatarContainer: { position: 'relative', marginRight: 12 },
  moodAura: { position: 'absolute', top: -3, left: -3, right: -3, bottom: -3, borderRadius: 27, borderWidth: 2, opacity: 0.6 },
  avatar: { width: 48, height: 48, borderRadius: 24 },
  onlineDot: { position: 'absolute', bottom: 0, right: 0, width: 12, height: 12, borderRadius: 6, borderWidth: 2, borderColor: Colors.background },
  info: { flex: 1 },
  name: { color: Colors.text.primary, fontSize: 16, fontWeight: '500' },
  subtext: { color: Colors.text.tertiary, fontSize: 13, marginTop: 2 },
  actionButton: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: Colors.card, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20 },
  actionButtonDisabled: { opacity: 0.6 },
  actionText: { color: Colors.primary, fontSize: 13, fontWeight: '500' },
  actionTextDisabled: { color: Colors.text.quaternary },
});