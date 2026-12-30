import {
  auth,
  db,
  OperationType,
  handleFirestoreError,
  signInWithGoogle as fbSignInWithGoogle,
  signOutUser as fbSignOutUser,
  onAuthStateChanged,
  collection,
  doc,
  query,
  where,
  onSnapshot,
  setDoc,
  updateDoc,
  deleteDoc,
  addDoc,
} from './firebase.js';
import { supabaseBackend, isSupabaseConfigured } from './supabase-backend.js';

const firebaseBackend = {
  kind: 'firebase',
  supportsPasswordAuth: false,
  supportsGoogleAuth: true,
  isConfigured: true,

  getCurrentUser() {
    const u = auth.currentUser;
    if (!u) return null;
    return { uid: u.uid, email: u.email || '', displayName: u.email || u.displayName || '家庭账号' };
  },

  formatAccountLabel(user) {
    return user?.email || user?.displayName || '家庭账号';
  },

  generateId() {
    return doc(collection(db, 'profiles')).id;
  },

  onAuthChange(cb) {
    return onAuthStateChanged(auth, (u) => {
      if (!u) cb(null);
      else cb({ uid: u.uid, email: u.email || '', displayName: u.email || u.displayName || '家庭账号' });
    });
  },

  async signUpWithPassword() {
    throw new Error('当前环境仅支持 Google 登录');
  },

  async signInWithPassword() {
    throw new Error('当前环境仅支持 Google 登录');
  },

  async signInWithGoogle() {
    return fbSignInWithGoogle();
  },

  async signOut() {
    return fbSignOutUser();
  },

  subscribeUserData(user, { onProfiles, onWordbooks, onMistakes }) {
    const qProfiles = query(collection(db, 'profiles'), where('ownerId', '==', user.uid));
    const u1 = onSnapshot(
      qProfiles,
      (snap) => {
        const list = snap.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .sort((a, b) => String(a.createdAt || '').localeCompare(String(b.createdAt || '')));
        onProfiles(list);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'profiles')
    );

    const qWordbooks = query(collection(db, 'wordbooks'), where('ownerId', '==', user.uid));
    const u2 = onSnapshot(
      qWordbooks,
      (snap) => {
        const list = snap.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .sort((a, b) => String(b.updatedAt || '').localeCompare(String(a.updatedAt || '')));
        onWordbooks(list);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'wordbooks')
    );

    const qMistakes = query(collection(db, 'mistakes'), where('ownerId', '==', user.uid));
    const u3 = onSnapshot(
      qMistakes,
      (snap) => {
        const list = snap.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .sort((a, b) => (b.wrongCount || 0) - (a.wrongCount || 0));
        onMistakes(list);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'mistakes')
    );

    return () => {
      u1();
      u2();
      u3();
    };
  },

  async createProfile(id, payload) {
    try {
      await setDoc(doc(db, 'profiles', id), payload);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `profiles/${id}`);
    }
  },

  async updateProfile(id, updates) {
    try {
      await updateDoc(doc(db, 'profiles', id), updates);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `profiles/${id}`);
    }
  },

  async deleteProfile(id) {
    try {
      await deleteDoc(doc(db, 'profiles', id));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `profiles/${id}`);
    }
  },

  async createWordbook(payload) {
    try {
      const ref = await addDoc(collection(db, 'wordbooks'), payload);
      return ref.id;
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'wordbooks');
    }
  },

  async updateWordbook(id, payload) {
    try {
      await updateDoc(doc(db, 'wordbooks', id), payload);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `wordbooks/${id}`);
    }
  },

  async deleteWordbook(id) {
    try {
      await deleteDoc(doc(db, 'wordbooks', id));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `wordbooks/${id}`);
    }
  },

  async upsertMistake(id, payload) {
    try {
      await setDoc(doc(db, 'mistakes', id), payload);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `mistakes/${id}`);
    }
  },

  async updateMistake(id, updates) {
    try {
      await updateDoc(doc(db, 'mistakes', id), updates);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `mistakes/${id}`);
    }
  },

  async deleteMistake(id) {
    try {
      await deleteDoc(doc(db, 'mistakes', id));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `mistakes/${id}`);
    }
  },
};

const preferSupabase =
  import.meta.env.VITE_BACKEND === 'supabase' ||
  (import.meta.env.VITE_BACKEND !== 'firebase' && isSupabaseConfigured);

export const backend = preferSupabase ? supabaseBackend : firebaseBackend;
