import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NavigationContainer, DefaultTheme, createNavigationContainerRef } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { onAuthChange } from './src/services/authService';
import { getUserProfile } from './src/services/userService';
import AppNavigator from './src/navigation';
import { Colors } from './src/theme/colors';

export const navigationRef = createNavigationContainerRef();

const navigationTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: Colors.background,
    card: Colors.background,
  },
};

export default function App() {
  const [initializing, setInitializing] = useState(true);
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const unsubscribe = onAuthChange(async (firebaseUser) => {
      setUser(firebaseUser);

      if (firebaseUser) {
        // Check cache first
        const cached = await AsyncStorage.getItem('hasCompletedProfile');

        if (cached === 'true') {
          // Go straight to MainTabs
          if (navigationRef.isReady()) {
            navigationRef.reset({ index: 0, routes: [{ name: 'MainTabs' }] });
          }
          // Background sync
          try {
            const profile = await getUserProfile(firebaseUser.uid);
            if (profile) {
              await AsyncStorage.setItem('hasCompletedProfile', 'true');
            } else {
              await AsyncStorage.removeItem('hasCompletedProfile');
            }
          } catch (e) {
            // Silently fail — cache is source of truth for speed
          }
        } else {
          // Check Firestore
          try {
            const profile = await getUserProfile(firebaseUser.uid);
            if (profile?.hasCompletedProfile) {
              await AsyncStorage.setItem('hasCompletedProfile', 'true');
              if (navigationRef.isReady()) {
                navigationRef.reset({ index: 0, routes: [{ name: 'MainTabs' }] });
              }
            } else {
              if (navigationRef.isReady()) {
                navigationRef.reset({ index: 0, routes: [{ name: 'ProfileSetup' }] });
              }
            }
          } catch (e) {
            // Firestore failed — go to ProfileSetup to be safe
            if (navigationRef.isReady()) {
              navigationRef.reset({ index: 0, routes: [{ name: 'ProfileSetup' }] });
            }
          }
        }
      } else {
        // No user — go to SignUp
        if (navigationRef.isReady()) {
          navigationRef.reset({ index: 0, routes: [{ name: 'SignUp' }] });
        }
      }

      if (initializing) setInitializing(false);
    });
    return unsubscribe;
  }, []);

  if (initializing) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color={Colors.primary} />
        <Text style={styles.loadingText}>RivalBook</Text>
      </View>
    );
  }

  return (
    <SafeAreaProvider style={{ backgroundColor: Colors.background }}>
      <NavigationContainer ref={navigationRef} theme={navigationTheme}>
        <AppNavigator user={user} />
      </NavigationContainer>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    backgroundColor: Colors.background,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 16,
  },
  loadingText: {
    color: Colors.primary,
    fontSize: 20,
    fontWeight: '700',
    letterSpacing: 2,
  },
});