import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { Colors } from '../theme/colors';

// ============================================================
// TYPES
// ============================================================

interface FriendItemProps {
  id: string;
  name: string;
  avatar: string;
  online: boolean;
  onPress: (id: string, name: string, avatar: string, online: boolean) => void;
}

// ============================================================
// COMPONENT
// ============================================================

export default function FriendItem({ id, name, avatar, online, onPress }: FriendItemProps) {
  return (
    <TouchableOpacity 
      style={styles.container} 
      onPress={() => onPress(id, name, avatar, online)}
      activeOpacity={0.7}
    >
      <View style={styles.avatarContainer}>
        <Image source={{ uri: avatar }} style={styles.avatar} />
        {online && <View style={styles.onlineDot} />}
      </View>
      
      <View style={styles.info}>
        <Text style={styles.name}>{name}</Text>
      </View>
    </TouchableOpacity>
  );
}

// ============================================================
// STYLES
// ============================================================

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 0.5,
    borderBottomColor: Colors.border,
  },
  avatarContainer: {
    position: 'relative',
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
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
  info: {
    flex: 1,
    marginLeft: 12,
  },
  name: {
    color: Colors.text.primary,
    fontSize: 16,
    fontWeight: '500',
  },
});