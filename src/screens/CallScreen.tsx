import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, SafeAreaView, StatusBar, TouchableOpacity, Image, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { Colors } from '../theme/colors';

export default function CallScreen() {
  const navigation = useNavigation();
  const route = useRoute<any>();
  const { callType = 'voice', partnerName = 'Alex', partnerAvatar = 'https://i.pravatar.cc/300?img=11' } = route.params || {};
  const [callState, setCallState] = useState('ringing'); // ringing, connected
  const [duration, setDuration] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [isSpeaker, setIsSpeaker] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setCallState('connected'), 2000);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (callState !== 'connected') return;
    const interval = setInterval(() => setDuration(prev => prev + 1), 1000);
    return () => clearInterval(interval);
  }, [callState]);

  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const handleEndCall = () => {
    Alert.alert('✨ Coming Soon!', 'Voice and video calls will be available in the next update.', [{ text: 'OK', onPress: () => navigation.goBack() }]);
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0a0a0a" />

      {/* Partner Avatar */}
      <View style={styles.avatarSection}>
        <Image source={{ uri: partnerAvatar }} style={styles.avatar} />
        <Text style={styles.partnerName}>{partnerName}</Text>
        <Text style={styles.callStatus}>
          {callState === 'ringing' ? 'Ringing...' : formatTime(duration)}
        </Text>
        {callType === 'video' && (
          <View style={styles.selfVideo}>
            <Image source={{ uri: 'https://i.pravatar.cc/150?img=1' }} style={styles.selfAvatar} />
          </View>
        )}
      </View>

      {/* Coming Soon Banner */}
      <View style={styles.comingSoonBanner}>
        <Ionicons name="rocket" size={16} color={Colors.gold} />
        <Text style={styles.comingSoonText}>{callType === 'video' ? 'Video' : 'Voice'} calls coming soon!</Text>
      </View>

      {/* Call Controls */}
      <View style={styles.controls}>
        <TouchableOpacity style={[styles.controlBtn, isMuted && styles.controlBtnActive]} onPress={() => setIsMuted(!isMuted)}>
          <Ionicons name={isMuted ? 'mic-off' : 'mic'} size={22} color="#FFF" />
          <Text style={styles.controlLabel}>Mute</Text>
        </TouchableOpacity>

        <TouchableOpacity style={[styles.controlBtn, isSpeaker && styles.controlBtnActive]} onPress={() => setIsSpeaker(!isSpeaker)}>
          <Ionicons name="volume-high" size={22} color="#FFF" />
          <Text style={styles.controlLabel}>Speaker</Text>
        </TouchableOpacity>

        {callType === 'video' && (
          <TouchableOpacity style={styles.controlBtn}>
            <Ionicons name="camera-reverse" size={22} color="#FFF" />
            <Text style={styles.controlLabel}>Flip</Text>
          </TouchableOpacity>
        )}

        <TouchableOpacity style={styles.endCallBtn} onPress={handleEndCall}>
          <Ionicons name="call" size={28} color="#FFF" style={{ transform: [{ rotate: '135deg' }] }} />
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0a0a0a', justifyContent: 'space-between', paddingVertical: 40 },
  avatarSection: { alignItems: 'center', flex: 1, justifyContent: 'center' },
  avatar: { width: 120, height: 120, borderRadius: 60, borderWidth: 3, borderColor: Colors.primary, marginBottom: 20 },
  partnerName: { color: '#FFFFFF', fontSize: 24, fontWeight: '700', marginBottom: 8 },
  callStatus: { color: Colors.text.secondary, fontSize: 16 },
  selfVideo: { position: 'absolute', top: -20, right: 20, width: 80, height: 100, borderRadius: 12, overflow: 'hidden', borderWidth: 2, borderColor: Colors.primary },
  selfAvatar: { width: '100%', height: '100%' },
  comingSoonBanner: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 10, marginHorizontal: 40, backgroundColor: Colors.gold + '15', borderRadius: 12 },
  comingSoonText: { color: Colors.gold, fontSize: 13, fontWeight: '500' },
  controls: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 20, paddingHorizontal: 20 },
  controlBtn: { width: 60, height: 60, borderRadius: 30, backgroundColor: 'rgba(255,255,255,0.1)', justifyContent: 'center', alignItems: 'center', gap: 2 },
  controlBtnActive: { backgroundColor: Colors.primary },
  controlLabel: { color: '#FFF', fontSize: 10, marginTop: 2 },
  endCallBtn: { width: 70, height: 70, borderRadius: 35, backgroundColor: '#FF2D55', justifyContent: 'center', alignItems: 'center' },
});