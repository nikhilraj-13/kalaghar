import { Platform } from 'react-native';
import { BASE } from '../constants/config';

let onUnauthorized = null;

export function setUnauthorizedHandler(fn) {
  onUnauthorized = fn;
}

/**
 * Performs an HTTP request to the Kalaghar backend API.
 * Throws readable Error messages including "Cannot reach the server" on network/timeout errors.
 */
export async function api(path, { method = 'GET', body, token } = {}) {
  const headers = {
    Accept: 'application/json',
  };
  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10000);

  let res;
  try {
    res = await fetch(`${BASE}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });
  } catch {
    throw new Error('Cannot reach the server');
  } finally {
    clearTimeout(timer);
  }

  let data = null;
  try {
    data = await res.json();
  } catch {
    data = null;
  }

  if (!res.ok) {
    if (res.status === 401 && token && typeof onUnauthorized === 'function') {
      onUnauthorized();
    }
    const err = new Error(data?.error || `Request failed (${res.status})`);
    err.status = res.status;
    throw err;
  }

  return data;
}

/**
 * Uploads a picked image asset to POST /api/upload and returns its relative path (/uploads/...).
 */
export async function uploadImage(asset, token) {
  const formData = new FormData();
  const ext = (asset?.mimeType || 'image/jpeg').split('/')[1] || 'jpg';
  const filename = asset?.fileName || `craft-${Date.now()}.${ext}`;
  const mimeType = asset?.mimeType || 'image/jpeg';

  if (Platform.OS === 'web') {
    if (asset?.file) {
      formData.append('image', asset.file, filename);
    } else {
      const blobRes = await fetch(asset.uri);
      const blob = await blobRes.blob();
      formData.append('image', blob, filename);
    }
  } else {
    formData.append('image', {
      uri: asset.uri,
      name: filename,
      type: mimeType,
    });
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 20000);

  let res;
  try {
    res = await fetch(`${BASE}/api/upload`, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: formData,
      signal: controller.signal,
    });
  } catch {
    throw new Error('Cannot reach the server');
  } finally {
    clearTimeout(timer);
  }

  let data = null;
  try {
    data = await res.json();
  } catch {
    data = null;
  }

  if (!res.ok) {
    if (res.status === 401 && token && typeof onUnauthorized === 'function') {
      onUnauthorized();
    }
    const err = new Error(data?.error || `Upload failed (${res.status})`);
    err.status = res.status;
    throw err;
  }

  return data.path;
}
