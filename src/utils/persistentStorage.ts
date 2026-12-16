import {
  SchoolInfo,
  ScheduleConfig,
  Teacher,
  Subject,
  ClassGroup,
  TeacherAssignment,
  ScheduleItem,
  DutyAssignment,
  DutyJournalEntry,
  Substitution,
  AdditionalDuty
} from '../types';

export interface AppBackupPayload {
  version: string;
  timestamp: string;
  schoolInfo: SchoolInfo;
  scheduleConfig: ScheduleConfig;
  teachers: Teacher[];
  subjects: Subject[];
  classes: ClassGroup[];
  assignments: TeacherAssignment[];
  schedule: ScheduleItem[];
  dutyAssignments: DutyAssignment[];
  dutyJournals: DutyJournalEntry[];
  substitutions: Substitution[];
  additionalDuties?: AdditionalDuty[];
}

export interface StorageSnapshotMeta {
  id: string;
  timestamp: string;
  note: string;
  stats: {
    teacherCount: number;
    subjectCount: number;
    classCount: number;
    assignmentCount: number;
    scheduleCount: number;
    dutyCount: number;
    additionalDutyCount?: number;
  };
}

export interface StorageSnapshot extends StorageSnapshotMeta {
  payload: AppBackupPayload;
}

const DB_NAME = 'PerangkatKurikulumVault';
const DB_VERSION = 1;
const STORE_MIRROR = 'state_mirror';
const STORE_SNAPSHOTS = 'snapshots';
const MAX_SNAPSHOTS = 25;

/**
 * Initialize IndexedDB database for persistent vault
 */
function openVaultDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !window.indexedDB) {
      reject(new Error('IndexedDB tidak didukung oleh lingkungan browser ini.'));
      return;
    }

    const request = window.indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = event => {
      const db = (event.target as IDBOpenDBRequest).result;
      if (!db.objectStoreNames.contains(STORE_MIRROR)) {
        db.createObjectStore(STORE_MIRROR);
      }
      if (!db.objectStoreNames.contains(STORE_SNAPSHOTS)) {
        const store = db.createObjectStore(STORE_SNAPSHOTS, { keyPath: 'id' });
        store.createIndex('timestamp', 'timestamp', { unique: false });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

/**
 * Save current active state to IndexedDB mirror store
 */
export async function saveStateToIndexedDB(payload: AppBackupPayload): Promise<void> {
  try {
    const db = await openVaultDB();
    const tx = db.transaction(STORE_MIRROR, 'readwrite');
    const store = tx.objectStore(STORE_MIRROR);
    store.put(payload, 'latest');
    return new Promise((resolve, reject) => {
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch (err) {
    console.warn('Gagal menyimpan mirror ke IndexedDB:', err);
  }
}

/**
 * Load latest state from IndexedDB mirror store (used if localStorage is lost)
 */
export async function loadStateFromIndexedDB(): Promise<AppBackupPayload | null> {
  try {
    const db = await openVaultDB();
    const tx = db.transaction(STORE_MIRROR, 'readonly');
    const store = tx.objectStore(STORE_MIRROR);
    const request = store.get('latest');
    return new Promise((resolve, reject) => {
      request.onsuccess = () => resolve(request.result || null);
      request.onerror = () => reject(request.error);
    });
  } catch (err) {
    console.warn('Gagal membaca mirror dari IndexedDB:', err);
    return null;
  }
}

/**
 * Save a snapshot into IndexedDB vault with automatic pruning of old snapshots
 */
export async function createSnapshotInVault(
  payload: AppBackupPayload,
  note: string = 'Pencadangan Otomatis'
): Promise<StorageSnapshotMeta> {
  const meta: StorageSnapshotMeta = {
    id: 'snap_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7),
    timestamp: new Date().toISOString(),
    note,
    stats: {
      teacherCount: payload.teachers.length,
      subjectCount: payload.subjects.length,
      classCount: payload.classes.length,
      assignmentCount: payload.assignments.length,
      scheduleCount: payload.schedule.length,
      dutyCount: payload.dutyAssignments?.length || 0,
      additionalDutyCount: payload.additionalDuties?.length || 0
    }
  };

  const fullSnapshot: StorageSnapshot = {
    ...meta,
    payload
  };

  try {
    const db = await openVaultDB();
    const tx = db.transaction(STORE_SNAPSHOTS, 'readwrite');
    const store = tx.objectStore(STORE_SNAPSHOTS);
    store.put(fullSnapshot);

    // Prune old snapshots if exceeding MAX_SNAPSHOTS
    const getAllReq = store.getAll();
    getAllReq.onsuccess = () => {
      const all: StorageSnapshot[] = getAllReq.result || [];
      if (all.length > MAX_SNAPSHOTS) {
        all.sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
        const toDelete = all.slice(0, all.length - MAX_SNAPSHOTS);
        toDelete.forEach(item => {
          store.delete(item.id);
        });
      }
    };

    await new Promise((resolve, reject) => {
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => reject(tx.error);
    });
  } catch (err) {
    console.warn('Gagal menyimpan snapshot ke vault:', err);
  }

  return meta;
}

/**
 * List all saved snapshots metadata (sorted newest first)
 */
export async function getVaultSnapshots(): Promise<StorageSnapshotMeta[]> {
  try {
    const db = await openVaultDB();
    const tx = db.transaction(STORE_SNAPSHOTS, 'readonly');
    const store = tx.objectStore(STORE_SNAPSHOTS);
    const request = store.getAll();

    return new Promise((resolve, reject) => {
      request.onsuccess = () => {
        const list: StorageSnapshot[] = request.result || [];
        const sorted = list
          .map(s => ({
            id: s.id,
            timestamp: s.timestamp,
            note: s.note,
            stats: s.stats
          }))
          .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
        resolve(sorted);
      };
      request.onerror = () => reject(request.error);
    });
  } catch (err) {
    console.warn('Gagal membaca daftar snapshot vault:', err);
    return [];
  }
}

/**
 * Get full payload of a specific snapshot for restoration
 */
export async function getSnapshotPayloadById(id: string): Promise<AppBackupPayload | null> {
  try {
    const db = await openVaultDB();
    const tx = db.transaction(STORE_SNAPSHOTS, 'readonly');
    const store = tx.objectStore(STORE_SNAPSHOTS);
    const request = store.get(id);

    return new Promise((resolve, reject) => {
      request.onsuccess = () => {
        const item: StorageSnapshot = request.result;
        resolve(item?.payload || null);
      };
      request.onerror = () => reject(request.error);
    });
  } catch (err) {
    console.warn('Gagal membaca payload snapshot:', err);
    return null;
  }
}

/**
 * Delete a specific snapshot from vault
 */
export async function deleteSnapshotFromVault(id: string): Promise<void> {
  try {
    const db = await openVaultDB();
    const tx = db.transaction(STORE_SNAPSHOTS, 'readwrite');
    const store = tx.objectStore(STORE_SNAPSHOTS);
    store.delete(id);
    return new Promise((resolve, reject) => {
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch (err) {
    console.warn('Gagal menghapus snapshot:', err);
  }
}

/**
 * Request persistent browser storage to protect data from browser disk cleanup
 */
export async function requestBrowserPersistence(): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.storage && navigator.storage.persist) {
    try {
      const isPersisted = await navigator.storage.persist();
      return isPersisted;
    } catch (e) {
      console.warn('Gagal meminta penyimpanan persisten browser:', e);
      return false;
    }
  }
  return false;
}

/**
 * Check if persistent browser storage is already granted
 */
export async function checkBrowserPersistence(): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.storage && navigator.storage.persisted) {
    try {
      return await navigator.storage.persisted();
    } catch (e) {
      return false;
    }
  }
  return false;
}

/**
 * Download complete offline JSON backup file
 */
export function downloadBackupJsonFile(payload: AppBackupPayload, customName?: string) {
  const dateStr = new Date().toISOString().split('T')[0];
  const schoolClean = (payload.schoolInfo?.name || 'Sekolah').replace(/[^a-zA-Z0-9_-]/g, '_');
  const filename = customName || `Cadangan_PerangkatKurikulum_${schoolClean}_${dateStr}.json`;

  const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(payload, null, 2));
  const a = document.createElement('a');
  a.setAttribute('href', dataStr);
  a.setAttribute('download', filename);
  document.body.appendChild(a);
  a.click();
  a.remove();
}
