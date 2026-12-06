import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../theme/colors';
import { useUserStore } from '../store/userStore';
import { useNavigation } from '@react-navigation/native';

// ============================================================
// COMPONENT
// ============================================================

const FirstChecklist: React.FC = () => {
  const navigation = useNavigation<any>();
  const { checklist, hasSeenChecklist, dismissChecklist, completeChecklistItem } = useUserStore();
  const fadeAnim = useRef(new Animated.Value(1)).current;
  const slideAnim = useRef(new Animated.Value(0)).current;

  const allCompleted = checklist.every(item => item.completed);
  const completedCount = checklist.filter(item => item.completed).length;

  useEffect(() => {
    if (allCompleted) {
      // Fade out and slide up
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 0,
          duration: 400,
          useNativeDriver: true,
        }),
        Animated.timing(slideAnim, {
          toValue: -20,
          duration: 400,
          useNativeDriver: true,
        }),
      ]).start(() => {
        dismissChecklist();
      });
    }
  }, [allCompleted]);

  const handleAction = (id: string) => {
    switch (id) {
      case 'add_friend':
        navigation.navigate('Discover');
        break;
      case 'send_message':
        navigation.navigate('Chat');
        break;
      case 'view_story':
        // Navigate to chat where stories are visible
        navigation.navigate('Chat');
        break;
    }
  };

  // Mark as viewed when user interacts
  const markItemViewed = (id: string) => {
    if (!checklist.find(item => item.id === id)?.completed) {
      // Only mark as completed when action is actually taken
      // For now, we'll complete on tap
      completeChecklistItem(id);
    }
    handleAction(id);
  };

  if (hasSeenChecklist || allCompleted) return null;

  return (
    <Animated.View
      style={[
        styles.container,
        {
          opacity: fadeAnim,
          transform: [{ translateY: slideAnim }],
        },
      ]}
    >
      <View style={styles.header}>
        <Text style={styles.title}>👋 Get started</Text>
        <Text style={styles.progress}>
          {completedCount}/{checklist.length}
        </Text>
      </View>
      
      <View style={styles.itemsContainer}>
        {checklist.map((item) => (
          <TouchableOpacity
            key={item.id}
            style={styles.item}
            onPress={() => markItemViewed(item.id)}
            activeOpacity={0.7}
          >
            <View style={[styles.checkbox, item.completed && styles.checkboxCompleted]}>
              {item.completed && (
                <Ionicons name="checkmark" size={14} color="#FFFFFF" />
              )}
            </View>
            <Text style={[styles.itemLabel, item.completed && styles.itemLabelCompleted]}>
              {item.label}
            </Text>
            <Ionicons
              name="chevron-forward"
              size={16}
              color={item.completed ? Colors.text.tertiary : Colors.primary}
            />
          </TouchableOpacity>
        ))}
      </View>
    </Animated.View>
  );
};

export default FirstChecklist;

// ============================================================
// STYLES
// ============================================================

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.cardElevated,
    marginHorizontal: 16,
    marginVertical: 12,
    padding: 16,
    borderRadius: 20,
    borderWidth: 0.5,
    borderColor: Colors.border,
    ...Colors.glow.subtle,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    color: Colors.text.primary,
    fontSize: 16,
    fontWeight: '600',
  },
  progress: {
    color: Colors.text.tertiary,
    fontSize: 13,
  },
  itemsContainer: {
    gap: 12,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1.5,
    borderColor: Colors.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxCompleted: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  itemLabel: {
    flex: 1,
    color: Colors.text.primary,
    fontSize: 15,
    fontWeight: '500',
  },
  itemLabelCompleted: {
    color: Colors.text.tertiary,
    textDecorationLine: 'line-through',
  },
});