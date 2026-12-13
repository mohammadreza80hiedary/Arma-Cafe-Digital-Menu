import crypto from 'node:crypto';
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import multer from 'multer';
import type { Request, Response } from 'express';
import { UPLOADS_DIR, ensureStorage } from './storage.ts';

export const MAX_UPLOAD_BYTES = 12 * 1024 * 1024; // 12 MB

const MIME_BY_EXT: Record<string, string> = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.avif': 'image/avif',
};

function detectImageExt(buf: Buffer): string | null {
  if (buf.length < 12) return null;
  // JPEG
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return '.jpg';
  }
  // PNG
  if (
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47 &&
    buf[4] === 0x0d &&
    buf[5] === 0x0a &&
    buf[6] === 0x1a &&
    buf[7] === 0x0a
  ) {
    return '.png';
  }
  // GIF
  if (
    buf[0] === 0x47 &&
    buf[1] === 0x49 &&
    buf[2] === 0x46 &&
    buf[3] === 0x38
  ) {
    return '.gif';
  }
  // WEBP
  if (
    buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buf.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return '.webp';
  }
  // AVIF / HEIF ISO BMFF
  if (buf.subarray(4, 8).toString('ascii') === 'ftyp') {
    const brand = buf.subarray(8, 12).toString('ascii').toLowerCase();
    if (brand === 'avif' || brand === 'avis') {
      return '.avif';
    }
  }
  return null;
}

export const uploadMiddleware = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_UPLOAD_BYTES,
    files: 1,
  },
});

export async function handlePhotoUpload(
  req: Request,
  res: Response,
): Promise<void> {
  await ensureStorage();
  const file = req.file;
  if (!file || !file.buffer || file.buffer.length === 0) {
    res.status(400).json({ ok: false, error: 'فایل عکس ارسال نشده است.' });
    return;
  }

  const detectedExt = detectImageExt(file.buffer);
  if (!detectedExt) {
    res.status(400).json({
      ok: false,
      error: 'فرمت فایل معتبر نیست. لطفاً عکس JPG، PNG یا WebP انتخاب کنید.',
    });
    return;
  }

  const uniqueName = `arma-${Date.now()}-${crypto.randomUUID().slice(0, 8)}${detectedExt}`;
  const destPath = path.resolve(UPLOADS_DIR, uniqueName);
  if (!destPath.startsWith(UPLOADS_DIR + path.sep)) {
    res.status(400).json({ ok: false, error: 'مسیر ذخیره فایل نامعتبر است.' });
    return;
  }

  await fsp.writeFile(destPath, file.buffer);
  res.json({
    ok: true,
    url: `/uploads/${uniqueName}`,
    filename: uniqueName,
  });
}

export async function handleServeUpload(
  req: Request,
  res: Response,
): Promise<void> {
  await ensureStorage();
  const rawName = String(req.params.filename || '');
  if (!/^[a-zA-Z0-9._-]+$/.test(rawName)) {
    res.setHeader('Cache-Control', 'no-store');
    res.status(404).send('Not Found');
    return;
  }

  const resolved = path.resolve(UPLOADS_DIR, rawName);
  if (!resolved.startsWith(UPLOADS_DIR + path.sep)) {
    res.setHeader('Cache-Control', 'no-store');
    res.status(404).send('Not Found');
    return;
  }

  try {
    const stat = await fsp.stat(resolved);
    if (!stat.isFile()) {
      res.setHeader('Cache-Control', 'no-store');
      res.status(404).send('Not Found');
      return;
    }

    const ext = path.extname(resolved).toLowerCase();
    const contentType = MIME_BY_EXT[ext] || 'application/octet-stream';
    res.setHeader('Content-Type', contentType);
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    fs.createReadStream(resolved).pipe(res);
  } catch {
    res.setHeader('Cache-Control', 'no-store');
    res.status(404).send('Not Found');
  }
}
