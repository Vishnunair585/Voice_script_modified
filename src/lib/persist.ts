/**
 * Power-failure-safe key/value storage.
 *
 * localStorage alone is not enough: the browser writes it to disk lazily, so the
 * last seconds of work can vanish when the device loses power. Every record is
 * therefore also committed to IndexedDB with `durability: "strict"`, which asks the
 * browser to flush to disk before reporting success. On load, the copy with the
 * highest revision wins. A revision counter is used instead of the clock, because
 * the system clock can be wrong after a power loss.
 */
interface DurableRecord<T = unknown> {
  rev: number;
  data: T | null;
}

const DB_NAME = "voicescript";
const STORE = "records";
const MIRROR_PREFIX = "voicescript_durable:";

let dbPromise: Promise<IDBDatabase> | null = null;
const revisions = new Map<string, number>();
const pending = new Map<string, DurableRecord>();
const inFlight = new Map<string, Promise<boolean>>();

function openDb(): Promise<IDBDatabase> {
  if (!dbPromise) {
    dbPromise = new Promise<IDBDatabase>((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => req.result.createObjectStore(STORE);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    }).catch((err) => {
      dbPromise = null;
      throw err;
    });
  }
  return dbPromise;
}

async function writeToDisk(key: string, record: DurableRecord): Promise<void> {
  const db = await openDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE, "readwrite", { durability: "strict" });
    tx.objectStore(STORE).put(record, key);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error);
  });
}

async function readFromDisk(key: string): Promise<DurableRecord | null> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const req = db.transaction(STORE, "readonly").objectStore(STORE).get(key);
    req.onsuccess = () => resolve((req.result as DurableRecord) ?? null);
    req.onerror = () => reject(req.error);
  });
}

/**
 * Saves a value (null erases it). Resolves true once it is committed to disk.
 * Rapid successive saves of one key are coalesced: only the newest is written.
 */
export function saveDurable(key: string, data: unknown): Promise<boolean> {
  const rev = (revisions.get(key) ?? 0) + 1;
  revisions.set(key, rev);
  const record: DurableRecord = { rev, data: data ?? null };

  try {
    localStorage.setItem(MIRROR_PREFIX + key, JSON.stringify(record));
  } catch (err) {
    console.warn("localStorage mirror failed:", err);
  }

  pending.set(key, record);
  let writer = inFlight.get(key);
  if (!writer) {
    writer = (async () => {
      let ok = true;
      while (pending.has(key)) {
        const next = pending.get(key)!;
        pending.delete(key);
        try {
          await writeToDisk(key, next);
          ok = true;
        } catch (err) {
          console.error("Durable save failed:", err);
          ok = false;
        }
      }
      inFlight.delete(key);
      return ok;
    })();
    inFlight.set(key, writer);
  }
  return writer;
}

/** Returns undefined if the key was never saved, null if it was erased. */
export async function loadDurable<T>(key: string): Promise<T | null | undefined> {
  let disk: DurableRecord | null = null;
  let mirror: DurableRecord | null = null;
  try {
    disk = await readFromDisk(key);
  } catch (err) {
    console.error("Could not read IndexedDB:", err);
  }
  try {
    mirror = JSON.parse(localStorage.getItem(MIRROR_PREFIX + key) || "null");
  } catch {
    // A half-written mirror is ignored; the IndexedDB copy is used.
  }
  const newest = (mirror?.rev ?? 0) > (disk?.rev ?? 0) ? mirror : disk;
  if (!newest) return undefined;
  revisions.set(key, newest.rev);
  return newest.data as T | null;
}

/** Asks the browser never to evict this data when disk space runs low. */
export function requestPersistentStorage(): void {
  navigator.storage?.persist?.().catch(() => {});
}
