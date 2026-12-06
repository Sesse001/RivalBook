import React from 'react';
import { View, StyleSheet, SafeAreaView, StatusBar } from 'react-native';
import { Colors } from '../theme/colors';
import ActionHeader from '../components/ActionHeader';
import ChatListContent from '../components/ChatListContent';

// ============================================================
// HOME SCREEN — The One Core Loop
// Open → See signal → Tap → Talk → Return
// ============================================================

export default function HomeScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.background} />
      <ChatListContent ListHeaderComponent={<ActionHeader />} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
});