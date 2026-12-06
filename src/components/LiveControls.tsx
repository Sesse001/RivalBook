import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Animated,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../theme/colors';

// ============================================================
// TYPES
// ============================================================

interface LiveControlsProps {
  onEnd: () => void;
  isHost?: boolean;
}

// ============================================================
// COMPONENT
// ============================================================

const LiveControls: React.FC<LiveControlsProps> = ({ onEnd, isHost = false }) => {
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);
  const [isIdle, setIsIdle] = useState(false);
  
  const fadeAnim = useRef(new Animated.Value(1)).current;
  const idleTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    // Start idle detection
    startIdleTimer();
    
    return () => {
      if (idleTimeoutRef.current) {
        clearTimeout(idleTimeoutRef.current);
      }
    };
  }, []);

  const startIdleTimer = () => {
    if (idleTimeoutRef.current) {
      clearTimeout(idleTimeoutRef.current);
    }
    
    setIsIdle(false);
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 150,
      useNativeDriver: true,
    }).start();
    
    idleTimeoutRef.current = setTimeout(() => {
      setIsIdle(true);
      Animated.timing(fadeAnim, {
        toValue: 0.4,
        duration: 800,
        useNativeDriver: true,
      }).start();
    }, 3000);
  };

  const handleTouch = () => {
    startIdleTimer();
  };

  const handleEnd = () => {
    Alert.alert(
      'End Session',
      isHost ? 'End this live session?' : 'Leave this session?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: isHost ? 'End' : 'Leave', style: 'destructive', onPress: onEnd },
      ]
    );
  };

  return (
    <Animated.View 
      style={[styles.container, { opacity: fadeAnim }]}
      onTouchStart={handleTouch}
    >
      <TouchableOpacity
        style={[styles.controlButton, isMuted && styles.controlButtonActive]}
        onPress={() => setIsMuted(!isMuted)}
      >
        <Ionicons
          name={isMuted ? 'mic-off' : 'mic'}
          size={22}
          color="#FFFFFF"
        />
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.controlButton, isVideoOff && styles.controlButtonActive]}
        onPress={() => setIsVideoOff(!isVideoOff)}
      >
        <Ionicons
          name={isVideoOff ? 'videocam-off' : 'videocam'}
          size={22}
          color="#FFFFFF"
        />
      </TouchableOpacity>

      <TouchableOpacity style={styles.endButton} onPress={handleEnd}>
        <Ionicons name="close" size={28} color="#FFFFFF" />
      </TouchableOpacity>
    </Animated.View>
  );
};

export default LiveControls;

// ============================================================
// STYLES
// ============================================================

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 40,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 20,
  },
  controlButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  controlButtonActive: {
    backgroundColor: Colors.primary,
  },
  endButton: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: Colors.error,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
