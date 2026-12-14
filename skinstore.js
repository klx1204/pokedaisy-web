// Imported Delta skins, kept in IndexedDB (the bytes, by id), so a reload keeps them.
const DB = 'pd-skins', STORE = 'skins';

function open() {
  return new Promise((resolve, reject) => {
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => {
      if (!r.result.objectStoreNames.contains(STORE)) r.result.createObjectStore(STORE, { keyPath: 'id' });
    };
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => reject(r.error);
  });
}

async function tx(mode, fn) {
  const db = await open();
  return new Promise((resolve, reject) => {
    const t = db.transaction(STORE, mode);
    const s = t.objectStore(STORE);
    let out;
    try { out = fn(s); } catch (e) { reject(e); return; }
    t.oncomplete = () => resolve(out);
    t.onerror = () => reject(t.error);
  });
}

export async function putSkin(id, name, bytes) {
  await tx('readwrite', s => s.put({ id, name, bytes: bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) }));
}

export async function listSkins() {
  const db = await open();
  return new Promise((resolve, reject) => {
    const out = [];
    const t = db.transaction(STORE, 'readonly');
    const req = t.objectStore(STORE).openCursor();
    req.onsuccess = () => {
      const c = req.result;
      if (!c) { resolve(out); return; }
      out.push({ id: c.value.id, name: c.value.name, size: c.value.bytes.byteLength });
      c.continue();
    };
    req.onerror = () => reject(req.error);
  });
}

export async function getSkin(id) {
  const db = await open();
  return new Promise((resolve, reject) => {
    const req = db.transaction(STORE, 'readonly').objectStore(STORE).get(id);
    req.onsuccess = () => resolve(req.result ? { ...req.result, bytes: new Uint8Array(req.result.bytes) } : null);
    req.onerror = () => reject(req.error);
  });
}

export async function deleteSkin(id) {
  await tx('readwrite', s => s.delete(id));
}
