import type { MenuData } from '../types/menu.ts';

function buildHeaders(
  token: string | null,
  extra?: Record<string, string>,
): Record<string, string> {
  const headers: Record<string, string> = {
    'X-Requested-With': 'XMLHttpRequest',
    ...(extra || {}),
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

export class UnauthorizedError extends Error {
  constructor(message = 'نشست مدیریت پایان یافت؛ لطفاً دوباره وارد شوید.') {
    super(message);
    this.name = 'UnauthorizedError';
  }
}

export async function fetchMenu(): Promise<MenuData> {
  const res = await fetch(`/api/menu?_t=${Date.now()}`, {
    cache: 'no-store',
    credentials: 'same-origin',
  });
  const json = await res.json().catch(() => null);
  if (!res.ok || !json?.ok || !Array.isArray(json.categories) || !Array.isArray(json.items)) {
    throw new Error(json?.error || 'خطا در دریافت منو از سرور');
  }
  return {
    categories: json.categories,
    items: json.items,
  };
}

export async function checkAuth(token: string | null): Promise<boolean> {
  try {
    const res = await fetch('/api/auth/check', {
      cache: 'no-store',
      credentials: 'same-origin',
      headers: buildHeaders(token),
    });
    const json = await res.json().catch(() => null);
    return Boolean(res.ok && json?.authenticated);
  } catch {
    return false;
  }
}

export async function loginAdmin(password: string): Promise<string> {
  const res = await fetch('/api/auth/login', {
    method: 'POST',
    credentials: 'same-origin',
    headers: buildHeaders(null, { 'Content-Type': 'application/json' }),
    body: JSON.stringify({ password }),
  });
  const json = await res.json().catch(() => null);
  if (!res.ok || !json?.ok || !json.token) {
    throw new Error(json?.error || 'پسورد داشبورد اشتباه است.');
  }
  return String(json.token);
}

export async function logoutAdmin(token: string | null): Promise<void> {
  await fetch('/api/auth/logout', {
    method: 'POST',
    credentials: 'same-origin',
    headers: buildHeaders(token),
  }).catch(() => {});
}

export async function saveMenu(
  data: MenuData,
  token: string | null,
): Promise<MenuData> {
  const res = await fetch('/api/menu', {
    method: 'PUT',
    credentials: 'same-origin',
    headers: buildHeaders(token, { 'Content-Type': 'application/json' }),
    body: JSON.stringify(data),
  });
  const json = await res.json().catch(() => null);
  if (res.status === 401) {
    throw new UnauthorizedError(json?.error);
  }
  if (!res.ok || !json?.ok) {
    throw new Error(json?.error || 'خطا در ذخیره اطلاعات روی سرور');
  }
  return {
    categories: json.categories,
    items: json.items,
  };
}

export async function uploadImage(
  file: Blob,
  filename: string,
  token: string | null,
): Promise<string> {
  const form = new FormData();
  form.append('file', file, filename);

  const res = await fetch('/api/upload', {
    method: 'POST',
    credentials: 'same-origin',
    headers: buildHeaders(token),
    body: form,
  });
  const json = await res.json().catch(() => null);
  if (res.status === 401) {
    throw new UnauthorizedError(json?.error);
  }
  if (!res.ok || !json?.ok || !json.url) {
    throw new Error(json?.error || 'خطا در آپلود عکس روی سرور');
  }
  return String(json.url);
}

export async function resetMenuOnServer(
  token: string | null,
): Promise<MenuData> {
  const res = await fetch('/api/reset', {
    method: 'POST',
    credentials: 'same-origin',
    headers: buildHeaders(token),
  });
  const json = await res.json().catch(() => null);
  if (res.status === 401) {
    throw new UnauthorizedError(json?.error);
  }
  if (!res.ok || !json?.ok) {
    throw new Error(json?.error || 'خطا در بازنشانی منو');
  }
  return {
    categories: json.categories,
    items: json.items,
  };
}
