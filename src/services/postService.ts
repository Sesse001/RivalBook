import { db, auth } from '../firebase/config';
import {
  collection, doc, addDoc, getDocs, getDoc, updateDoc, deleteDoc,
  query, where, orderBy, limit, serverTimestamp, Timestamp, increment, arrayUnion, arrayRemove
} from 'firebase/firestore';

// ── TYPES ────────────────────────────────────────────

export interface Post {
  id: string;
  userId: string;
  userDisplayName: string;
  userAvatar: string;
  content: string;
  imageUrl: string | null;
  videoUrl: string | null;
  privacy: 'public' | 'friends';
  isAnonymous: boolean;
  likes: number;
  likedBy: string[];
  commentCount: number;
  vibeReactions: Record<string, number>;
  createdAt: Timestamp;
}

export interface Comment {
  id: string;
  postId: string;
  userId: string;
  userDisplayName: string;
  userAvatar: string;
  text: string;
  createdAt: Timestamp;
}

export interface CreatePostInput {
  content: string;
  imageUrl?: string;
  videoUrl?: string;
  privacy?: 'public' | 'friends';
  isAnonymous?: boolean;
}

// ── CREATE ───────────────────────────────────────────

export const createPost = async (input: CreatePostInput): Promise<string> => {
  const user = auth.currentUser;
  if (!user) throw new Error('Not authenticated');

  const userDoc = await getDoc(doc(db, 'users', user.uid));
  const userData = userDoc.exists() ? userDoc.data() : {};

  const postData = {
    userId: user.uid,
    userDisplayName: input.isAnonymous ? 'Someone' : (userData.displayName || 'User'),
    userAvatar: input.isAnonymous ? '' : (userData.photoURL || ''),
    content: input.content.trim(),
    imageUrl: input.imageUrl || null,
    videoUrl: input.videoUrl || null,
    privacy: input.privacy || 'public',
    isAnonymous: input.isAnonymous || false,
    likes: 0,
    likedBy: [],
    commentCount: 0,
    vibeReactions: {},
    createdAt: serverTimestamp(),
  };

  const docRef = await addDoc(collection(db, 'posts'), postData);
  return docRef.id;
};

// ── READ ─────────────────────────────────────────────

export const getFeedPosts = async (limitCount = 20): Promise<Post[]> => {
  const q = query(
    collection(db, 'posts'),
    where('privacy', '==', 'public'),
    orderBy('createdAt', 'desc'),
    limit(limitCount)
  );

  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() } as Post));
};

export const getUserPosts = async (userId: string, limitCount = 20): Promise<Post[]> => {
  const q = query(
    collection(db, 'posts'),
    where('userId', '==', userId),
    orderBy('createdAt', 'desc'),
    limit(limitCount)
  );

  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() } as Post));
};

export const getPostById = async (postId: string): Promise<Post | null> => {
  const snap = await getDoc(doc(db, 'posts', postId));
  if (!snap.exists()) return null;
  return { id: snap.id, ...snap.data() } as Post;
};

// ── UPDATE ───────────────────────────────────────────

export const toggleLike = async (postId: string, isLiked: boolean): Promise<void> => {
  const user = auth.currentUser;
  if (!user) throw new Error('Not authenticated');

  const postRef = doc(db, 'posts', postId);
  
  if (isLiked) {
    await updateDoc(postRef, {
      likes: increment(-1),
      likedBy: arrayRemove(user.uid)
    });
  } else {
    await updateDoc(postRef, {
      likes: increment(1),
      likedBy: arrayUnion(user.uid)
    });
  }
};

export const addVibeReaction = async (postId: string, reaction: string): Promise<void> => {
  const postRef = doc(db, 'posts', postId);
  await updateDoc(postRef, {
    [`vibeReactions.${reaction}`]: increment(1),
  });
};

// ── DELETE ───────────────────────────────────────────

export const deletePost = async (postId: string): Promise<void> => {
  const user = auth.currentUser;
  if (!user) throw new Error('Not authenticated');

  const postRef = doc(db, 'posts', postId);
  const postSnap = await getDoc(postRef);
  
  if (!postSnap.exists()) throw new Error('Post not found');
  if (postSnap.data().userId !== user.uid) throw new Error('Not authorized');

  try {
    const commentsRef = collection(db, 'posts', postId, 'comments');
    const commentsSnap = await getDocs(commentsRef);
    const deletePromises = commentsSnap.docs.map(d => deleteDoc(d.ref));
    await Promise.all(deletePromises);
  } catch (e) {
    console.log('No comments to delete or error deleting comments:', e);
  }

  await deleteDoc(postRef);
};

// ── COMMENTS ─────────────────────────────────────────

export const getComments = async (postId: string): Promise<Comment[]> => {
  const q = query(
    collection(db, 'posts', postId, 'comments'),
    orderBy('createdAt', 'asc')
  );

  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() } as Comment));
};

export const addComment = async (postId: string, text: string): Promise<string> => {
  const user = auth.currentUser;
  if (!user) throw new Error('Not authenticated');

  const userDoc = await getDoc(doc(db, 'users', user.uid));
  const userData = userDoc.exists() ? userDoc.data() : {};

  const commentData = {
    postId,
    userId: user.uid,
    userDisplayName: userData.displayName || 'User',
    userAvatar: userData.photoURL || '',
    text: text.trim(),
    createdAt: serverTimestamp(),
  };

  const docRef = await addDoc(collection(db, 'posts', postId, 'comments'), commentData);

  await updateDoc(doc(db, 'posts', postId), {
    commentCount: increment(1),
  });

  return docRef.id;
};