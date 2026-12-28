import type {
  CustomEquipmentDef,
  Locale,
  SavedProject,
  SceneSnapshot,
} from '../types/scene';

const DB_NAME = 'labsihub_db';
const DB_VERSION = 1;
const STORE_PROJECTS = 'projects';
const STORE_CUSTOM = 'customEquipment';
const STORE_META = 'meta';

export const LEGACY_WORKSPACE_KEY = 'labsihub_v1_workspace';
export const LEGACY_THEME_KEY = 'labsihub_theme';
export const LEGACY_LOCALE_KEY = 'labsihub_locale';

interface LegacyPersistedWorkspace {
  projectName?: string;
  scene?: Partial<SceneSnapshot>;
  customEquipment?: CustomEquipmentDef[];
}

export interface StorageBootstrapResult {
  projects: SavedProject[];
  activeProject: SavedProject;
  customEquipment: CustomEquipmentDef[];
  migratedFromLegacy: boolean;
  theme?: 'light' | 'dark';
  locale?: Locale;
}

export function isIndexedDbAvailable(): boolean {
  return typeof indexedDB !== 'undefined';
}

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_PROJECTS)) {
        db.createObjectStore(STORE_PROJECTS, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORE_CUSTOM)) {
        db.createObjectStore(STORE_CUSTOM, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORE_META)) {
        db.createObjectStore(STORE_META, { keyPath: 'key' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error('No se pudo abrir IndexedDB.'));
  });
}

function reqToPromise<T>(req: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error('Error en operación IndexedDB.'));
  });
}

function txDone(tx: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error ?? new Error('Error en transacción IndexedDB.'));
    tx.onabort = () => reject(tx.error ?? new Error('Transacción IndexedDB abortada.'));
  });
}

function normalizeScene(raw?: Partial<SceneSnapshot>): SceneSnapshot {
  return {
    nodes: Array.isArray(raw?.nodes) ? raw.nodes : [],
    connections: Array.isArray(raw?.connections) ? raw.connections : [],
    annotations: Array.isArray(raw?.annotations) ? raw.annotations : [],
  };
}

export function sortProjectsByUpdated(projects: SavedProject[]): SavedProject[] {
  return [...projects].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export function readLegacyLocalStorage(): {
  projectName: string;
  scene: SceneSnapshot;
  customEquipment: CustomEquipmentDef[];
} | null {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null;
    const raw = window.localStorage.getItem(LEGACY_WORKSPACE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as LegacyPersistedWorkspace;
    if (!parsed.scene) return null;
    return {
      projectName: parsed.projectName?.trim() || 'Montaje sin título',
      scene: normalizeScene(parsed.scene),
      customEquipment: Array.isArray(parsed.customEquipment) ? parsed.customEquipment : [],
    };
  } catch {
    return null;
  }
}

export function createEmptyProject(name: string, id?: string): SavedProject {
  const now = new Date().toISOString();
  return {
    id: id ?? `proj_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`,
    name,
    createdAt: now,
    updatedAt: now,
    scene: { nodes: [], connections: [], annotations: [] },
  };
}

export async function getMetaValue<T>(key: string): Promise<T | undefined> {
  if (!isIndexedDbAvailable()) return undefined;
  try {
    const db = await openDatabase();
    const tx = db.transaction(STORE_META, 'readonly');
    const rec = await reqToPromise<{ key: string; value: T } | undefined>(
      tx.objectStore(STORE_META).get(key),
    );
    db.close();
    return rec?.value;
  } catch {
    return undefined;
  }
}

export async function setMetaValue(key: string, value: unknown): Promise<void> {
  if (!isIndexedDbAvailable()) return;
  try {
    const db = await openDatabase();
    const tx = db.transaction(STORE_META, 'readwrite');
    tx.objectStore(STORE_META).put({ key, value });
    await txDone(tx);
    db.close();
  } catch {
    // Ignore storage errors in restricted environments
  }
}

export async function saveProjectToDb(project: SavedProject): Promise<void> {
  if (!isIndexedDbAvailable()) return;
  try {
    const db = await openDatabase();
    const tx = db.transaction(STORE_PROJECTS, 'readwrite');
    tx.objectStore(STORE_PROJECTS).put(project);
    await txDone(tx);
    db.close();
  } catch {
    // Ignore storage errors in restricted environments
  }
}

export async function deleteProjectFromDb(id: string): Promise<void> {
  if (!isIndexedDbAvailable()) return;
  try {
    const db = await openDatabase();
    const tx = db.transaction(STORE_PROJECTS, 'readwrite');
    tx.objectStore(STORE_PROJECTS).delete(id);
    await txDone(tx);
    db.close();
  } catch {
    // Ignore storage errors
  }
}

export async function saveCustomEquipmentToDb(items: CustomEquipmentDef[]): Promise<void> {
  if (!isIndexedDbAvailable()) return;
  try {
    const db = await openDatabase();
    const tx = db.transaction(STORE_CUSTOM, 'readwrite');
    const store = tx.objectStore(STORE_CUSTOM);
    store.clear();
    for (const item of items) {
      store.put(item);
    }
    await txDone(tx);
    db.close();
  } catch {
    // Ignore storage errors
  }
}

/**
 * Initializes IndexedDB storage and automatically migrates any existing
 * legacy localStorage workspace (`labsihub_v1_workspace`) on first launch.
 */
export async function bootstrapStorage(
  defaultProjectName: string,
): Promise<StorageBootstrapResult> {
  if (!isIndexedDbAvailable()) {
    const legacy = readLegacyLocalStorage();
    const project = createEmptyProject(legacy?.projectName || defaultProjectName);
    if (legacy) project.scene = legacy.scene;
    return {
      projects: [project],
      activeProject: project,
      customEquipment: legacy?.customEquipment ?? [],
      migratedFromLegacy: Boolean(legacy),
    };
  }

  const db = await openDatabase();
  try {
    const readTx = db.transaction([STORE_PROJECTS, STORE_CUSTOM, STORE_META], 'readonly');
    const [rawProjects, rawCustom, activeIdRec, migratedRec, themeRec, localeRec] =
      await Promise.all([
        reqToPromise<SavedProject[]>(readTx.objectStore(STORE_PROJECTS).getAll()),
        reqToPromise<CustomEquipmentDef[]>(readTx.objectStore(STORE_CUSTOM).getAll()),
        reqToPromise<{ key: string; value: string } | undefined>(
          readTx.objectStore(STORE_META).get('activeProjectId'),
        ),
        reqToPromise<{ key: string; value: boolean } | undefined>(
          readTx.objectStore(STORE_META).get('migratedLegacyV1'),
        ),
        reqToPromise<{ key: string; value: 'light' | 'dark' } | undefined>(
          readTx.objectStore(STORE_META).get('theme'),
        ),
        reqToPromise<{ key: string; value: Locale } | undefined>(
          readTx.objectStore(STORE_META).get('locale'),
        ),
      ]);

    let projects = sortProjectsByUpdated(rawProjects ?? []);
    let customEquipment = rawCustom ?? [];
    let migratedFromLegacy = false;

    // Automatic migration from legacy localStorage single-workspace key
    if (projects.length === 0 && !migratedRec?.value) {
      const legacy = readLegacyLocalStorage();
      const now = new Date().toISOString();
      const initialProject: SavedProject = legacy
        ? {
            id: `proj_${Date.now().toString(36)}_migrated`,
            name: legacy.projectName || defaultProjectName,
            createdAt: now,
            updatedAt: now,
            scene: legacy.scene,
          }
        : createEmptyProject(defaultProjectName);

      if (legacy && legacy.customEquipment.length > 0) {
        const existingIds = new Set(customEquipment.map((c) => c.id));
        customEquipment = [
          ...customEquipment,
          ...legacy.customEquipment.filter((c) => !existingIds.has(c.id)),
        ];
      }

      projects = [initialProject];
      migratedFromLegacy = Boolean(legacy);

      const writeTx = db.transaction([STORE_PROJECTS, STORE_CUSTOM, STORE_META], 'readwrite');
      writeTx.objectStore(STORE_PROJECTS).put(initialProject);
      const customStore = writeTx.objectStore(STORE_CUSTOM);
      for (const item of customEquipment) {
        customStore.put(item);
      }
      const metaStore = writeTx.objectStore(STORE_META);
      metaStore.put({ key: 'activeProjectId', value: initialProject.id });
      metaStore.put({ key: 'migratedLegacyV1', value: true });
      await txDone(writeTx);

      // Remove legacy blob once safely persisted in IndexedDB to free localStorage quota
      if (legacy) {
        try {
          window.localStorage.removeItem(LEGACY_WORKSPACE_KEY);
        } catch {
          // ignore
        }
      }
    }

    if (projects.length === 0) {
      const fresh = createEmptyProject(defaultProjectName);
      projects = [fresh];
      const writeTx = db.transaction([STORE_PROJECTS, STORE_META], 'readwrite');
      writeTx.objectStore(STORE_PROJECTS).put(fresh);
      writeTx.objectStore(STORE_META).put({ key: 'activeProjectId', value: fresh.id });
      await txDone(writeTx);
    }

    const activeProject =
      projects.find((p) => p.id === activeIdRec?.value) ?? projects[0];

    return {
      projects,
      activeProject,
      customEquipment,
      migratedFromLegacy,
      theme: themeRec?.value,
      locale: localeRec?.value,
    };
  } finally {
    db.close();
  }
}
