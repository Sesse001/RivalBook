import { getDocs, query, where, collection, doc, deleteDoc, writeBatch } from 'firebase/firestore';
import { deleteUser } from 'firebase/auth';
import { auth, db } from '../firebase/config';

export async function deleteAccount() {
  const currentUser = auth.currentUser;
  if (!currentUser) return { ok: false, error: 'Not signed in' };

  const uid = currentUser.uid;

  try {
    // 1. Find all user's posts
    const postsQuery = query(collection(db, 'posts'), where('userId', '==', uid));
    const postsSnap = await getDocs(postsQuery);

    // 2. Delete all comments on those posts, then delete the posts
    for (const postDoc of postsSnap.docs) {
      const commentsSnap = await getDocs(collection(db, 'posts', postDoc.id, 'comments'));
      const batch = writeBatch(db);
      commentsSnap.docs.forEach(c => batch.delete(c.ref));
      await batch.commit();

      await deleteDoc(postDoc.ref);
    }

    // 3. Delete user profile document
    await deleteDoc(doc(db, 'users', uid));

    // 4. Delete Firebase Auth user
    await deleteUser(currentUser);

    return { ok: true };
  } catch (error: any) {
    if (error.code === 'auth/requires-recent-login') {
      return { ok: false, error: 'Please sign in again to delete your account.', requiresReauth: true };
    }
    return { ok: false, error: error.message || 'Could not delete account' };
  }
}