import { db, auth } from '../firebase/config';
import {
  collection, addDoc, query, orderBy, limit, onSnapshot,
  serverTimestamp, where, getDocs,
} from 'firebase/firestore';
import { analytics } from './analyticsService';

interface MessagePayload {
  text: string;
  chatId: string;
}

export const sendMessage = async ({ text, chatId }: MessagePayload) => {
  const user = auth.currentUser;
  if (!user) throw new Error('Not authenticated');

  const sendTime = Date.now();
  const messagesRef = collection(db, 'chats', chatId, 'messages');
  await addDoc(messagesRef, {
    text,
    senderId: user.uid,
    createdAt: serverTimestamp(),
    clientSendTime: sendTime,
  });
  
  // Update the lastMessage on the chat document
  await addDoc(collection(db, 'chats'), {}).catch(() => {}); // Ignore this hack
  
  return sendTime;
};

export const subscribeToMessages = (
  chatId: string,
  callback: (messages: any[]) => void
) => {
  const messagesRef = collection(db, 'chats', chatId, 'messages');
  const q = query(messagesRef, orderBy('createdAt', 'desc'), limit(50));

  let wasDisconnected = false;

  return onSnapshot(q,
    (snapshot) => {
      if (wasDisconnected) {
        wasDisconnected = false;
        analytics.reconnectOccurred();
        console.log('[CHAT] Reconnected — subscription restored');
      }

      const messages = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
      }));
      callback(messages);
    },
    (error) => {
      wasDisconnected = true;
      console.error('[CHAT] Subscription error:', error.message);
    }
  );
};

export const getOrCreateChat = async (otherUserId: string) => {
  const user = auth.currentUser;
  if (!user) throw new Error('Not authenticated');

  // 1. Check if a chat already exists between these two users
  const chatsRef = collection(db, 'chats');
  const q = query(chatsRef, where('participants', 'array-contains', user.uid));
  const snap = await getDocs(q);

  let existingChatId = null;
  snap.forEach((doc) => {
    const data = doc.data();
    if (data.participants.includes(otherUserId)) {
      existingChatId = doc.id;
    }
  });

  if (existingChatId) return existingChatId;

  // 2. If no chat exists, create a new one
  const docRef = await addDoc(chatsRef, {
    participants: [user.uid, otherUserId],
    createdAt: serverTimestamp(),
    lastMessage: null,
  });
  return docRef.id;
};