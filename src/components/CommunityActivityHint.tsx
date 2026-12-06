import React from 'react';
import {
  View,
  Text,
  StyleSheet,
} from 'react-native';
import { Colors } from '../theme/colors';

// ============================================================
// TYPES
// ============================================================

interface CommunityActivityHintProps {
  message: string;
  variant?: 'header' | 'card';
}

// ============================================================
// COMPONENT
// ============================================================

const CommunityActivityHint: React.FC<CommunityActivityHintProps> = ({ 
  message, 
  variant = 'header' 
}) => {
  return (
    <View style={styles.container}>
      {variant === 'header' && <View style={styles.pulseDot} />}
      <Text style={[styles.text, variant === 'card' && styles.cardText]}>
        {message}
      </Text>
    </View>
  );
};

export default CommunityActivityHint;

// ============================================================
// STYLES
// ============================================================

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
  },
  pulseDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.online,
    marginRight: 6,
    opacity: 0.7,
  },
  text: {
    color: Colors.text.tertiary,
    fontSize: 11,
  },
  cardText: {
    fontSize: 10,
  },
});