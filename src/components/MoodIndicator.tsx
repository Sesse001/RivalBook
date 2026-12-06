import React from 'react';
import {
  View,
  Text,
  StyleSheet,
} from 'react-native';
import { Colors } from '../theme/colors';
import { MoodType } from '../store/userStore';

// ============================================================
// TYPES
// ============================================================

interface MoodIndicatorProps {
  mood: MoodType;
  size?: 'small' | 'medium';
}

const MOOD_CONFIG: Record<NonNullable<MoodType>, { emoji: string }> = {
  talkative: { emoji: '💬' },
  active: { emoji: '🔥' },
  listening: { emoji: '🎧' },
  quiet: { emoji: '💤' },
};

// ============================================================
// COMPONENT
// ============================================================

const MoodIndicator: React.FC<MoodIndicatorProps> = ({ mood, size = 'small' }) => {
  if (!mood) return null;

  const config = MOOD_CONFIG[mood];
  if (!config) return null;

  return (
    <View style={[styles.container, size === 'medium' && styles.containerMedium]}>
      <Text style={[styles.emoji, size === 'medium' && styles.emojiMedium]}>
        {config.emoji}
      </Text>
    </View>
  );
};

export default MoodIndicator;

// ============================================================
// STYLES
// ============================================================

const styles = StyleSheet.create({
  container: {
    marginLeft: 6,
  },
  containerMedium: {
    marginLeft: 0,
    marginTop: 4,
  },
  emoji: {
    fontSize: 12,
  },
  emojiMedium: {
    fontSize: 16,
  },
});