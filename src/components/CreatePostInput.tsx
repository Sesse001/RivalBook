import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  Keyboard,
  TouchableOpacity,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../theme/colors';
import TouchableFeedback from './TouchableFeedback';
import { useMediaPicker } from '../hooks/useMediaPicker';

// ============================================================
// TYPES
// ============================================================

interface CreatePostInputProps {
  onPost: (text: string, mediaUri?: string, mediaType?: 'image' | 'video') => void;
}

// ============================================================
// COMPONENT
// ============================================================

const CreatePostInput: React.FC<CreatePostInputProps> = ({ onPost }) => {
  const [text, setText] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  const inputRef = useRef<TextInput>(null);
  const { selectedMedia, pickImage, pickVideo, clearMedia } = useMediaPicker();

  const handlePost = () => {
    if (text.trim() || selectedMedia) {
      onPost(
        text.trim(),
        selectedMedia?.uri,
        selectedMedia?.type || undefined
      );
      setText('');
      clearMedia();
      Keyboard.dismiss();
    }
  };

  const handleContainerPress = () => {
    inputRef.current?.focus();
  };

  const handlePickImage = async () => {
    await pickImage();
    inputRef.current?.focus();
  };

  const handlePickVideo = async () => {
    await pickVideo();
    inputRef.current?.focus();
  };

  const hasContent = text.trim() !== '' || selectedMedia !== null;

  return (
    <TouchableFeedback
      style={[styles.container, isFocused && styles.containerFocused]}
      onPress={handleContainerPress}
      activeOpacity={1}
    >
      <View style={styles.inputWrapper}>
        <Ionicons name="pencil-outline" size={20} color={Colors.text.tertiary} style={styles.icon} />
        <TextInput
          ref={inputRef}
          style={styles.input}
          placeholder="What's on your mind?"
          placeholderTextColor={Colors.text.tertiary}
          value={text}
          onChangeText={setText}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          multiline
          autoFocus={false}
        />
      </View>

      {/* 🔥 PHASE 8B: Media Preview */}
      {selectedMedia && (
        <View style={styles.mediaPreviewContainer}>
          <Image
            source={{ uri: selectedMedia.uri }}
            style={styles.mediaPreview}
            resizeMode="cover"
          />
          <TouchableOpacity style={styles.removeMediaButton} onPress={clearMedia}>
            <Ionicons name="close-circle" size={24} color={Colors.primary} />
          </TouchableOpacity>
        </View>
      )}

      {/* 🔥 PHASE 8B: Media Row + Post Button */}
      <View style={styles.actionRow}>
        <View style={styles.mediaActions}>
          <TouchableOpacity style={styles.mediaButton} onPress={handlePickImage}>
            <Ionicons name="image-outline" size={22} color={Colors.text.secondary} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.mediaButton} onPress={handlePickVideo}>
            <Ionicons name="videocam-outline" size={22} color={Colors.text.secondary} />
          </TouchableOpacity>
        </View>

        {hasContent && (
          <TouchableFeedback
            style={styles.postButton}
            onPress={handlePost}
            haptic="light"
            glow="primary"
          >
            <Text style={styles.postButtonText}>Post</Text>
          </TouchableFeedback>
        )}
      </View>
    </TouchableFeedback>
  );
};

export default CreatePostInput;

// ============================================================
// STYLES
// ============================================================

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.card,
    marginHorizontal: 12,
    marginVertical: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  containerFocused: {
    borderColor: Colors.primary,
    ...Colors.glow.primary,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  icon: {
    marginRight: 8,
    marginTop: 2,
  },
  input: {
    flex: 1,
    color: Colors.text.primary,
    fontSize: 15,
    maxHeight: 100,
    padding: 0,
  },
  mediaPreviewContainer: {
    position: 'relative',
    marginTop: 12,
    marginBottom: 8,
  },
  mediaPreview: {
    width: '100%',
    height: 160,
    borderRadius: 12,
  },
  removeMediaButton: {
    position: 'absolute',
    top: -4,
    right: -4,
    backgroundColor: Colors.background,
    borderRadius: 12,
  },
  actionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
  },
  mediaActions: {
    flexDirection: 'row',
    gap: 16,
  },
  mediaButton: {
    padding: 4,
  },
  postButton: {
    backgroundColor: Colors.primary,
    borderRadius: 20,
    paddingVertical: 8,
    paddingHorizontal: 20,
  },
  postButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
});