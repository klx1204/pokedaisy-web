// The browser's save library. One IndexedDB database holds every ROM's save
// versions and the last-session fingerprint; the state snapshots stay in the
// existing `states` store in player.html.
const DB_NAME = 'pokedaisy-save-library';
const DB_VERSION = 1;
const SAVES = 'saves';
const META = 'meta';

function openDb() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(SAVES)) {
        const s = db.createObjectStore(SAVES, { keyPath: 'id' });
        s.createIndex('crc', 'crc', { unique: false });
      }
      if (!db.objectStoreNames.contains(META)) db.createObjectStore(META, { keyPath: 'key' });
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

function request(req) {
  return new Promise((resolve, reject) => {
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

function txDone(tx) {
  return new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error || new Error('transaction aborted'));
  });
}

/** SHA-256 (first 16 hex chars) where the page is a secure context, FNV-1a otherwise. */
export async function hashBytes(bytes) {
  const u8 = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    try {
      const d = await crypto.subtle.digest('SHA-256', u8);
      return [...new Uint8Array(d)].map(b => b.toString(16).padStart(2, '0')).join('').slice(0, 16);
    } catch (e) { /* fall through */ }
  }
  let h = 0x811c9dc5;
  for (let i = 0; i < u8.length; i++) { h ^= u8[i]; h = Math.imul(h, 0x01000193); }
  return (h >>> 0).toString(16).padStart(8, '0');
}

export const AUTO_BACKUP_KEEP = 3;

export async function putSave({ crc, bytes, game, label, auto = false, keep = AUTO_BACKUP_KEEP }) {
  const u8 = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  const rec = {
    id: String(crc) + ':' + Date.now().toString(36) + ':' + Math.random().toString(36).slice(2, 7),
    crc: String(crc), at: Date.now(), size: u8.length, hash: await hashBytes(u8),
    game: game || '', label: label || '', auto: !!auto, bytes: u8,
  };
  const db = await openDb();
  const tx = db.transaction(SAVES, 'readwrite');
  tx.objectStore(SAVES).put(rec);
  await txDone(tx);
  db.close();
  await trimSaves(crc, keep);
  return rec;
}

export async function listSaves(crc) {
  const db = await openDb();
  const tx = db.transaction(SAVES, 'readonly');
  const out = await request(tx.objectStore(SAVES).index('crc').getAll(String(crc)));
  db.close();
  return (out || []).sort((a, b) => b.at - a.at);
}

/** Every save backup across all games, newest first (the entry screen's save library). */
export async function listAllSaves() {
  const db = await openDb();
  const tx = db.transaction(SAVES, 'readonly');
  const out = await request(tx.objectStore(SAVES).getAll());
  db.close();
  return (out || []).sort((a, b) => b.at - a.at);
}

export async function latestSave(crc) {
  const list = await listSaves(crc);
  return list[0] || null;
}

export async function getSave(id) {
  const db = await openDb();
  const tx = db.transaction(SAVES, 'readonly');
  const rec = await request(tx.objectStore(SAVES).get(id));
  db.close();
  return rec || null;
}

export async function deleteSave(id) {
  const db = await openDb();
  const tx = db.transaction(SAVES, 'readwrite');
  tx.objectStore(SAVES).delete(id);
  await txDone(tx);
  db.close();
}

/** Automatic backups and the player's own saves are kept apart: manual / imported records are never trimmed. */
export function isAutoSave(rec) {
  return !!(rec && (rec.auto || rec.label === 'auto'));
}

/** Splits a newest-first list into the player's own saves (manual / import) and automatic backups. */
export function splitSaves(list) {
  const arr = Array.isArray(list) ? list : [];
  return { manual: arr.filter((r) => !isAutoSave(r)), autos: arr.filter(isAutoSave) };
}

/** Which records trimSaves deletes: only automatic backups past `keep`; manual / imported stay. */
export function trimIds(list, keep = AUTO_BACKUP_KEEP) {
  const { autos } = splitSaves(list);
  const k = Math.max(1, Number(keep) || AUTO_BACKUP_KEEP);
  return autos.length > k ? autos.slice(k).map((r) => r.id) : [];
}

export async function trimSaves(crc, keep = AUTO_BACKUP_KEEP) {
  const list = await listSaves(crc);
  const ids = trimIds(list, keep);
  if (!ids.length) return;
  const db = await openDb();
  const tx = db.transaction(SAVES, 'readwrite');
  const store = tx.objectStore(SAVES);
  for (const id of ids) store.delete(id);
  await txDone(tx);
  db.close();
}

export async function getMeta(key) {
  const db = await openDb();
  const tx = db.transaction(META, 'readonly');
  const rec = await request(tx.objectStore(META).get(key));
  db.close();
  return rec ? rec.value : null;
}

export async function putMeta(key, value) {
  const db = await openDb();
  const tx = db.transaction(META, 'readwrite');
  tx.objectStore(META).put({ key, value });
  await txDone(tx);
  db.close();
}

export async function deleteMeta(key) {
  const db = await openDb();
  const tx = db.transaction(META, 'readwrite');
  tx.objectStore(META).delete(key);
  await txDone(tx);
  db.close();
}
