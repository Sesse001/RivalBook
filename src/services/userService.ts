import { db, auth } from '../firebase/config';
import { doc, setDoc, getDoc, updateDoc, arrayUnion, arrayRemove, serverTimestamp } from 'firebase/firestore';

export const updateUserProfile = async (uid: string, data: any) => {
  const userRef = doc(db, 'users', uid);
  await setDoc(userRef, { ...data, updatedAt: serverTimestamp() }, { merge: true });
};

export const getUserProfile = async (uid: string) => {
  const userRef = doc(db, 'users', uid);
  const snap = await getDoc(userRef);
  return snap.exists() ? snap.data() : null;
};

// ── RIVALBOOK CONNECTION SYSTEM ──

export const sendVibeRequest = async (targetUserId: string) => {
  const currentUser = auth.currentUser;
  if (!currentUser) return;

  const targetRef = doc(db, 'users', targetUserId);
  await updateDoc(targetRef, { pendingVibes: arrayUnion(currentUser.uid) });

  const myRef = doc(db, 'users', currentUser.uid);
  await updateDoc(myRef, { sentVibes: arrayUnion(targetUserId) });
};

export const cancelVibeRequest = async (targetUserId: string) => {
  const currentUser = auth.currentUser;
  if (!currentUser) return;

  const targetRef = doc(db, 'users', targetUserId);
  await updateDoc(targetRef, { pendingVibes: arrayRemove(currentUser.uid) });

  const myRef = doc(db, 'users', currentUser.uid);
  await updateDoc(myRef, { sentVibes: arrayRemove(targetUserId) });
};

export const acceptVibeRequest = async (requesterId: string) => {
  const currentUser = auth.currentUser;
  if (!currentUser) return;

  const myRef = doc(db, 'users', currentUser.uid);
  await updateDoc(myRef, {
    pendingVibes: arrayRemove(requesterId),
    connections: arrayUnion(requesterId)
  });

  const requesterRef = doc(db, 'users', requesterId);
  await updateDoc(requesterRef, {
    sentVibes: arrayRemove(currentUser.uid),
    connections: arrayUnion(currentUser.uid)
  });
};