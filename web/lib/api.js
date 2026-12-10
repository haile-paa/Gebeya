// web/lib/api.js
export const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080';
export const SITE = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

export function imgUrl(url) {
  if (!url) return '';
  return url.startsWith('http') ? url : `${API}${url}`;
}

export function readToken() {
  if (typeof window === 'undefined') return '';
  try {
    return window.localStorage.getItem('gebeya_token') || '';
  } catch {
    return '';
  }
}

export async function api(path, { method = 'GET', body, token, form } = {}) {
  const headers = {};
  const auth = token || readToken();
  if (auth) headers.Authorization = `Bearer ${auth}`;
  if (body) headers['Content-Type'] = 'application/json';

  let res;
  try {
    res = await fetch(`${API}/api${path}`, {
      method,
      headers,
      body: form || (body ? JSON.stringify(body) : undefined),
    });
  } catch {
    throw new Error('Cannot reach the server. Check your connection and try again.');
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Something went wrong');
  return data;
}

export async function uploadImage(file) {
  const form = new FormData();
  form.append('file', file);
  const data = await api('/uploads', { method: 'POST', form });
  return data.url;
}
