import {
  addDoc,
  collection,
  getDocs,
  getFirestore,
  orderBy,
  query,
  serverTimestamp,
} from 'firebase/firestore';
import { getFirebaseApp } from './firebase';

function getDb() {
  const app = getFirebaseApp();
  return app ? getFirestore(app) : null;
}

/**
 * Persist a validated contact inquiry into Firestore (`contact_messages`).
 */
export async function saveContactMessage({ name, email, message }) {
  const db = getDb();
  if (!db) {
    throw new Error('Firebase database is not configured.');
  }

  const docRef = await addDoc(collection(db, 'contact_messages'), {
    name,
    email,
    message,
    source: 'website',
    createdAt: serverTimestamp(),
  });

  return docRef.id;
}

/**
 * Generic helper to read an ordered Firestore collection (e.g. seasonal_flavors, products).
 */
export async function fetchCollection(collectionName, orderField = 'order') {
  const db = getDb();
  if (!db) return [];
  const q = query(collection(db, collectionName), orderBy(orderField, 'asc'));
  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
}
