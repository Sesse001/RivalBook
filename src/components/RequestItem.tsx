import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { Colors } from '../theme/colors';

// ============================================================
// TYPES
// ============================================================

interface RequestItemProps {
  id: string;
  name: string;
  avatar: string;
  onAccept: (id: string) => void;
  onDecline: (id: string) => void;
}

// ============================================================
// COMPONENT
// ============================================================

export default function RequestItem({ id, name, avatar, onAccept, onDecline }: RequestItemProps) {
  return (
    <View style={styles.container}>
      <Image source={{ uri: avatar }} style={styles.avatar} />
      
      <View style={styles.info}>
        <Text style={styles.name}>{name}</Text>
      </View>
      
      <View style={styles.actions}>
        <TouchableOpacity 
          style={[styles.button, styles.acceptButton]} 
          onPress={() => onAccept(id)}
          activeOpacity={0.7}
        >
          <Text style={styles.acceptText}>Accept</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.button, styles.declineButton]} 
          onPress={() => onDecline(id)}
          activeOpacity={0.7}
        >
          <Text style={styles.declineText}>Decline</Text>
        </TouchableOpacity>
      </View>
    </View>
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
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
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
  actions: {
    flexDirection: 'row',
    gap: 8,
  },
  button: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  acceptButton: {
    backgroundColor: Colors.primary,
  },
  declineButton: {
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  acceptText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  declineText: {
    color: Colors.text.secondary,
    fontSize: 14,
    fontWeight: '500',
  },
});