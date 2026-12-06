import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../../theme/colors';

// ============================================================
// TYPES
// ============================================================

interface CommunityHeaderProps {
  name: string;
  description: string;
  icon: string;
  coverImage?: string;
  memberCount: number;
  onlineCount: number;
  isJoined: boolean;
  isPending?: boolean;
  type: 'public' | 'private';
  hasActivity?: boolean;
  onJoin?: () => void;
  onBack?: () => void;
  onShare?: () => void;
}

// ============================================================
// COMPONENT
// ============================================================

const CommunityHeader: React.FC<CommunityHeaderProps> = ({
  name,
  description,
  icon,
  coverImage,
  memberCount,
  onlineCount,
  isJoined,
  isPending = false,
  type,
  hasActivity = false,
  onJoin,
  onBack,
  onShare,
}) => {
  const formatCount = (count: number): string => {
    if (count >= 1000000) return `${(count / 1000000).toFixed(1)}M`;
    if (count >= 1000) return `${(count / 1000).toFixed(1)}K`;
    return count.toString();
  };

  return (
    <View style={styles.container}>
      {coverImage ? (
        <Image source={{ uri: coverImage }} style={styles.coverImage} />
      ) : (
        <View style={styles.coverPlaceholder} />
      )}

      <TouchableOpacity style={styles.backButton} onPress={onBack}>
        <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
      </TouchableOpacity>

      <TouchableOpacity style={styles.shareButton} onPress={onShare}>
        <Ionicons name="share-social-outline" size={22} color="#FFFFFF" />
      </TouchableOpacity>

      <View style={styles.infoContainer}>
        <View style={styles.iconContainer}>
          <Text style={styles.iconText}>{icon}</Text>
        </View>
        <View style={styles.textContainer}>
          <View style={styles.nameRow}>
            <Text style={styles.name}>{name}</Text>
            {type === 'private' && (
              <Ionicons name="lock-closed" size={16} color={Colors.text.tertiary} />
            )}
          </View>
          <Text style={styles.description}>{description}</Text>
          <View style={styles.statsRow}>
            <Text style={styles.statText}>
              {formatCount(memberCount)} members
            </Text>
            <View style={styles.dot} />
            <Text style={styles.statText}>
              {formatCount(onlineCount)} online
            </Text>
          </View>

          {/* 🔥 PHASE 6: Activity cue - only if actual activity */}
          {hasActivity && (
            <View style={styles.activityCue}>
              <View style={styles.activityDot} />
              <Text style={styles.activityText}>Discussion is active</Text>
            </View>
          )}
        </View>
      </View>

      {!isJoined && (
        <TouchableOpacity
          style={[styles.joinButton, isPending && styles.pendingButton]}
          onPress={onJoin}
          disabled={isPending}
        >
          <Text style={[styles.joinButtonText, isPending && styles.pendingButtonText]}>
            {isPending ? 'Requested' : type === 'public' ? 'Join Community' : 'Request to Join'}
          </Text>
        </TouchableOpacity>
      )}
    </View>
  );
};

export default CommunityHeader;

// ============================================================
// STYLES
// ============================================================

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.background,
    paddingBottom: 16,
    borderBottomWidth: 0.5,
    borderBottomColor: Colors.border,
  },
  coverImage: {
    width: '100%',
    height: 120,
  },
  coverPlaceholder: {
    width: '100%',
    height: 120,
    backgroundColor: Colors.card,
  },
  backButton: {
    position: 'absolute',
    top: 50,
    left: 16,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  shareButton: {
    position: 'absolute',
    top: 50,
    right: 16,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  infoContainer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    marginTop: -30,
  },
  iconContainer: {
    width: 80,
    height: 80,
    borderRadius: 25,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 4,
    borderColor: Colors.background,
    marginRight: 14,
  },
  iconText: {
    fontSize: 40,
  },
  textContainer: {
    flex: 1,
    paddingTop: 30,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  name: {
    color: Colors.text.primary,
    fontSize: 20,
    fontWeight: '700',
  },
  description: {
    color: Colors.text.secondary,
    fontSize: 13,
    marginTop: 4,
    lineHeight: 18,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  statText: {
    color: Colors.text.tertiary,
    fontSize: 12,
  },
  dot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.text.tertiary,
    marginHorizontal: 8,
  },
  // 🔥 PHASE 6: Activity cue styles
  activityCue: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    gap: 6,
  },
  activityDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.online,
  },
  activityText: {
    color: Colors.text.secondary,
    fontSize: 12,
  },
  joinButton: {
    backgroundColor: Colors.primary,
    marginHorizontal: 16,
    marginTop: 16,
    paddingVertical: 12,
    borderRadius: 30,
    alignItems: 'center',
  },
  pendingButton: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  joinButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  pendingButtonText: {
    color: Colors.text.tertiary,
  },
});