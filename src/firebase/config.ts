import { initializeApp } from 'firebase/app';
import { initializeAuth, getReactNativePersistence } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getAnalytics, isSupported } from 'firebase/analytics';
import AsyncStorage from '@react-native-async-storage/async-storage';

const firebaseConfig = {
  apiKey: "AIzaSyDQSt0qUhGjezcOG7XOv9c4vdaOuxfK8T0",
  authDomain: "rivalbookclean.firebaseapp.com",
  projectId: "rivalbookclean",
  storageBucket: "rivalbookclean.firebasestorage.app",
  messagingSenderId: "266580790710",
  appId: "1:266580790710:web:4c8ce9234071ed433a8517"
};

const app = initializeApp(firebaseConfig);

export const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(AsyncStorage)
});

export const db = getFirestore(app);

export const getAnalyticsInstance = async () => {
  if (await isSupported()) return getAnalytics(app);
  return null;
};