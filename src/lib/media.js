'use client';
// Pictures and films the owner uploads in the admin panel are too big for the browser's small settings store,
// so they go into its database (IndexedDB) and are referred to as "idb:<key>". Tabs of the same browser share them.
// In the build phase these become ordinary file URLs on the server and this file goes away.
import { useEffect, useState } from 'react';
import { set as idbSet, get as idbGet, del as idbDel } from 'idb-keyval';

const cache = new Map();
export const isStored = (src) => typeof src === 'string' && src.startsWith('idb:');
export async function saveMedia(blob) { const key = 'kk-media:' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36); await idbSet(key, blob); return 'idb:' + key; }
export const dropMedia = (src) => { if (!isStored(src)) return; const k = src.slice(4); const u = cache.get(k); if (u) { URL.revokeObjectURL(u); cache.delete(k); } idbDel(k).catch(() => {}); };
export async function mediaUrl(src) {
  if (!isStored(src)) return src || '';
  const k = src.slice(4); if (cache.has(k)) return cache.get(k);
  const blob = await idbGet(k).catch(() => null); if (!blob) return '';
  const u = URL.createObjectURL(blob); cache.set(k, u); return u;
}
// the address to put in src: the file's own path, or a temporary address for a stored upload ('' until it has loaded)
export function useMediaUrl(src) {
  const [u, setU] = useState(isStored(src) ? cache.get(src.slice(4)) || '' : src || '');
  useEffect(() => { let live = true; if (!isStored(src)) { setU(src || ''); return; } mediaUrl(src).then((x) => live && setU(x)); return () => { live = false; }; }, [src]);
  return u;
}
// shrink a chosen photograph before it is stored, so one phone photo does not take megabytes
export function shrinkImage(file, max = 1920, quality = 0.85) {
  return new Promise((resolve, reject) => {
    const img = new Image(); const url = URL.createObjectURL(file);
    img.onload = () => { const s = Math.min(1, max / Math.max(img.width, img.height)); const c = document.createElement('canvas'); c.width = Math.round(img.width * s); c.height = Math.round(img.height * s); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url); c.toBlob((b) => (b ? resolve(b) : reject(new Error('Could not read that picture.'))), file.type === 'image/png' ? 'image/png' : 'image/jpeg', quality); };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('That file is not a picture we can open.')); };
    img.src = url;
  });
}
