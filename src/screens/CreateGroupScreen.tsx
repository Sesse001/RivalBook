import React, { useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, StatusBar, TouchableOpacity, TextInput, Switch, Alert, Platform, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import * as ImagePicker from 'expo-image-picker';
import { Colors } from '../theme/colors';

const EMOJIS = ['🌙', '🎧', '💭', '😂', '📚', '🎮', '🧘', '✍️', '🔥', '💡', '🌟', '🫂'];

export default function CreateGroupScreen() {
  const navigation = useNavigation<any>();
  const [groupName, setGroupName] = useState('');
  const [description, setDescription] = useState('');
  const [selectedEmoji, setSelectedEmoji] = useState('💬');
  const [ageRestricted, setAgeRestricted] = useState(false);
  const [groupImage, setGroupImage] = useState<string | null>(null);

  const handlePickImage = async () => {
    const p = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!p.granted) { Alert.alert('Permission Required', 'Please allow access to your photo library.'); return; }
    const r = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ImagePicker.MediaTypeOptions.Images, quality: 0.8 });
    if (!r.canceled && r.assets[0]) { setGroupImage(r.assets[0].uri); }
  };

  const handleTakePhoto = async () => {
    const p = await ImagePicker.requestCameraPermissionsAsync();
    if (!p.granted) { Alert.alert('Permission Required', 'Please allow access to your camera.'); return; }
    const r = await ImagePicker.launchCameraAsync({ quality: 0.8 });
    if (!r.canceled && r.assets[0]) { setGroupImage(r.assets[0].uri); }
  };

  const handleImageOptions = () => {
    Alert.alert('Group Photo', 'Choose a photo for your group', [
      { text: 'Take Photo', onPress: handleTakePhoto },
      { text: 'Choose from Gallery', onPress: handlePickImage },
      { text: 'Cancel', style: 'cancel' },
    ]);
  };

  const handleCreate = () => {
    if (!groupName.trim()) {
      Alert.alert('Name required', 'Please give your group a name.');
      return;
    }
    Alert.alert('Group Created', `${groupName} is now live!`, [
      { text: 'Go to group', onPress: () => navigation.navigate('GroupChat', { groupId: Date.now().toString(), groupName, groupEmoji: selectedEmoji, groupImage }) },
    ]);
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.background} />
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="close" size={24} color={Colors.text.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Create Group</Text>
        <TouchableOpacity onPress={handleCreate} style={styles.createButton}>
          <Text style={styles.createButtonText}>Create</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.form}>
        {/* Group Photo */}
        <Text style={styles.label}>Group Photo</Text>
        <TouchableOpacity style={styles.photoContainer} onPress={handleImageOptions}>
          {groupImage ? (
            <Image source={{ uri: groupImage }} style={styles.photo} />
          ) : (
            <View style={styles.photoPlaceholder}>
              <Ionicons name="camera" size={32} color={Colors.text.tertiary} />
              <Text style={styles.photoHint}>Add photo</Text>
            </View>
          )}
        </TouchableOpacity>

        <Text style={styles.label}>Group Name</Text>
        <TextInput style={styles.input} value={groupName} onChangeText={setGroupName} placeholder="e.g. Late Night Thinkers" placeholderTextColor={Colors.text.tertiary} maxLength={40} />

        <Text style={styles.label}>Description</Text>
        <TextInput style={[styles.input, styles.textArea]} value={description} onChangeText={setDescription} placeholder="What's this group about?" placeholderTextColor={Colors.text.tertiary} multiline maxLength={200} />

        <Text style={styles.label}>Emoji</Text>
        <View style={styles.emojiRow}>
          {EMOJIS.map(emoji => (
            <TouchableOpacity key={emoji} style={[styles.emojiChip, selectedEmoji === emoji && styles.emojiChipSelected]} onPress={() => setSelectedEmoji(emoji)}>
              <Text style={styles.emojiText}>{emoji}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.switchRow}>
          <View>
            <Text style={styles.label}>18+ Group</Text>
            <Text style={styles.hint}>Restrict to adults only</Text>
          </View>
          <Switch value={ageRestricted} onValueChange={setAgeRestricted} trackColor={{ false: Colors.card, true: Colors.primary }} thumbColor="#FFFFFF" />
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 0.5, borderBottomColor: Colors.border },
  backButton: { padding: 8 },
  headerTitle: { color: Colors.text.primary, fontSize: 18, fontWeight: '700' },
  createButton: { backgroundColor: Colors.primary, paddingHorizontal: 20, paddingVertical: 10, borderRadius: 20, ...Colors.glow.subtle },
  createButtonText: { color: '#FFFFFF', fontSize: 14, fontWeight: '600' },
  form: { padding: 20 },
  // Photo
  photoContainer: { alignItems: 'center', marginBottom: 8 },
  photo: { width: 100, height: 100, borderRadius: 50, borderWidth: 3, borderColor: Colors.primary },
  photoPlaceholder: { width: 100, height: 100, borderRadius: 50, backgroundColor: Colors.card, justifyContent: 'center', alignItems: 'center', borderWidth: 2, borderColor: Colors.border, borderStyle: 'dashed', gap: 4 },
  photoHint: { color: Colors.text.tertiary, fontSize: 10 },
  // Inputs
  label: { color: Colors.text.primary, fontSize: 15, fontWeight: '600', marginBottom: 8, marginTop: 20 },
  hint: { color: Colors.text.tertiary, fontSize: 12, marginTop: 2 },
  input: { backgroundColor: Colors.card, borderRadius: 14, paddingHorizontal: 16, paddingVertical: Platform.OS === 'ios' ? 14 : 12, color: Colors.text.primary, fontSize: 15, borderWidth: 0.5, borderColor: Colors.border },
  textArea: { height: 80, textAlignVertical: 'top' },
  emojiRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  emojiChip: { width: 44, height: 44, borderRadius: 22, backgroundColor: Colors.card, justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: Colors.border },
  emojiChipSelected: { borderColor: Colors.primary, backgroundColor: Colors.primary + '15' },
  emojiText: { fontSize: 22 },
  switchRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 28 },
});