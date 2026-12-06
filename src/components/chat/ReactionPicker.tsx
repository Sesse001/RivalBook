import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
} from 'react-native';
import { Colors } from '../../theme/colors';

// ============================================================
// TYPES
// ============================================================

export type ReactionType = '❤️' | '😂' | '🔥' | '👍' | '😮';

interface ReactionPickerProps {
  onSelect: (reaction: ReactionType) => void;
  onClose: () => void;
}

const REACTIONS: ReactionType[] = ['❤️', '😂', '🔥', '👍', '😮'];

// ============================================================
// COMPONENT
// ============================================================

const ReactionPicker: React.FC<ReactionPickerProps> = ({ onSelect, onClose }) => {
  const scaleAnim = React.useRef(new Animated.Value(0)).current;

  React.useEffect(() => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      friction: 6,
      tension: 80,
      useNativeDriver: true,
    }).start();
  }, []);

  const handleSelect = (reaction: ReactionType) => {
    Animated.spring(scaleAnim, {
      toValue: 0,
      friction: 8,
      tension: 100,
      useNativeDriver: true,
    }).start(() => {
      onSelect(reaction);
      onClose();
    });
  };

  return (
    <Animated.View 
      style={[
        styles.container,
        {
          transform: [{ scale: scaleAnim }],
        },
      ]}
    >
      {REACTIONS.map((reaction) => (
        <TouchableOpacity
          key={reaction}
          style={styles.reactionButton}
          onPress={() => handleSelect(reaction)}
          activeOpacity={0.7}
        >
          <Text style={styles.reactionEmoji}>{reaction}</Text>
        </TouchableOpacity>
      ))}
    </Animated.View>
  );
};

export default ReactionPicker;

// ============================================================
// STYLES
// ============================================================

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: Colors.cardElevated,
    borderRadius: 40,
    padding: 8,
    ...Colors.glow.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 12,
  },
  reactionButton: {
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  reactionEmoji: {
    fontSize: 28,
  },
});