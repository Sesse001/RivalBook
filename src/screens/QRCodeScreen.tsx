import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { Colors } from '../theme/colors';

// ============================================================
// COMPONENT
// ============================================================

export default function QRCodeScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const { screen } = route.params as { screen?: 'myCode' | 'scan' };

  const isScanMode = screen === 'scan';

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.background} />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={Colors.text.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>
          {isScanMode ? 'Scan QR Code' : 'My QR Code'}
        </Text>
        <View style={{ width: 40 }} />
      </View>

      {/* Content */}
      <View style={styles.content}>
        <View style={styles.qrPlaceholder}>
          <Ionicons
            name={isScanMode ? 'qr-code-outline' : 'qr-code'}
            size={120}
            color={Colors.primary}
          />
        </View>

        <Text style={styles.title}>
          {isScanMode ? 'Scan a friend\'s QR code' : 'Share your QR code'}
        </Text>
        <Text style={styles.subtitle}>
          {isScanMode
            ? 'Point your camera at a QR code to add a friend instantly'
            : 'Let others scan this code to add you as a friend'}
        </Text>

        {isScanMode ? (
          <TouchableOpacity style={styles.scanButton} activeOpacity={0.8}>
            <Ionicons name="camera" size={22} color="#FFFFFF" />
            <Text style={styles.scanButtonText}>Open Scanner</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity style={styles.shareButton} activeOpacity={0.8}>
            <Ionicons name="share-outline" size={22} color={Colors.primary} />
            <Text style={styles.shareButtonText}>Share Code</Text>
          </TouchableOpacity>
        )}
      </View>
    </SafeAreaView>
  );
}

// ============================================================
// STYLES
// ============================================================

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 0.5,
    borderBottomColor: Colors.border,
  },
  backButton: {
    padding: 4,
  },
  headerTitle: {
    color: Colors.text.primary,
    fontSize: 18,
    fontWeight: '600',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  qrPlaceholder: {
    width: 180,
    height: 180,
    borderRadius: 24,
    backgroundColor: Colors.card,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
    borderWidth: 0.5,
    borderColor: Colors.border,
  },
  title: {
    color: Colors.text.primary,
    fontSize: 20,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    color: Colors.text.tertiary,
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 32,
    lineHeight: 20,
  },
  scanButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.primary,
    paddingHorizontal: 24,
    paddingVertical: 16,
    borderRadius: 30,
    gap: 10,
  },
  scanButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  shareButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.card,
    paddingHorizontal: 24,
    paddingVertical: 16,
    borderRadius: 30,
    borderWidth: 1,
    borderColor: Colors.primary,
    gap: 10,
  },
  shareButtonText: {
    color: Colors.primary,
    fontSize: 16,
    fontWeight: '600',
  },
});