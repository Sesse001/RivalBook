import React from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../../theme/colors';

interface ProfileHeaderProps {
  avatar: string;
  username: string;
  bio: string;
  rightNow?: string;
  stats: { posts: number; friends: number; boosts: number };
  onEditProfile?: () => void;
  onShareProfile?: () => void;
}

const ProfileHeader: React.FC<ProfileHeaderProps> = ({
  avatar, username, bio, rightNow, stats, onEditProfile, onShareProfile,
}) => {
  const formatStat = (value: number): string => {
    if (value >= 1000000) return `${(value / 1000000).toFixed(1)}M`;
    if (value >= 1000) return `${(value / 1000).toFixed(1)}K`;
    return value.toString();
  };

  return (
    <View style={styles.container}>
      <View style={styles.topRow}>
        <View style={styles.avatarContainer}>
          <Image source={{ uri: avatar }} style={styles.avatar} />
        </View>
        <View style={styles.statsContainer}>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{formatStat(stats.posts)}</Text>
            <Text style={styles.statLabel}>Moments</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{formatStat(stats.friends)}</Text>
            <Text style={styles.statLabel}>Connections</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{formatStat(stats.boosts)}</Text>
            <Text style={styles.statLabel}>Sparks</Text>
          </View>
        </View>
      </View>

      <View style={styles.infoContainer}>
        <View style={styles.nameRow}>
          <Text style={styles.username}>{username}</Text>
          {/* Share button is now here, next to the username */}
          {onShareProfile && (
            <TouchableOpacity onPress={onShareProfile} style={styles.shareIcon}>
              <Ionicons name="share-social-outline" size={20} color={Colors.primary} />
            </TouchableOpacity>
          )}
        </View>
        <Text style={styles.bio}>{bio}</Text>
        {rightNow ? (
          <Text style={styles.rightNow}>Right now: {rightNow}</Text>
        ) : null}
      </View>

      {/* ONLY show the edit button if we passed onEditProfile */}
      {onEditProfile && (
        <View style={styles.actionButtons}>
          <TouchableOpacity style={styles.editButton} onPress={onEditProfile} activeOpacity={0.8}>
            <Text style={styles.editButtonText}>Edit Profile</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
};

export default ProfileHeader;

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 16,
    borderBottomWidth: 0.5,
    borderBottomColor: Colors.border,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  avatarContainer: { marginRight: 24 },
  avatar: { width: 90, height: 90, borderRadius: 45, borderWidth: 3, borderColor: Colors.primary, ...Colors.glow.primary },
  statsContainer: { flex: 1, flexDirection: 'row', justifyContent: 'space-around' },
  statItem: { alignItems: 'center' },
  statValue: { color: Colors.text.primary, fontSize: 20, fontWeight: '700' },
  statLabel: { color: Colors.text.tertiary, fontSize: 13, marginTop: 4 },
  infoContainer: { marginBottom: 16 },
  nameRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 },
  username: { color: Colors.text.primary, fontSize: 16, fontWeight: '700' },
  shareIcon: { padding: 4 },
  bio: { color: Colors.text.secondary, fontSize: 14, lineHeight: 20 },
  rightNow: { color: Colors.primary, fontSize: 13, fontStyle: 'italic', marginTop: 8 },
  actionButtons: { flexDirection: 'row', gap: 12, paddingBottom: 8 },
  editButton: { flex: 1, backgroundColor: Colors.card, borderRadius: 12, paddingVertical: 10, alignItems: 'center', borderWidth: 1, borderColor: Colors.border },
  editButtonText: { color: Colors.text.primary, fontSize: 14, fontWeight: '600' },
});