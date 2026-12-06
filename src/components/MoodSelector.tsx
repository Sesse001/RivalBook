import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  Pressable,
} from 'react-native';
import { Colors } from '../theme/colors';
import { MoodType, useUserStore } from '../store/userStore';

// ============================================================
// TYPES
// ============================================================

interface MoodSelectorProps {
  visible: boolean;
  onClose: () => void;
}

const MOOD_OPTIONS: { type: MoodType; emoji: string; label: string }[] = [
  { type: 'talkative', emoji: '💬', label: 'Talkative' },
  { type: 'active', emoji: '🔥', label: 'Active' },
  { type: 'listening', emoji: '🎧', label: 'Listening' },
  { type: 'quiet', emoji: '💤', label: 'Quiet' },
];

// ============================================================
// COMPONENT
// ============================================================

const MoodSelector: React.FC<MoodSelectorProps> = ({ visible, onClose }) => {
  const { mood, setMood } = useUserStore();

  const handleSelect = (type: MoodType) => {
    setMood(type === mood ? null : type);
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <Pressable style={styles.overlay} onPress={onClose}>
        <View style={styles.container}>
          <Text style={styles.title}>How are you feeling?</Text>
          <Text style={styles.subtitle}>Appears in chat and profile</Text>
          
          <View style={styles.optionsContainer}>
            {MOOD_OPTIONS.map((option) => (
              <TouchableOpacity
                key={option.type}
                style={[
                  styles.option,
                  mood === option.type && styles.optionSelected,
                ]}
                onPress={() => handleSelect(option.type)}
                activeOpacity={0.7}
              >
                <Text style={styles.optionEmoji}>{option.emoji}</Text>
                <Text
                  style={[
                    styles.optionLabel,
                    mood === option.type && styles.optionLabelSelected,
                  ]}
                >
                  {option.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
          
          <TouchableOpacity style={styles.closeButton} onPress={onClose}>
            <Text style={styles.closeText}>Close</Text>
          </TouchableOpacity>
        </View>
      </Pressable>
    </Modal>
  );
};

export default MoodSelector;

// ============================================================
// STYLES
// ============================================================

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  container: {
    backgroundColor: Colors.background,
    borderRadius: 24,
    padding: 24,
    width: '85%',
    maxWidth: 340,
    borderWidth: 0.5,
    borderColor: Colors.border,
  },
  title: {
    color: Colors.text.primary,
    fontSize: 18,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 4,
  },
  subtitle: {
    color: Colors.text.tertiary,
    fontSize: 13,
    textAlign: 'center',
    marginBottom: 24,
  },
  optionsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 12,
    marginBottom: 24,
  },
  option: {
    alignItems: 'center',
    padding: 12,
    borderRadius: 16,
    backgroundColor: Colors.card,
    borderWidth: 0.5,
    borderColor: Colors.border,
    minWidth: 70,
  },
  optionSelected: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primary + '10',
  },
  optionEmoji: {
    fontSize: 28,
    marginBottom: 4,
  },
  optionLabel: {
    color: Colors.text.secondary,
    fontSize: 12,
    fontWeight: '500',
  },
  optionLabelSelected: {
    color: Colors.primary,
  },
  closeButton: {
    paddingVertical: 12,
    alignItems: 'center',
  },
  closeText: {
    color: Colors.text.secondary,
    fontSize: 15,
    fontWeight: '500',
  },
});