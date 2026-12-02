import { doc, setDoc } from '../firebase';

export function loadJsonStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function saveJsonStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.warn(`Failed to write ${key} to localStorage:`, err);
  }
}

export function stripLocalMeta(record) {
  if (!record || typeof record !== 'object') return record;
  const { _localOnly, _localUpdatedAt, ...clean } = record;
  return clean;
}

export function sortByDateDesc(items, field) {
  return [...items].sort((a, b) => {
    const timeA = a?.[field] ? new Date(a[field]).getTime() : 0;
    const timeB = b?.[field] ? new Date(b[field]).getTime() : 0;
    return (Number.isNaN(timeB) ? 0 : timeB) - (Number.isNaN(timeA) ? 0 : timeA);
  });
}

export function mergeRemoteAndLocal(remoteItems, localItems, deletedIds = null) {
  const deletedSet = deletedIds instanceof Set ? deletedIds : new Set();
  const localMap = new Map(localItems.map((item) => [item.id, item]));
  const merged = remoteItems
    .filter((remoteItem) => !deletedSet.has(remoteItem.id))
    .map((remoteItem) => {
      const localMatch = localMap.get(remoteItem.id);
      if (localMatch?._localOnly) {
        const localTs = localMatch._localUpdatedAt || 0;
        const remoteTs = remoteItem.updatedAt
          ? new Date(remoteItem.updatedAt).getTime()
          : remoteItem.verifiedAt
          ? new Date(remoteItem.verifiedAt).getTime()
          : remoteItem.approvedAt
          ? new Date(remoteItem.approvedAt).getTime()
          : 0;
        if (localTs > remoteTs) {
          return localMatch;
        }
      }
      return remoteItem;
    });

  const remoteIds = new Set(remoteItems.map((item) => item.id));
  for (const localItem of localItems) {
    if (localItem?._localOnly && !remoteIds.has(localItem.id) && !deletedSet.has(localItem.id)) {
      merged.push(localItem);
    }
  }
  return merged;
}

export function upsertItem(list, item) {
  const idx = list.findIndex((existing) => existing.id === item.id);
  if (idx === -1) return [item, ...list];
  const next = [...list];
  next[idx] = { ...next[idx], ...item };
  return next;
}

export function broadcastSync(channelName, type) {
  try {
    if (typeof BroadcastChannel !== 'undefined') {
      const channel = new BroadcastChannel(channelName);
      channel.postMessage({ type, timestamp: Date.now() });
      channel.close();
    }
  } catch {
    // Ignore BroadcastChannel errors in restricted environments
  }
}

export async function saveSyncedRecord({
  db,
  colName,
  record,
  setter,
  storageKey,
  channelName,
  syncType,
  sortField,
}) {
  const cleanRecord = stripLocalMeta(record);
  const pendingRecord = { ...cleanRecord, _localOnly: true, _localUpdatedAt: Date.now() };
  const applyUpdate = (item) => {
    setter((prev) => {
      const updated = upsertItem(prev, item);
      const next = sortField ? sortByDateDesc(updated, sortField) : updated;
      saveJsonStorage(storageKey, next);
      return next;
    });
    broadcastSync(channelName, syncType);
  };

  applyUpdate(pendingRecord);

  try {
    await setDoc(doc(db, colName, cleanRecord.id), cleanRecord, { merge: true });
    applyUpdate(cleanRecord);
    return { success: true };
  } catch (err) {
    console.warn(`save ${colName} error:`, err);
    return { success: false, localFallback: true, error: err?.message };
  }
}
