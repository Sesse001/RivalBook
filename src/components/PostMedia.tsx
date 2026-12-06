import React, { useState } from 'react';
import {
  View,
  Image,
  StyleSheet,
  TouchableOpacity,
  Modal,
  StatusBar,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Video, ResizeMode } from 'expo-av';
import { Colors } from '../theme/colors';

const { width, height } = Dimensions.get('window');

// ============================================================
// TYPES
// ============================================================

interface PostMediaProps {
  uri: string;
  type: 'image' | 'video';
  onPress?: () => void;
}

// ============================================================
// COMPONENT
// ============================================================

const PostMedia: React.FC<PostMediaProps> = ({ uri, type, onPress }) => {
  const [showFullscreen, setShowFullscreen] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);

  const handlePress = () => {
    setShowFullscreen(true);
    setIsPlaying(true);
    onPress?.();
  };

  const handleClose = () => {
    setShowFullscreen(false);
    setIsPlaying(false);
  };

  return (
    <>
      <TouchableOpacity
        style={styles.container}
        onPress={handlePress}
        activeOpacity={0.9}
      >
        {type === 'image' ? (
          <Image
            source={{ uri }}
            style={styles.mediaPreview}
            resizeMode="cover"
          />
        ) : (
          <View style={styles.videoContainer}>
            <Image
              source={{ uri }}
              style={styles.mediaPreview}
              resizeMode="cover"
            />
            <View style={styles.playOverlay}>
              <View style={styles.playButton}>
                <Ionicons name="play" size={32} color="#FFFFFF" />
              </View>
            </View>
          </View>
        )}
      </TouchableOpacity>

      {/* Fullscreen Viewer */}
      <Modal
        visible={showFullscreen}
        animationType="fade"
        statusBarTranslucent
        onRequestClose={handleClose}
      >
        <StatusBar barStyle="light-content" backgroundColor="#000000" />
        <View style={styles.fullscreenContainer}>
          <TouchableOpacity style={styles.closeButton} onPress={handleClose}>
            <Ionicons name="close" size={28} color="#FFFFFF" />
          </TouchableOpacity>

          {type === 'image' ? (
            <Image
              source={{ uri }}
              style={styles.fullscreenImage}
              resizeMode="contain"
            />
          ) : (
            <Video
              source={{ uri }}
              style={styles.fullscreenVideo}
              resizeMode={ResizeMode.CONTAIN}
              shouldPlay={isPlaying}
              isLooping
              useNativeControls
            />
          )}
        </View>
      </Modal>
    </>
  );
};

export default PostMedia;

// ============================================================
// STYLES
// ============================================================

const styles = StyleSheet.create({
  container: {
    marginBottom: 12,
  },
  mediaPreview: {
    width: '100%',
    height: 220,
    borderRadius: 16,
  },
  videoContainer: {
    position: 'relative',
  },
  playOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.3)',
    borderRadius: 16,
  },
  playButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  fullscreenContainer: {
    flex: 1,
    backgroundColor: '#000000',
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeButton: {
    position: 'absolute',
    top: 50,
    left: 20,
    zIndex: 10,
    padding: 8,
  },
  fullscreenImage: {
    width: width,
    height: height * 0.85,
  },
  fullscreenVideo: {
    width: width,
    height: height * 0.7,
  },
});