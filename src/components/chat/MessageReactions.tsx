import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { Colors } from '../../theme/colors';
import { ReactionType } from './ReactionPicker';

// ============================================================
// TYPES
// ============================================================

interface MessageReactionsProps {
  reactions: Record<ReactionType, number>;
  userReaction?: ReactionType;
  onAddReaction: () => void;
  onRemoveReaction: (reaction: ReactionType) => void;
  isSent: boolean;
}

// ============================================================
// COMPONENT
// ============================================================

const MessageReactions: React.FC<MessageReactionsProps> = ({
  reactions,
  userReaction,
  onAddReaction,
  onRemoveReaction,
  isSent,
}) => {
  const totalReactions = Object.values(reactions).reduce((a, b) => a + b, 0);
  
  if (totalReactions === 0) return null;

  const sortedReactions = Object.entries(reactions)
    .filter(([_, count]) => count > 0)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3);

  const remainingCount = Object.entries(reactions).length - 3;

  return (
    <View style={[styles.container, isSent ? styles.sentContainer : styles.receivedContainer]}>
      <TouchableOpacity
        style={styles.reactionsPill}
        onPress={onAddReaction}
        activeOpacity={0.7}
      >
        {sortedReactions.map(([reaction, count]) => (
          <Text key={reaction} style={styles.reactionEmoji}>
            {reaction}
          </Text>
        ))}
        {Object.keys(reactions).length > 1 && (
          <Text style={styles.reactionCount}>{totalReactions}</Text>
        )}
        {remainingCount > 0 && (
          <Text style={styles.reactionMore}>+{remainingCount}</Text>
        )}
      </TouchableOpacity>
    </View>
  );
};

export default MessageReactions;

// ============================================================
// STYLES
// ============================================================

const styles = StyleSheet.create({
  container: {
    marginTop: 4,
  },
  sentContainer: {
    alignItems: 'flex-end',
  },
  receivedContainer: {
    alignItems: 'flex-start',
  },
  reactionsPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.cardElevated,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    borderWidth: 0.5,
    borderColor: Colors.border,
  },
  reactionEmoji: {
    fontSize: 16,
    marginRight: 2,
  },
  reactionCount: {
    color: Colors.text.secondary,
    fontSize: 12,
    fontWeight: '500',
    marginLeft: 4,
  },
  reactionMore: {
    color: Colors.text.tertiary,
    fontSize: 11,
    marginLeft: 4,
  },
});