import { useState } from 'react';
import * as ImagePicker from 'expo-image-picker';
import { Alert } from 'react-native';

// ============================================================
// TYPES
// ============================================================

export type MediaType = 'image' | 'video' | null;

interface MediaResult {
  uri: string;
  type: MediaType;
}

// ============================================================
// HOOK
// ============================================================

export const useMediaPicker = () => {
  const [selectedMedia, setSelectedMedia] = useState<MediaResult | null>(null);

  const pickImage = async () => {
    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
    
    if (!permissionResult.granted) {
      Alert.alert('Permission Required', 'Please allow access to your photo library.');
      return null;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      const media: MediaResult = {
        uri: result.assets[0].uri,
        type: 'image',
      };
      setSelectedMedia(media);
      return media;
    }
    return null;
  };

  const pickVideo = async () => {
    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
    
    if (!permissionResult.granted) {
      Alert.alert('Permission Required', 'Please allow access to your photo library.');
      return null;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Videos,
      quality: 0.8,
      videoMaxDuration: 60,
    });

    if (!result.canceled && result.assets[0]) {
      const media: MediaResult = {
        uri: result.assets[0].uri,
        type: 'video',
      };
      setSelectedMedia(media);
      return media;
    }
    return null;
  };

  const clearMedia = () => {
    setSelectedMedia(null);
  };

  return {
    selectedMedia,
    pickImage,
    pickVideo,
    clearMedia,
  };
};