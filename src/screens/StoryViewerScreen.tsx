import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  Dimensions,
  Animated,
  StatusBar,
  Pressable,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { Colors } from '../theme/colors';

const { width, height } = Dimensions.get('window');

// ============================================================
// TYPES
// ============================================================

interface Story {
  id: string;
  name: string;
  avatar: string;
  imageUrl: string;
  duration?: number;
}

interface RouteParams {
  stories: Story[];
  initialIndex: number;
}

// ============================================================
// MOCK STORIES
// ============================================================

const MOCK_STORIES: Story[] = [
  {
    id: '1',
    name: 'Alex',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=400&fit=crop&crop=face',
    imageUrl: 'https://picsum.photos/800/1400?random=10',
    duration: 5,
  },
  {
    id: '2',
    name: 'Alex',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=400&fit=crop&crop=face',
    imageUrl: 'https://picsum.photos/800/1400?random=11',
    duration: 5,
  },
  {
    id: '3',
    name: 'Jordan',
    avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=400&h=400&fit=crop&crop=face',
    imageUrl: 'https://picsum.photos/800/1400?random=12',
    duration: 5,
  },
  {
    id: '4',
    name: 'Sam',
    avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=400&h=400&fit=crop&crop=face',
    imageUrl: 'https://picsum.photos/800/1400?random=13',
    duration: 5,
  },
];

// ============================================================
// PROGRESS BAR COMPONENT
// ============================================================

interface ProgressBarProps {
  progress: Animated.Value;
  isActive: boolean;
  isCompleted: boolean;
}

const ProgressBar: React.FC<ProgressBarProps> = ({ progress, isActive, isCompleted }) => {
  const widthAnim = progress.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  return (
    <View style={styles.progressBarContainer}>
      {isCompleted ? (
        <View style={[styles.progressBar, styles.progressBarCompleted]} />
      ) : (
        <Animated.View
          style={[
            styles.progressBar,
            styles.progressBarActive,
            { width: isActive ? widthAnim : '0%' },
          ]}
        />
      )}
    </View>
  );
};

// ============================================================
// MAIN COMPONENT
// ============================================================

const StoryViewerScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const route = useRoute();
  const params = route.params as RouteParams;

  const [stories] = useState<Story[]>(params?.stories || MOCK_STORIES);
  const [currentStoryIndex, setCurrentStoryIndex] = useState(params?.initialIndex || 0);
  const [isPaused, setIsPaused] = useState(false);
  const [isExiting, setIsExiting] = useState(false);
  const [showReplyPrompt, setShowReplyPrompt] = useState(false);

  const progressAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.95)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const tapScaleAnim = useRef(new Animated.Value(1)).current;

  const currentStory = stories[currentStoryIndex];
  const startTimeRef = useRef<number>(Date.now());
  const remainingTimeRef = useRef<number>(currentStory?.duration || 5);

  useEffect(() => {
    Animated.parallel([
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 8,
        tension: 40,
        useNativeDriver: true,
      }),
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 250,
        useNativeDriver: true,
      }),
    ]).start();

    startProgress();
  }, []);

  const startProgress = useCallback(() => {
    const duration = currentStory?.duration || 5;
    progressAnim.setValue(0);
    startTimeRef.current = Date.now();
    remainingTimeRef.current = duration;

    Animated.timing(progressAnim, {
      toValue: 1,
      duration: duration * 1000,
      useNativeDriver: false,
    }).start(({ finished }) => {
      if (finished) {
        goToNextStory();
      }
    });
  }, [currentStoryIndex]);

  const pauseProgress = () => {
    progressAnim.stopAnimation();
    const elapsed = (Date.now() - startTimeRef.current) / 1000;
    remainingTimeRef.current = Math.max(0, (currentStory?.duration || 5) - elapsed);
  };

  const resumeProgress = () => {
    progressAnim.setValue(0);
    Animated.timing(progressAnim, {
      toValue: 1,
      duration: remainingTimeRef.current * 1000,
      useNativeDriver: false,
    }).start(({ finished }) => {
      if (finished) {
        goToNextStory();
      }
    });
  };

  const goToNextStory = () => {
    if (isExiting) return;

    if (currentStoryIndex < stories.length - 1) {
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 150,
        useNativeDriver: true,
      }).start(() => {
        setCurrentStoryIndex(prev => prev + 1);
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 150,
          useNativeDriver: true,
        }).start(() => {
          startProgress();
        });
      });
    } else {
      setShowReplyPrompt(true);
    }
  };

  const goToPreviousStory = () => {
    if (currentStoryIndex > 0) {
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 100,
        useNativeDriver: true,
      }).start(() => {
        setCurrentStoryIndex(prev => prev - 1);
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 100,
          useNativeDriver: true,
        }).start(() => {
          startProgress();
        });
      });
    }
  };

  const triggerTapFeedback = () => {
    Animated.sequence([
      Animated.timing(tapScaleAnim, {
        toValue: 0.97,
        duration: 50,
        useNativeDriver: true,
      }),
      Animated.timing(tapScaleAnim, {
        toValue: 1,
        duration: 70,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const handleTap = (locationX: number) => {
    triggerTapFeedback();

    if (locationX > width * 0.3) {
      goToNextStory();
    } else {
      goToPreviousStory();
    }
  };

  const handleLongPress = () => {
    setIsPaused(true);
    pauseProgress();
  };

  const handlePressOut = () => {
    setIsPaused(false);
    resumeProgress();
  };

  const handleExit = () => {
    setIsExiting(true);
    setShowReplyPrompt(false);
    Animated.parallel([
      Animated.timing(scaleAnim, {
        toValue: 0.9,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start(() => {
      navigation.goBack();
    });
  };

  const handleReplyToUser = () => {
    setShowReplyPrompt(false);
    setIsExiting(true);
    Animated.parallel([
      Animated.timing(scaleAnim, { toValue: 0.9, duration: 150, useNativeDriver: true }),
      Animated.timing(fadeAnim, { toValue: 0, duration: 150, useNativeDriver: true }),
    ]).start(() => {
      navigation.goBack();
      if (currentStory) {
        setTimeout(() => {
          // 🔧 FIXED: Cast navigation to any for type safety
          (navigation as any).navigate('Conversation', {
            chatId: currentStory.id,
            name: currentStory.name,
            avatar: currentStory.avatar,
            online: true,
          });
        }, 100);
      }
    });
  };

  return (
    <Animated.View
      style={[
        styles.container,
        {
          transform: [{ scale: scaleAnim }],
          opacity: fadeAnim,
        },
      ]}
    >
      <StatusBar barStyle="light-content" backgroundColor="#000000" />

      {/* Progress Bars */}
      <View style={styles.progressBarsContainer}>
        {stories.map((story, index) => (
          <ProgressBar
            key={story.id}
            progress={index === currentStoryIndex ? progressAnim : new Animated.Value(0)}
            isActive={index === currentStoryIndex}
            isCompleted={index < currentStoryIndex}
          />
        ))}
      </View>

      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Image source={{ uri: currentStory?.avatar }} style={styles.headerAvatar} />
          <Text style={styles.headerName}>{currentStory?.name}</Text>
          <Text style={styles.headerTime}>2m ago</Text>
        </View>
        <TouchableOpacity onPress={handleExit} style={styles.exitButton}>
          <Ionicons name="close" size={28} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      {/* Story Content */}
      <Pressable
        style={styles.storyContent}
        onPress={(e) => handleTap(e.nativeEvent.locationX)}
        onLongPress={handleLongPress}
        onPressOut={handlePressOut}
        delayLongPress={200}
      >
        <Animated.View style={{ transform: [{ scale: tapScaleAnim }] }}>
          <Image
            source={{ uri: currentStory?.imageUrl }}
            style={styles.storyImage}
            resizeMode="cover"
          />
        </Animated.View>

        {isPaused && (
          <View style={styles.pauseOverlay}>
            <Ionicons name="pause-circle" size={60} color="rgba(255,255,255,0.8)" />
          </View>
        )}
      </Pressable>

      {/* Tap zone hints */}
      <View style={styles.tapHints}>
        <View style={styles.tapZoneLeft} />
        <View style={styles.tapZoneRight} />
      </View>

      {/* Post-story reply prompt */}
      {showReplyPrompt && (
        <Animated.View style={styles.replyPrompt}>
          <Text style={styles.replyPromptTitle}>Reply to {currentStory?.name}?</Text>
          <View style={styles.replyPromptButtons}>
            <TouchableOpacity style={styles.replyButton} onPress={handleReplyToUser}>
              <Ionicons name="chatbubble-outline" size={18} color="#FFFFFF" />
              <Text style={styles.replyButtonText}>Send a message</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.replySkipButton} onPress={handleExit}>
              <Text style={styles.replySkipText}>Skip</Text>
            </TouchableOpacity>
          </View>
        </Animated.View>
      )}
    </Animated.View>
  );
};

export default StoryViewerScreen;

// ============================================================
// STYLES
// ============================================================

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  progressBarsContainer: {
    position: 'absolute',
    top: 50,
    left: 8,
    right: 8,
    flexDirection: 'row',
    gap: 4,
    zIndex: 10,
  },
  progressBarContainer: {
    flex: 1,
    height: 2,
    backgroundColor: 'rgba(255,255,255,0.3)',
    borderRadius: 1,
    overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
    borderRadius: 1,
  },
  progressBarActive: {
    backgroundColor: '#FFFFFF',
  },
  progressBarCompleted: {
    backgroundColor: '#FFFFFF',
    width: '100%',
  },
  header: {
    position: 'absolute',
    top: 60,
    left: 16,
    right: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    zIndex: 10,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  headerAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.5)',
  },
  headerName: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '600',
  },
  headerTime: {
    color: 'rgba(255,255,255,0.6)',
    fontSize: 12,
  },
  exitButton: {
    padding: 8,
  },
  storyContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  storyImage: {
    width,
    height: height * 0.75,
  },
  pauseOverlay: {
    position: 'absolute',
    justifyContent: 'center',
    alignItems: 'center',
  },
  tapHints: {
    position: 'absolute',
    top: 100,
    bottom: 100,
    left: 0,
    right: 0,
    flexDirection: 'row',
    zIndex: 5,
    pointerEvents: 'none',
  },
  tapZoneLeft: {
    flex: 0.3,
  },
  tapZoneRight: {
    flex: 0.7,
  },
  replyPrompt: {
    position: 'absolute',
    bottom: 60,
    left: 20,
    right: 20,
    backgroundColor: 'rgba(0,0,0,0.9)',
    borderRadius: 20,
    padding: 20,
    alignItems: 'center',
  },
  replyPromptTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 16,
  },
  replyPromptButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  replyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.primary,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 30,
    gap: 8,
  },
  replyButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  replySkipButton: {
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  replySkipText: {
    color: Colors.text.secondary,
    fontSize: 14,
  },
});