import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import { DEFAULT_MENU } from './defaultMenu.ts';
import type { MenuCategory, MenuData, MenuItem } from './types.ts';

function resolveWritableDataDir(): string {
  const envDir = process.env.ARMA_DATA_DIR?.trim();
  const candidates = envDir
    ? [path.resolve(envDir)]
    : [path.resolve('/data'), path.resolve(process.cwd(), 'data')];

  for (const dir of candidates) {
    try {
      fs.mkdirSync(dir, { recursive: true });
      fs.mkdirSync(path.join(dir, 'uploads'), { recursive: true });
      const probe = path.join(dir, `.probe-${process.pid}`);
      fs.writeFileSync(probe, 'ok');
      fs.unlinkSync(probe);
      return dir;
    } catch {
      // Try next fallback directory
    }
  }
  const fallback = path.resolve(process.cwd(), 'data');
  fs.mkdirSync(path.join(fallback, 'uploads'), { recursive: true });
  return fallback;
}

export const DATA_DIR = resolveWritableDataDir();
export const UPLOADS_DIR = path.resolve(DATA_DIR, 'uploads');
export const MENU_FILE = path.resolve(DATA_DIR, 'menu.json');

let writeQueue: Promise<void> = Promise.resolve();

function cloneDefaultMenu(): MenuData {
  return JSON.parse(JSON.stringify(DEFAULT_MENU)) as MenuData;
}

export async function ensureStorage(): Promise<void> {
  await fsp.mkdir(DATA_DIR, { recursive: true });
  await fsp.mkdir(UPLOADS_DIR, { recursive: true });
  if (!fs.existsSync(MENU_FILE)) {
    const initial = cloneDefaultMenu();
    await atomicWriteJson(MENU_FILE, initial);
  }
}

async function atomicWriteJson(targetPath: string, data: unknown): Promise<void> {
  const dir = path.dirname(targetPath);
  await fsp.mkdir(dir, { recursive: true });
  const tmpPath = path.join(
    dir,
    `.${path.basename(targetPath)}.${process.pid}.${Date.now()}.tmp`,
  );
  await fsp.writeFile(tmpPath, JSON.stringify(data, null, 2), 'utf8');
  await fsp.rename(tmpPath, targetPath);
}

function sanitizeCategory(raw: Partial<MenuCategory>, idx: number): MenuCategory {
  return {
    id: String(raw.id || `cat-${idx + 1}`).trim(),
    titleFa: String(raw.titleFa || 'دسته‌بندی').trim(),
    subFa: String(raw.subFa || '').trim(),
    iconKey: String(raw.iconKey || 'coffee').trim(),
    sortOrder: typeof raw.sortOrder === 'number' ? raw.sortOrder : idx + 1,
  };
}

function clampMetric(value: unknown, fallback: number): number {
  const n = Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(0, Math.min(100, Math.round(n)));
}

function sanitizeImgUrl(rawImg: unknown, itemId: string): string {
  const str = typeof rawImg === 'string' ? rawImg.trim() : '';
  if (!str) return `art:${itemId}`;
  // Migrate legacy pexels URLs automatically if found in an old menu.json on /data
  if (str.startsWith('https://images.pexels.com/')) {
    const fallbackItem = DEFAULT_MENU.items.find((i) => i.id === itemId);
    return fallbackItem ? fallbackItem.img : `art:${itemId}`;
  }
  if (
    str.startsWith('/uploads/') ||
    str.startsWith('/src/assets/') ||
    str.startsWith('art:') ||
    str.startsWith('https://') ||
    str.startsWith('http://')
  ) {
    return str;
  }
  if (str.startsWith('uploads/')) {
    return `/${str}`;
  }
  return `art:${itemId}`;
}

function sanitizeItem(raw: Partial<MenuItem>, idx: number): MenuItem {
  const id = String(raw.id || `item-${idx + 1}`).trim();
  return {
    id,
    category: String(raw.category || 'coffee').trim(),
    nameFa: String(raw.nameFa || 'آیتم منو').trim(),
    subFa: String(raw.subFa || '').trim(),
    price: Math.max(0, Number(raw.price) || 0),
    badge: String(raw.badge || '').trim(),
    featured: Boolean(raw.featured),
    available: raw.available !== false,
    isFood: Boolean(raw.isFood),
    img: sanitizeImgUrl(raw.img, id),
    desc: String(raw.desc || '').trim(),
    intensity: clampMetric(raw.intensity, 70),
    sweetness: clampMetric(raw.sweetness, 40),
    caffeine: clampMetric(raw.caffeine, 50),
    notes: Array.isArray(raw.notes)
      ? raw.notes.map((n) => String(n).trim()).filter(Boolean)
      : [],
    pairing: String(raw.pairing || '').trim(),
    moods: Array.isArray(raw.moods)
      ? (raw.moods.filter((m) =>
          ['energy', 'cozy', 'luxury', 'breakfast'].includes(String(m)),
        ) as MenuItem['moods'])
      : [],
    sortOrder: typeof raw.sortOrder === 'number' ? raw.sortOrder : idx + 1,
  };
}

export function normalizeMenuData(raw: unknown): MenuData {
  if (!raw || typeof raw !== 'object') {
    return cloneDefaultMenu();
  }
  const obj = raw as { categories?: unknown; items?: unknown };
  if (!Array.isArray(obj.categories) || !Array.isArray(obj.items)) {
    return cloneDefaultMenu();
  }
  return {
    categories: obj.categories.map((c, idx) =>
      sanitizeCategory((c || {}) as Partial<MenuCategory>, idx),
    ),
    items: obj.items.map((i, idx) =>
      sanitizeItem((i || {}) as Partial<MenuItem>, idx),
    ),
  };
}

export async function loadMenu(): Promise<MenuData> {
  await ensureStorage();
  try {
    const content = await fsp.readFile(MENU_FILE, 'utf8');
    const parsed = JSON.parse(content);
    return normalizeMenuData(parsed);
  } catch {
    const fresh = cloneDefaultMenu();
    await saveMenu(fresh);
    return fresh;
  }
}

export function saveMenu(data: MenuData): Promise<MenuData> {
  const normalized = normalizeMenuData(data);
  const nextWrite = writeQueue.then(async () => {
    await ensureStorage();
    await atomicWriteJson(MENU_FILE, normalized);
  });
  writeQueue = nextWrite.catch(() => {});
  return nextWrite.then(() => normalized);
}

export function resetMenu(): Promise<MenuData> {
  return saveMenu(cloneDefaultMenu());
}
