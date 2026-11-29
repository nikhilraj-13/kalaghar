import { Platform } from 'react-native';
import { BASE } from '../constants/config';

let onUnauthorized = null;

export function setUnauthorizedHandler(fn) {
  onUnauthorized = fn;
}

/**
 * Parses a JSON string safely without throwing on empty or non-JSON bodies.
 */
function parseJsonText(text) {
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

/**
 * Normalizes non-OK API responses and triggers logout callback on expired sessions.
 */
function throwIfError(status, data, token, fallbackPrefix) {
  if (status >= 200 && status < 300) return;
  if (status === 401 && token && typeof onUnauthorized === 'function') {
    onUnauthorized();
  }
  const err = new Error(data?.error || `${fallbackPrefix} (${status})`);
  err.status = status;
  throw err;
}

/**
 * Throws a user-friendly Error distinguishing request timeouts from unreachable hosts.
 */
function throwNetworkError(err) {
  if (err?.name === 'AbortError') {
    throw new Error(`Server took too long to respond (${BASE}). Please try again.`);
  }
  throw new Error(`Cannot reach the server (${BASE})`);
}

/**
 * Performs an HTTP request to the Kalaghar backend API.
 * Throws readable Error messages on network, timeout, and HTTP errors.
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
  const timer = setTimeout(() => controller.abort(), 45000);

  let res;
  try {
    res = await fetch(`${BASE}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });
  } catch (err) {
    throwNetworkError(err);
  } finally {
    clearTimeout(timer);
  }

  let data = null;
  try {
    data = await res.json();
  } catch {
    data = null;
  }

  throwIfError(res.status, data, token, 'Request failed');
  return data;
}

/**
 * Uploads multipart FormData via XMLHttpRequest on native mobile (avoids Android fetch+FormData bugs).
 */
function uploadViaXhr(url, formData, token, timeoutMs) {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', url);
    xhr.timeout = timeoutMs;
    xhr.setRequestHeader('Accept', 'application/json');
    if (token) {
      xhr.setRequestHeader('Authorization', `Bearer ${token}`);
    }
    xhr.onload = () => {
      resolve({ status: xhr.status, data: parseJsonText(xhr.responseText) });
    };
    xhr.onerror = () => {
      reject(new Error(`Cannot reach the server (${BASE})`));
    };
    xhr.ontimeout = () => {
      reject(new Error(`Server took too long to respond (${BASE}). Please try again.`));
    };
    xhr.send(formData);
  });
}

/**
 * Uploads a picked image asset to POST /api/upload and returns its relative path (/uploads/...).
 */
export async function uploadImage(asset, token) {
  if (!asset?.uri) {
    throw new Error('Please choose a valid image file.');
  }

  const rawMime = typeof asset.mimeType === 'string' && asset.mimeType.includes('/')
    ? asset.mimeType
    : 'image/jpeg';
  const ext = rawMime.split('/')[1]?.replace(/[^a-z0-9]/gi, '') || 'jpg';
  const rawName = asset.fileName || `craft-${Date.now()}.${ext}`;
  const filename = rawName.replace(/[^a-zA-Z0-9._-]/g, '_');

  const formData = new FormData();
  if (Platform.OS === 'web') {
    if (asset.file) {
      formData.append('image', asset.file, filename);
    } else {
      const blobRes = await fetch(asset.uri);
      const blob = await blobRes.blob();
      formData.append('image', blob, filename);
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 60000);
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
    } catch (err) {
      throwNetworkError(err);
    } finally {
      clearTimeout(timer);
    }

    let data = null;
    try {
      data = await res.json();
    } catch {
      data = null;
    }

    throwIfError(res.status, data, token, 'Upload failed');
    return data.path;
  }

  formData.append('image', {
    uri: asset.uri,
    name: filename,
    type: rawMime,
  });

  const { status, data } = await uploadViaXhr(
    `${BASE}/api/upload`,
    formData,
    token,
    60000
  );
  throwIfError(status, data, token, 'Upload failed');
  return data.path;
}
