/* ==========================================================================
   CampusConnect Client-Side Storage (IndexedDB Uploads + LocalState)
   ========================================================================== */

window.CampusStorage = (function () {
  const DB_NAME = "CampusConnectDB";
  const DB_VERSION = 1;
  const STORE_NAME = "uploads";
  const FALLBACK_KEY = "campusconnect_uploads_meta_v1";
  const STATE_KEY = "campusconnect_workspace_state_v1";

  let dbPromise = null;

  function slugifyCollege(name) {
    const cleaned = String(name || "")
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
    return cleaned || "nit-trichy";
  }

  function getDefaultState() {
    return {
      activeCollegeId: "nit-trichy",
      studentProfile: null,
      customColleges: [],
      savedResourceIds: [],
      helpfulThreadIds: [],
      customThreads: [],
      threadReplies: {},
      chatMessages: {},
      alumniConnections: {},
      customAlumni: [],
    };
  }

  function getState() {
    try {
      const raw = window.localStorage.getItem(STATE_KEY);
      if (!raw) return getDefaultState();
      const parsed = JSON.parse(raw);
      return { ...getDefaultState(), ...(parsed && typeof parsed === "object" ? parsed : {}) };
    } catch {
      return getDefaultState();
    }
  }

  function saveState(nextOrPatch) {
    try {
      const current = getState();
      const updated =
        typeof nextOrPatch === "function"
          ? nextOrPatch(current)
          : { ...current, ...nextOrPatch };
      window.localStorage.setItem(STATE_KEY, JSON.stringify(updated));
      return updated;
    } catch {
      return getState();
    }
  }

  function openDB() {
    if (dbPromise) return dbPromise;

    dbPromise = new Promise((resolve, reject) => {
      if (!("indexedDB" in window)) {
        reject(new Error("IndexedDB not supported"));
        return;
      }

      const request = window.indexedDB.open(DB_NAME, DB_VERSION);

      request.onupgradeneeded = (event) => {
        const db = event.target.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          const store = db.createObjectStore(STORE_NAME, { keyPath: "id" });
          store.createIndex("createdAt", "createdAt", { unique: false });
          store.createIndex("uploadType", "uploadType", { unique: false });
        }
      };

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error || new Error("Failed to open IndexedDB"));
    });

    return dbPromise;
  }

  function readFallback() {
    try {
      const raw = window.localStorage.getItem(FALLBACK_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function writeFallback(items) {
    try {
      const stripped = items.map(({ fileBlob, ...meta }) => meta);
      window.localStorage.setItem(FALLBACK_KEY, JSON.stringify(stripped));
    } catch {
      // Ignore storage quota errors in fallback mode
    }
  }

  async function getAllUploads() {
    try {
      const db = await openDB();
      return await new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, "readonly");
        const store = tx.objectStore(STORE_NAME);
        const req = store.getAll();
        req.onsuccess = () => {
          const rows = Array.isArray(req.result) ? req.result : [];
          rows.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
          resolve(rows);
        };
        req.onerror = () => reject(req.error);
      });
    } catch {
      const rows = readFallback();
      rows.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
      return rows;
    }
  }

  async function saveUpload(record) {
    try {
      const db = await openDB();
      await new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, "readwrite");
        const store = tx.objectStore(STORE_NAME);
        const req = store.put(record);
        req.onsuccess = () => resolve();
        req.onerror = () => reject(req.error);
      });
      return record;
    } catch {
      const current = readFallback();
      current.unshift(record);
      writeFallback(current);
      return record;
    }
  }

  async function deleteUpload(id) {
    try {
      const db = await openDB();
      await new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, "readwrite");
        const store = tx.objectStore(STORE_NAME);
        const req = store.delete(id);
        req.onsuccess = () => resolve();
        req.onerror = () => reject(req.error);
      });
    } catch {
      const current = readFallback().filter((item) => item.id !== id);
      writeFallback(current);
    }
  }

  function formatFileSize(bytes) {
    if (!Number.isFinite(bytes) || bytes <= 0) return "0 KB";
    if (bytes < 1024) return `${bytes} B`;
    const kb = bytes / 1024;
    if (kb < 1024) return `${Math.round(kb)} KB`;
    return `${(kb / 1024).toFixed(1)} MB`;
  }

  return {
    slugifyCollege,
    getState,
    saveState,
    getAllUploads,
    saveUpload,
    deleteUpload,
    formatFileSize,
  };
})();
