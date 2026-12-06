import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { Colors } from '../theme/colors';

// ============================================================
// TYPES
// ============================================================

interface SuggestionItemProps {
  id: string;
  name: string;
  avatar: string;
  onAdd: (id: string) => void;
  isAdded?: boolean;
}

// ============================================================
// COMPONENT
// ============================================================

export default function SuggestionItem({ id, name, avatar, onAdd, isAdded = false }: SuggestionItemProps) {
  return (
    <View style={styles.container}>
      <Image source={{ uri: avatar }} style={styles.avatar} />
      
      <View style={styles.info}>
        <Text style={styles.name}>{name}</Text>
      </View>
      
      <TouchableOpacity 
        style={[styles.button, isAdded && styles.buttonAdded]} 
        onPress={() => !isAdded && onAdd(id)}
        activeOpacity={0.7}
        disabled={isAdded}
      >
        <Text style={[styles.buttonText, isAdded && styles.buttonTextAdded]}>
          {isAdded ? 'Added' : 'Add Friend'}
        </Text>
      </TouchableOpacity>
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
  button: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: Colors.primary,
  },
  buttonAdded: {
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  buttonTextAdded: {
    color: Colors.text.secondary,
  },
});