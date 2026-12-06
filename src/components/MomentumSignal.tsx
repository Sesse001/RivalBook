import React, { useEffect, useRef } from 'react';
import { Text, StyleSheet, Animated } from 'react-native';
import { Colors } from '../theme/colors';

interface MomentumSignalProps {
  message: string;
}

const MomentumSignal: React.FC<MomentumSignalProps> = ({ message }) => {
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // 🔥 PHASE 7.5: Perfect 400ms fade for subtle discovery
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 400,
      useNativeDriver: true,
    }).start();
  }, []);

  return (
    <Animated.View style={[styles.container, { opacity: fadeAnim }]}>
      <Text style={styles.text}>{message}</Text>
    </Animated.View>
  );
};

export default MomentumSignal;

const styles = StyleSheet.create({
  container: {
    marginTop: 2,
    marginBottom: 4,
  },
  text: {
    color: Colors.text.secondary,
    fontSize: 11,
    fontStyle: 'italic',
    opacity: 0.8,
  },
});