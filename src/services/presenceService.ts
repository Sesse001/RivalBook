import { db, auth } from '../firebase/config';
import { doc, setDoc, serverTimestamp, onDisconnect, collection, query, where, onSnapshot } from 'firebase/firestore';
import { AppState, AppStateStatus } from 'react-native';

export const setUserOnline = async () => {
  const user = auth.currentUser;
  if (!user) return;

  const userRef = doc(db, 'presence', user.uid);
  await setDoc(userRef, {
    online: true,
    lastActive: serverTimestamp(),
  }, { merge: true });

  await onDisconnect(userRef).set({
    online: false,
    lastActive: serverTimestamp(),
  }, { merge: true });
};

export const setUserOffline = async () => {
  const user = auth.currentUser;
  if (!user) return;

  const userRef = doc(db, 'presence', user.uid);
  await setDoc(userRef, {
    online: false,
    lastActive: serverTimestamp(),
  }, { merge: true });
};

export const subscribeToOnlineCount = (callback: (count: number) => void) => {
  const presenceRef = collection(db, 'presence');
  const q = query(presenceRef, where('online', '==', true));

  return onSnapshot(q, (snapshot) => {
    callback(snapshot.size);
  });
};

// 🔥 AppState listener — forces offline when app backgrounds, online when foregrounds
export const setupPresenceCleanup = () => {
  const handleAppStateChange = (nextAppState: AppStateStatus) => {
    if (nextAppState === 'background' || nextAppState === 'inactive') {
      setUserOffline();
    } else if (nextAppState === 'active') {
      setUserOnline();
    }
  };

  const subscription = AppState.addEventListener('change', handleAppStateChange);
  return () => subscription.remove();
};