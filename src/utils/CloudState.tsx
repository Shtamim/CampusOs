import {
  doc, getDoc, setDoc, deleteDoc, onSnapshot, Unsubscribe,
} from "firebase/firestore";
import { db } from "../firebase";

// One document per user: users/{uid}/data/appState
const ref = (uid: string) => {
  if (!db) throw new Error("Firestore not initialized");
  return doc(db, "users", uid, "data", "appState");
};

// Stored as a JSON string: avoids Firestore errors on `undefined` values
// and nested arrays. Limit: ~1 MiB per document.
export async function loadCloudState<T>(uid: string): Promise<T | null> {
  const snap = await getDoc(ref(uid));
  return snap.exists() ? (JSON.parse(snap.data().json) as T) : null;
}

export async function saveCloudState<T>(uid: string, state: T): Promise<void> {
  await setDoc(ref(uid), { json: JSON.stringify(state), updatedAt: Date.now() });
}

export async function resetCloudState(uid: string): Promise<void> {
  await deleteDoc(ref(uid));
}

// Live updates from other devices. Ignores echoes of our own pending writes.
export function subscribeCloudState<T>(
  uid: string,
  onChange: (state: T | null) => void,
  onError?: (e: Error) => void
): Unsubscribe {
  return onSnapshot(
    ref(uid),
    (snap) => {
      if (snap.metadata.hasPendingWrites) return;
      onChange(snap.exists() ? (JSON.parse(snap.data().json) as T) : null);
    },
    (e) => onError?.(e)
  );
}