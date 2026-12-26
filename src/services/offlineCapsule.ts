import type { OfflineCapsule, PendingSyncItem } from '../types/sentra';

const DB_NAME = 'sentra_offline_capsule_v1';
const DB_VERSION = 1;
const CAPSULE_STORE = 'capsules';
const SYNC_QUEUE_STORE = 'pending_sync';

function openCapsuleDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB is unavailable in this browser environment.'));
      return;
    }

    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(CAPSULE_STORE)) {
        const store = db.createObjectStore(CAPSULE_STORE, { keyPath: 'vehicle_id' });
        store.createIndex('opaque_token', 'opaque_token', { unique: false });
      }
      if (!db.objectStoreNames.contains(SYNC_QUEUE_STORE)) {
        db.createObjectStore(SYNC_QUEUE_STORE, { keyPath: 'client_event_id' });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('Failed to open IndexedDB.'));
  });
}

export async function saveOfflineCapsule(capsule: OfflineCapsule): Promise<void> {
  const db = await openCapsuleDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(CAPSULE_STORE, 'readwrite');
    tx.objectStore(CAPSULE_STORE).put(capsule);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error ?? new Error('Failed to cache emergency capsule.'));
  });
}

export async function getOfflineCapsuleByVehicle(vehicleId: string): Promise<OfflineCapsule | null> {
  try {
    const db = await openCapsuleDb();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(CAPSULE_STORE, 'readonly');
      const req = tx.objectStore(CAPSULE_STORE).get(vehicleId);
      req.onsuccess = () => resolve((req.result as OfflineCapsule | undefined) ?? null);
      req.onerror = () => reject(req.error);
    });
  } catch {
    return null;
  }
}

export async function getOfflineCapsuleByToken(token: string): Promise<OfflineCapsule | null> {
  try {
    const db = await openCapsuleDb();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(CAPSULE_STORE, 'readonly');
      const idx = tx.objectStore(CAPSULE_STORE).index('opaque_token');
      const req = idx.get(token);
      req.onsuccess = () => resolve((req.result as OfflineCapsule | undefined) ?? null);
      req.onerror = () => reject(req.error);
    });
  } catch {
    return null;
  }
}

export async function listOfflineCapsules(): Promise<OfflineCapsule[]> {
  try {
    const db = await openCapsuleDb();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(CAPSULE_STORE, 'readonly');
      const req = tx.objectStore(CAPSULE_STORE).getAll();
      req.onsuccess = () => resolve((req.result as OfflineCapsule[]) ?? []);
      req.onerror = () => reject(req.error);
    });
  } catch {
    return [];
  }
}

export async function deleteOfflineCapsule(vehicleId: string): Promise<void> {
  const db = await openCapsuleDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(CAPSULE_STORE, 'readwrite');
    tx.objectStore(CAPSULE_STORE).delete(vehicleId);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function enqueuePendingSync(item: PendingSyncItem): Promise<void> {
  const db = await openCapsuleDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(SYNC_QUEUE_STORE, 'readwrite');
    tx.objectStore(SYNC_QUEUE_STORE).put(item);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function listPendingSyncItems(): Promise<PendingSyncItem[]> {
  try {
    const db = await openCapsuleDb();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(SYNC_QUEUE_STORE, 'readonly');
      const req = tx.objectStore(SYNC_QUEUE_STORE).getAll();
      req.onsuccess = () => resolve((req.result as PendingSyncItem[]) ?? []);
      req.onerror = () => reject(req.error);
    });
  } catch {
    return [];
  }
}

export async function removePendingSyncItem(clientEventId: string): Promise<void> {
  const db = await openCapsuleDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(SYNC_QUEUE_STORE, 'readwrite');
    tx.objectStore(SYNC_QUEUE_STORE).delete(clientEventId);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function clearAllOfflineData(): Promise<void> {
  try {
    const db = await openCapsuleDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction([CAPSULE_STORE, SYNC_QUEUE_STORE], 'readwrite');
      tx.objectStore(CAPSULE_STORE).clear();
      tx.objectStore(SYNC_QUEUE_STORE).clear();
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // Ignore when IndexedDB is unavailable
  }
}
