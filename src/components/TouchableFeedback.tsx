import React, { useRef } from 'react';
import {
  TouchableOpacity,
  TouchableOpacityProps,
  Animated,
  StyleSheet,
} from 'react-native';
import { Colors } from '../theme/colors';
import { HapticsFeedback } from '../utils/haptics';

// ============================================================
// TYPES
// ============================================================

interface TouchableFeedbackProps extends TouchableOpacityProps {
  haptic?: 'light' | 'medium' | 'none';
  glow?: 'primary' | 'secondary' | 'boost' | 'subtle' | 'none';
  children: React.ReactNode;
}

// ============================================================
// COMPONENT
// ============================================================

const TouchableFeedback: React.FC<TouchableFeedbackProps> = ({
  haptic = 'none',
  glow = 'none',
  style,
  onPressIn,
  onPressOut,
  children,
  ...props
}) => {
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handlePressIn = (e: any) => {
    // 🔥 PHASE 7.5: Perfect 70-80ms tap response
    Animated.timing(scaleAnim, {
      toValue: 0.98,
      duration: 70,
      useNativeDriver: true,
    }).start();
    
    if (haptic === 'light') {
      HapticsFeedback.light();
    } else if (haptic === 'medium') {
      HapticsFeedback.medium();
    }
    
    onPressIn?.(e);
  };

  const handlePressOut = (e: any) => {
    // 🔥 PHASE 7.5: Smooth return animation
    Animated.timing(scaleAnim, {
      toValue: 1,
      duration: 80,
      useNativeDriver: true,
    }).start();
    
    onPressOut?.(e);
  };

  const getGlowStyle = () => {
    switch (glow) {
      case 'primary':
        return Colors.glow.primary;
      case 'secondary':
        return Colors.glow.secondary;
      case 'boost':
        return Colors.glow.boost;
      case 'subtle':
        return Colors.glow.subtle;
      default:
        return {};
    }
  };

  return (
    <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
      <TouchableOpacity
        style={[getGlowStyle(), style]}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        activeOpacity={0.8}
        {...props}
      >
        {children}
      </TouchableOpacity>
    </Animated.View>
  );
};

export default TouchableFeedback;