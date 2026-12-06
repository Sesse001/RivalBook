import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../../theme/colors';

interface User {
  id: string; name: string; avatar: string; bio: string;
  online: boolean; interests: string[];
}

interface Props {
  user: User;
  onPress: () => void;
}

export default function UserCard({ user, onPress }: Props) {
  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.7}>
      <View style={styles.avatarContainer}>
        <Image source={{ uri: user.avatar }} style={styles.avatar} />
        {user.online && <View style={styles.onlineDot} />}
      </View>
      <View style={styles.info}>
        <Text style={styles.name}>{user.name}</Text>
        <Text style={styles.bio} numberOfLines={2}>{user.bio}</Text>
        <View style={styles.interestsRow}>
          {user.interests.slice(0, 3).map((interest, i) => (
            <View key={i} style={styles.interestTag}>
              <Text style={styles.interestText}>{interest}</Text>
            </View>
          ))}
        </View>
      </View>
      <Ionicons name="chatbubble-outline" size={20} color={Colors.primary} />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.card,
    borderRadius: 16,
    padding: 16,
    marginBottom: 10,
    borderWidth: 0.5,
    borderColor: Colors.border,
  },
  avatarContainer: {
    position: 'relative',
    marginRight: 14,
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
  },
  onlineDot: {
    position: 'absolute', bottom: 0, right: 0,
    width: 12, height: 12, borderRadius: 6,
    backgroundColor: Colors.online,
    borderWidth: 2, borderColor: Colors.card,
  },
  info: {
    flex: 1,
  },
  name: {
    color: Colors.text.primary,
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 3,
  },
  bio: {
    color: Colors.text.secondary,
    fontSize: 12,
    lineHeight: 16,
    marginBottom: 8,
  },
  interestsRow: {
    flexDirection: 'row',
    gap: 6,
  },
  interestTag: {
    backgroundColor: Colors.primary + '10',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  interestText: {
    color: Colors.primary,
    fontSize: 10,
    fontWeight: '500',
  },
});