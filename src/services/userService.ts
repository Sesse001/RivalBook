import { db, auth } from '../firebase/config';
import { doc, setDoc, getDoc, serverTimestamp } from 'firebase/firestore';

export const saveUserProfile = async (data: {
  displayName: string;
  username: string;
  photoURL: string;
  interests: string[];
  rightNow: string;
}) => {
  const user = auth.currentUser;
  if (!user) throw new Error('Not authenticated');

  const userRef = doc(db, 'users', user.uid);
  await setDoc(userRef, {
    uid: user.uid,
    email: user.email || '',
    displayName: data.displayName,
    username: data.username.trim().toLowerCase(),
    photoURL: data.photoURL,
    interests: data.interests,
    rightNow: data.rightNow,
    bio: '',
    mood: 'calm',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
    hasCompletedProfile: true,
  }, { merge: true });
};

export const getUserProfile = async (uid: string) => {
  const userRef = doc(db, 'users', uid);
  const snap = await getDoc(userRef);
  return snap.exists() ? snap.data() : null;
};

export const updateUserProfile = async (uid: string, data: {
  displayName?: string;
  bio?: string;
  photoURL?: string;
  interests?: string[];
  rightNow?: string;
  location?: string;
}) => {
  const userRef = doc(db, 'users', uid);
  await setDoc(userRef, {
    ...data,
    updatedAt: serverTimestamp(),
  }, { merge: true });
};