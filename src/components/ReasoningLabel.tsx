import React from 'react';
import {
  View,
  Text,
  StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../theme/colors';

// ============================================================
// TYPES
// ============================================================

interface ReasoningLabelProps {
  reason: string;
}

// ============================================================
// COMPONENT
// ============================================================

const ReasoningLabel: React.FC<ReasoningLabelProps> = ({ reason }) => {
  return (
    <View style={styles.container}>
      <Ionicons name="sparkles-outline" size={11} color={Colors.primary} />
      <Text style={styles.text}>{reason}</Text>
    </View>
  );
};

export default ReasoningLabel;

// ============================================================
// STYLES
// ============================================================

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 8,
    opacity: 0.8,
  },
  text: {
    color: Colors.primary,
    fontSize: 11,
    fontWeight: '500',
  },
});