import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../../theme/colors';

// ============================================================
// TYPES
// ============================================================

interface SeenIndicatorProps {
  seenBy?: { id: string; avatar: string }[];
  seenAt?: string;
}

// ============================================================
// COMPONENT
// ============================================================

const SeenIndicator: React.FC<SeenIndicatorProps> = ({ seenBy, seenAt }) => {
  if (seenBy && seenBy.length > 0) {
    return (
      <View style={styles.container}>
        {seenBy.slice(0, 3).map((user, index) => (
          <Image
            key={user.id}
            source={{ uri: user.avatar }}
            style={[
              styles.avatar,
              index > 0 && { marginLeft: -8 },
            ]}
          />
        ))}
        {seenBy.length > 3 && (
          <View style={styles.moreBadge}>
            <Text style={styles.moreText}>+{seenBy.length - 3}</Text>
          </View>
        )}
        <Text style={styles.text}>Seen</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Ionicons name="checkmark-done" size={14} color={Colors.primary} />
      <Text style={styles.text}>{seenAt || 'Seen'}</Text>
    </View>
  );
};

export default SeenIndicator;

// ============================================================
// STYLES
// ============================================================

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    marginTop: 4,
    paddingHorizontal: 8,
  },
  avatar: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.background,
  },
  moreBadge: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: Colors.card,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: -8,
    borderWidth: 1,
    borderColor: Colors.background,
  },
  moreText: {
    color: Colors.text.tertiary,
    fontSize: 8,
    fontWeight: '700',
  },
  text: {
    color: Colors.text.tertiary,
    fontSize: 11,
    marginLeft: 6,
  },
});