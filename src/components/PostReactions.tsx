import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { Colors } from '../theme/colors';
import { ReactionType } from './chat/ReactionPicker';

// ============================================================
// TYPES
// ============================================================

interface PostReactionsProps {
  reactions: Record<ReactionType, number>;
  onPress?: () => void;
}

// ============================================================
// COMPONENT
// ============================================================

const PostReactions: React.FC<PostReactionsProps> = ({ reactions, onPress }) => {
  const totalReactions = Object.values(reactions).reduce((a, b) => a + b, 0);
  
  if (totalReactions === 0) return null;

  const topReactions = Object.entries(reactions)
    .filter(([_, count]) => count > 0)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3);

  return (
    <TouchableOpacity 
      style={styles.container} 
      onPress={onPress}
      activeOpacity={0.7}
      disabled={!onPress}
    >
      <View style={styles.reactionsPill}>
        {topReactions.map(([reaction]) => (
          <Text key={reaction} style={styles.reactionEmoji}>
            {reaction}
          </Text>
        ))}
        {totalReactions > 0 && (
          <Text style={styles.reactionCount}>{totalReactions}</Text>
        )}
      </View>
    </TouchableOpacity>
  );
};

export default PostReactions;

// ============================================================
// STYLES
// ============================================================

const styles = StyleSheet.create({
  container: {
    marginTop: 8,
  },
  reactionsPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.cardElevated,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 16,
    borderWidth: 0.5,
    borderColor: Colors.border,
    alignSelf: 'flex-start',
  },
  reactionEmoji: {
    fontSize: 14,
    marginRight: 2,
  },
  reactionCount: {
    color: Colors.text.secondary,
    fontSize: 11,
    fontWeight: '500',
    marginLeft: 4,
  },
});