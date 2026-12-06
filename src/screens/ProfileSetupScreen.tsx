import React, { useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity, TextInput, Image, ScrollView, Platform, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import * as ImagePicker from 'expo-image-picker';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Colors } from '../theme/colors';
import { saveUserProfile } from '../services/userService';

const INTERESTS = [
  'Music 🎵', 'Gaming 🎮', 'Anime 🎌', 'Movies 🎬', 'Photography 📷',
  'Fitness 💪', 'Late-night chats 🌙', 'Coding 💻', 'Books 📚', 'Memes 😂',
  'Art 🎨', 'Coffee ☕', 'Travel ✈️', 'Nature 🌿', 'Cooking 🍳',
];

export default function ProfileSetupScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const passedUsername = route.params?.username || '';

  const [step, setStep] = useState(1);
  const [displayName, setDisplayName] = useState(passedUsername);
  const [avatar, setAvatar] = useState<string | null>(null);
  const [selectedInterests, setSelectedInterests] = useState<string[]>([]);
  const [rightNow, setRightNow] = useState('');

  const handlePickAvatar = async () => {
    const p = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!p.granted) { Alert.alert('Permission needed'); return; }
    const r = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ImagePicker.MediaTypeOptions.Images, quality: 0.8 });
    if (!r.canceled && r.assets[0]) setAvatar(r.assets[0].uri);
  };

  const toggleInterest = (interest: string) => {
    setSelectedInterests(prev => prev.includes(interest) ? prev.filter(i => i !== interest) : prev.length < 5 ? [...prev, interest] : prev);
  };

  const handleFinish = async () => {
    try {
      await saveUserProfile({
        displayName,
        username: passedUsername || displayName,
        photoURL: avatar || '',
        interests: selectedInterests,
        rightNow,
      });
      await AsyncStorage.setItem('hasCompletedProfile', 'true');
      navigation.reset({ index: 0, routes: [{ name: 'MainTabs' }] });
    } catch (error) {
      Alert.alert('Error', 'Could not save profile. Please try again.');
    }
  };

  const renderStep = () => {
    switch (step) {
      case 1:
        return (
          <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>What should we call you?</Text>
            <Text style={styles.stepSubtitle}>This is how people will see you on RivalBook</Text>
            <TextInput style={styles.input} value={displayName} onChangeText={setDisplayName} placeholder="Your display name" placeholderTextColor={Colors.text.tertiary} autoFocus />
            <TouchableOpacity style={[styles.nextBtn, !displayName.trim() && styles.nextBtnDisabled]} onPress={() => setStep(2)} disabled={!displayName.trim()}>
              <Text style={styles.nextBtnText}>Continue</Text>
              <Ionicons name="arrow-forward" size={20} color="#FFF" />
            </TouchableOpacity>
          </View>
        );

      case 2:
        return (
          <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>Add a photo</Text>
            <Text style={styles.stepSubtitle}>Optional — you can skip this</Text>
            <TouchableOpacity style={styles.avatarPicker} onPress={handlePickAvatar}>
              {avatar ? (
                <Image source={{ uri: avatar }} style={styles.avatar} />
              ) : (
                <View style={styles.avatarPlaceholder}><Ionicons name="camera" size={40} color={Colors.text.tertiary} /></View>
              )}
            </TouchableOpacity>
            <View style={styles.stepActions}>
              <TouchableOpacity style={styles.skipBtn} onPress={() => setStep(3)}>
                <Text style={styles.skipBtnText}>Skip for now</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.nextBtn, { flex: 1 }]} onPress={() => setStep(3)}>
                <Text style={styles.nextBtnText}>Continue</Text>
              </TouchableOpacity>
            </View>
          </View>
        );

      case 3:
        return (
          <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>Pick your interests</Text>
            <Text style={styles.stepSubtitle}>Choose up to 5 — helps us find your people</Text>
            <View style={styles.interestsGrid}>
              {INTERESTS.map(interest => (
                <TouchableOpacity key={interest} style={[styles.interestChip, selectedInterests.includes(interest) && styles.interestChipOn]} onPress={() => toggleInterest(interest)}>
                  <Text style={[styles.interestChipText, selectedInterests.includes(interest) && styles.interestChipTextOn]}>{interest}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <TouchableOpacity style={styles.nextBtn} onPress={() => setStep(4)}>
              <Text style={styles.nextBtnText}>Continue</Text>
              <Ionicons name="arrow-forward" size={20} color="#FFF" />
            </TouchableOpacity>
          </View>
        );

      case 4:
        return (
          <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>What's your vibe right now?</Text>
            <Text style={styles.stepSubtitle}>Optional — this fades after 24 hours</Text>
            <TextInput style={styles.input} value={rightNow} onChangeText={setRightNow} placeholder="e.g. Listening to lo-fi 🌙" placeholderTextColor={Colors.text.tertiary} />
            <View style={styles.stepActions}>
              <TouchableOpacity style={styles.skipBtn} onPress={handleFinish}>
                <Text style={styles.skipBtnText}>Skip</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.nextBtn, { flex: 1 }]} onPress={handleFinish}>
                <Text style={styles.nextBtnText}>Enter RivalBook</Text>
                <Ionicons name="sparkles" size={20} color="#FFF" />
              </TouchableOpacity>
            </View>
          </View>
        );

      default: return null;
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.progressRow}>
        {[1, 2, 3, 4].map(s => (
          <View key={s} style={[styles.progressDot, step >= s && styles.progressDotActive]} />
        ))}
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
        {renderStep()}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  progressRow: { flexDirection: 'row', justifyContent: 'center', gap: 8, paddingTop: 20, paddingBottom: 10 },
  progressDot: { width: 32, height: 4, borderRadius: 2, backgroundColor: Colors.border },
  progressDotActive: { backgroundColor: Colors.primary },
  scrollContent: { flex: 1, paddingHorizontal: 24, justifyContent: 'center' },
  stepContent: { alignItems: 'center' },
  stepTitle: { color: Colors.text.primary, fontSize: 26, fontWeight: '700', textAlign: 'center', marginBottom: 8 },
  stepSubtitle: { color: Colors.text.secondary, fontSize: 14, textAlign: 'center', marginBottom: 32 },
  input: { width: '100%', backgroundColor: Colors.card, borderRadius: 14, paddingHorizontal: 16, paddingVertical: Platform.OS === 'ios' ? 14 : 12, color: Colors.text.primary, fontSize: 16, marginBottom: 24, borderWidth: 0.5, borderColor: Colors.border, textAlign: 'center' },
  nextBtn: { flexDirection: 'row', backgroundColor: Colors.primary, paddingHorizontal: 28, paddingVertical: 16, borderRadius: 28, alignItems: 'center', gap: 8, ...Colors.glow.subtle },
  nextBtnDisabled: { opacity: 0.5 },
  nextBtnText: { color: '#FFFFFF', fontSize: 16, fontWeight: '600' },
  stepActions: { flexDirection: 'row', gap: 12, width: '100%', justifyContent: 'center' },
  skipBtn: { paddingVertical: 16, paddingHorizontal: 24 },
  skipBtnText: { color: Colors.text.tertiary, fontSize: 15 },
  avatarPicker: { marginBottom: 24 },
  avatar: { width: 120, height: 120, borderRadius: 60, borderWidth: 3, borderColor: Colors.primary },
  avatarPlaceholder: { width: 120, height: 120, borderRadius: 60, backgroundColor: Colors.card, justifyContent: 'center', alignItems: 'center', borderWidth: 2, borderColor: Colors.border, borderStyle: 'dashed' },
  interestsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center', marginBottom: 24 },
  interestChip: { paddingHorizontal: 16, paddingVertical: 10, borderRadius: 20, backgroundColor: Colors.card, borderWidth: 0.5, borderColor: Colors.border },
  interestChipOn: { backgroundColor: Colors.primary },
  interestChipText: { color: Colors.text.secondary, fontSize: 14, fontWeight: '500' },
  interestChipTextOn: { color: '#FFFFFF' },
});