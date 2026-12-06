import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Image,
  TouchableOpacity,
} from 'react-native';
import { Colors } from '../theme/colors';

// ============================================================
// TYPES
// ============================================================

interface ActiveUser {
  id: string;
  name: string;
  avatar: string;
}

interface ActiveNowRowProps {
  users: ActiveUser[];
  onPress: (user: ActiveUser) => void;
}

// ============================================================
// COMPONENT
// ============================================================

const ActiveNowRow: React.FC<ActiveNowRowProps> = ({ users, onPress }) => {
  if (users.length === 0) return null;

  return (
    <View style={styles.container}>
      <FlatList
        data={users}
        horizontal
        showsHorizontalScrollIndicator={false}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.userItem}
            onPress={() => onPress(item)}
            activeOpacity={0.7}
          >
            <View style={styles.avatarContainer}>
              <Image source={{ uri: item.avatar }} style={styles.avatar} />
              <View style={styles.onlineDot} />
            </View>
            <Text style={styles.userName} numberOfLines={1}>
              {item.name}
            </Text>
          </TouchableOpacity>
        )}
      />
    </View>
  );
};

export default ActiveNowRow;

// ============================================================
// STYLES
// ============================================================

const styles = StyleSheet.create({
  container: {
    paddingVertical: 8,
    borderBottomWidth: 0.5,
    borderBottomColor: Colors.border,
  },
  listContent: {
    paddingHorizontal: 12,
  },
  userItem: {
    alignItems: 'center',
    marginHorizontal: 8,
    width: 60,
  },
  avatarContainer: {
    position: 'relative',
    marginBottom: 4,
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
  },
  onlineDot: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: Colors.online,
    borderWidth: 2,
    borderColor: Colors.background,
  },
  userName: {
    color: Colors.text.secondary,
    fontSize: 11,
    textAlign: 'center',
  },
});