export interface SavedLocalRecording {
  lessonId: string;
  lessonTitle: string;
  mimeType: string;
  blob: Blob;
  durationSec: number;
  savedAt: number;
}

export interface SavedLocalRecordingMeta {
  lessonId: string;
  lessonTitle: string;
  mimeType: string;
  durationSec: number;
  savedAt: number;
}

const DB_NAME = 'escapeless-voice-journey-v1';
const STORE_NAME = 'recordings';
const MAX_SAVED_RECORDINGS = 60;

function openDb(): Promise<IDBDatabase | null> {
  if (typeof window === 'undefined' || !('indexedDB' in window)) {
    return Promise.resolve(null);
  }
  return new Promise((resolve) => {
    try {
      const req = window.indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME, { keyPath: 'lessonId' });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function saveLocalLessonRecording(
  entry: SavedLocalRecording
): Promise<boolean> {
  const db = await openDb();
  if (!db) return false;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      store.put(entry);

      // Keep storage bounded to the most recent MAX_SAVED_RECORDINGS lessons
      const allReq = store.getAll();
      allReq.onsuccess = () => {
        const all = (allReq.result as SavedLocalRecording[]) || [];
        if (all.length > MAX_SAVED_RECORDINGS) {
          all
            .sort((a, b) => a.savedAt - b.savedAt)
            .slice(0, all.length - MAX_SAVED_RECORDINGS)
            .forEach((old) => store.delete(old.lessonId));
        }
      };

      tx.oncomplete = () => {
        db.close();
        resolve(true);
      };
      tx.onerror = () => {
        db.close();
        resolve(false);
      };
    } catch {
      db.close();
      resolve(false);
    }
  });
}

export async function getLocalLessonRecording(
  lessonId: string
): Promise<SavedLocalRecording | null> {
  const db = await openDb();
  if (!db) return null;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).get(lessonId);
      req.onsuccess = () => {
        const res = (req.result as SavedLocalRecording | undefined) || null;
        db.close();
        resolve(res && res.blob && res.blob.size > 0 ? res : null);
      };
      req.onerror = () => {
        db.close();
        resolve(null);
      };
    } catch {
      db.close();
      resolve(null);
    }
  });
}

export async function listLocalLessonRecordings(): Promise<SavedLocalRecordingMeta[]> {
  const db = await openDb();
  if (!db) return [];
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).getAll();
      req.onsuccess = () => {
        const rows = ((req.result as SavedLocalRecording[]) || [])
          .filter((r) => r && r.lessonId && r.blob && r.blob.size > 0)
          .map(({ lessonId, lessonTitle, mimeType, durationSec, savedAt }) => ({
            lessonId,
            lessonTitle,
            mimeType,
            durationSec,
            savedAt,
          }))
          .sort((a, b) => b.savedAt - a.savedAt);
        db.close();
        resolve(rows);
      };
      req.onerror = () => {
        db.close();
        resolve([]);
      };
    } catch {
      db.close();
      resolve([]);
    }
  });
}

export async function deleteLocalLessonRecording(lessonId: string): Promise<void> {
  const db = await openDb();
  if (!db) return;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(lessonId);
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        resolve();
      };
    } catch {
      db.close();
      resolve();
    }
  });
}
