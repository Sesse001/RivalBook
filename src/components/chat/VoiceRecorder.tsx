import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  PanResponder,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../../theme/colors';

// ============================================================
// TYPES
// ============================================================

interface VoiceRecorderProps {
  onSend: (duration: number) => void;
  onCancel: () => void;
}

// ============================================================
// COMPONENT
// ============================================================

const VoiceRecorder: React.FC<VoiceRecorderProps> = ({ onSend, onCancel }) => {
  const [isRecording, setIsRecording] = useState(false);
  const [duration, setDuration] = useState(0);
  const [isCancelled, setIsCancelled] = useState(false);
  
  const waveformAnim = useRef(new Animated.Value(1)).current;
  const slideAnim = useRef(new Animated.Value(0)).current;
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (isRecording) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(waveformAnim, {
            toValue: 1.3,
            duration: 300,
            useNativeDriver: true,
          }),
          Animated.timing(waveformAnim, {
            toValue: 1,
            duration: 300,
            useNativeDriver: true,
          }),
        ])
      ).start();

      intervalRef.current = setInterval(() => {
        setDuration(prev => prev + 1);
      }, 1000);
    } else {
      waveformAnim.setValue(1);
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isRecording]);

  const panResponder = PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onMoveShouldSetPanResponder: () => true,
    onPanResponderMove: (_, gesture) => {
      slideAnim.setValue(gesture.dx);
      setIsCancelled(gesture.dx < -80);
    },
    onPanResponderRelease: (_, gesture) => {
      if (gesture.dx < -80) {
        onCancel();
      } else {
        setIsRecording(false);
        onSend(duration);
      }
      slideAnim.setValue(0);
      setIsCancelled(false);
      setDuration(0);
    },
  });

  const handlePressIn = () => {
    setIsRecording(true);
    setDuration(0);
  };

  const handlePressOut = () => {
    if (!isCancelled) {
      setIsRecording(false);
      onSend(duration);
      setDuration(0);
    }
  };

  const formatDuration = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (isRecording) {
    return (
      <Animated.View
        style={[
          styles.recordingContainer,
          {
            transform: [{ translateX: slideAnim }],
            opacity: slideAnim.interpolate({
              inputRange: [-100, 0],
              outputRange: [0.6, 1],
            }),
          },
        ]}
        {...panResponder.panHandlers}
      >
        <View style={styles.recordingContent}>
          <Animated.View
            style={[
              styles.waveform,
              {
                transform: [{ scaleY: waveformAnim }],
              },
            ]}
          />
          <Text style={styles.durationText}>{formatDuration(duration)}</Text>
        </View>
        <View style={styles.recordingActions}>
          <Ionicons name="mic" size={20} color={Colors.primary} />
          <Text style={styles.swipeHint}>
            {isCancelled ? 'Release to cancel' : 'Swipe left to cancel'}
          </Text>
        </View>
      </Animated.View>
    );
  }

  return (
    <TouchableOpacity
      style={styles.micButton}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      activeOpacity={0.7}
    >
      <Ionicons name="mic-outline" size={26} color={Colors.text.secondary} />
    </TouchableOpacity>
  );
};

export default VoiceRecorder;

// ============================================================
// STYLES
// ============================================================

const styles = StyleSheet.create({
  micButton: {
    padding: 8,
    marginLeft: 4,
  },
  recordingContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.card,
    borderRadius: 30,
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginLeft: 4,
  },
  recordingContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  waveform: {
    width: 3,
    height: 20,
    backgroundColor: Colors.primary,
    borderRadius: 2,
  },
  durationText: {
    color: Colors.text.primary,
    fontSize: 15,
    fontWeight: '500',
  },
  recordingActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  swipeHint: {
    color: Colors.text.tertiary,
    fontSize: 12,
  },
});
