import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../../theme/colors';

interface Community {
  id: string;
  name: string;
  description: string;
  icon: string;
  memberCount: number;
  onlineCount: number;
  coverImage?: string;
  type: 'public' | 'private';
}

interface Props {
  community: Community;
  onPress: () => void;
  energyLabel?: string;
}

export default function CommunityCard({ community, onPress, energyLabel }: Props) {
  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.7}>
      {/* Cover Image */}
      {community.coverImage && (
        <Image source={{ uri: community.coverImage }} style={styles.coverImage} />
      )}
      
      {/* Content */}
      <View style={styles.content}>
        <View style={styles.iconContainer}>
          <Ionicons name={community.icon as any} size={28} color={Colors.primary} />
        </View>
        <View style={styles.info}>
          <View style={styles.nameRow}>
            <Text style={styles.name}>{community.name}</Text>
            {community.type === 'private' && (
              <Ionicons name="lock-closed" size={12} color={Colors.text.tertiary} />
            )}
          </View>
          <Text style={styles.description} numberOfLines={2}>{community.description}</Text>
          <View style={styles.statsRow}>
            <View style={styles.stat}>
              <View style={styles.onlineDot} />
              <Text style={styles.statText}>
                {energyLabel || `${community.onlineCount} online`}
              </Text>
            </View>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.card,
    borderRadius: 16,
    marginBottom: 14,
    overflow: 'hidden',
    borderWidth: 0.5,
    borderColor: Colors.border,
  },
  coverImage: {
    width: '100%',
    height: 100,
    opacity: 0.5,
  },
  content: {
    flexDirection: 'row',
    padding: 16,
    gap: 14,
  },
  iconContainer: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: Colors.primary + '12',
    justifyContent: 'center',
    alignItems: 'center',
  },
  info: {
    flex: 1,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  name: {
    color: Colors.text.primary,
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 5,
  },
  description: {
    color: Colors.text.secondary,
    fontSize: 13,
    lineHeight: 18,
    marginBottom: 10,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 18,
  },
  stat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  statText: {
    color: Colors.primary,
    fontSize: 11,
    fontStyle: 'italic',
  },
  onlineDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.online,
  },
});