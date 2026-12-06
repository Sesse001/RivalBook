import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../theme/colors';

// ============================================================
// TYPES
// ============================================================

interface LiveCardProps {
  id: string;
  name: string;
  avatar: string;
  viewerCount: number;
  onPress: () => void;
}

// ============================================================
// COMPONENT
// ============================================================

const LiveCard: React.FC<LiveCardProps> = ({
  name,
  avatar,
  viewerCount,
  onPress,
}) => {
  return (
    <TouchableOpacity style={styles.container} onPress={onPress} activeOpacity={0.8}>
      <Image source={{ uri: avatar }} style={styles.avatar} />
      <View style={styles.liveBadge}>
        <View style={styles.liveDot} />
        <Text style={styles.liveText}>LIVE</Text>
      </View>
      <View style={styles.info}>
        <Text style={styles.name} numberOfLines={1}>{name}</Text>
        <View style={styles.viewerRow}>
          <Ionicons name="eye-outline" size={10} color={Colors.text.secondary} />
          <Text style={styles.viewerCount}>{viewerCount} watching</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
};

export default LiveCard;

// ============================================================
// STYLES
// ============================================================

const styles = StyleSheet.create({
  container: {
    width: 120,
    marginRight: 12,
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: Colors.card,
    borderWidth: 0.5,
    borderColor: Colors.border,
  },
  avatar: {
    width: '100%',
    height: 140,
  },
  liveBadge: {
    position: 'absolute',
    top: 8,
    left: 8,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 45, 85, 0.9)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#FFFFFF',
    marginRight: 4,
  },
  liveText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '700',
  },
  info: {
    padding: 8,
  },
  name: {
    color: Colors.text.primary,
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 2,
  },
  viewerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  viewerCount: {
    color: Colors.text.secondary,
    fontSize: 10,
  },
});