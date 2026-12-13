import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';
import express from 'express';
import type { NextFunction, Request, Response } from 'express';
import multer from 'multer';
import {
  clearAuthCookie,
  isAuthorizedRequest,
  requireAdminAuth,
  setAuthCookie,
  signSessionToken,
  verifyAdminPassword,
} from './server/auth.ts';
import {
  DATA_DIR,
  ensureStorage,
  loadMenu,
  resetMenu,
  saveMenu,
} from './server/storage.ts';
import {
  MAX_UPLOAD_BYTES,
  handlePhotoUpload,
  handleServeUpload,
  uploadMiddleware,
} from './server/upload.ts';

dotenv.config();

const isProduction = process.env.NODE_ENV === 'production';
const PORT = Number(process.env.PORT) || (isProduction ? 8080 : 3000);

async function createApp() {
  await ensureStorage();
  const app = express();

  app.set('trust proxy', 1);
  app.disable('x-powered-by');
  app.use(express.json({ limit: '4mb' }));

  app.use((req: Request, res: Response, next: NextFunction) => {
    if (
      req.path.startsWith('/api/') ||
      req.path === '/dashboard' ||
      req.path.startsWith('/dashboard/') ||
      req.path === '/admin' ||
      req.path === '/admin.html'
    ) {
      res.setHeader(
        'Cache-Control',
        'no-store, no-cache, must-revalidate, proxy-revalidate',
      );
      res.setHeader('Pragma', 'no-cache');
      res.setHeader('Expires', '0');
    }
    next();
  });

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true, storage: DATA_DIR });
  });

  app.post('/api/auth/login', (req: Request, res: Response) => {
    const password = String(req.body?.password ?? '');
    if (!verifyAdminPassword(password)) {
      res
        .status(401)
        .json({ ok: false, error: 'پسورد داشبورد اشتباه است.' });
      return;
    }
    const token = signSessionToken();
    setAuthCookie(req, res, token);
    res.json({ ok: true, token });
  });

  app.post('/api/auth/logout', (req: Request, res: Response) => {
    clearAuthCookie(req, res);
    res.json({ ok: true });
  });

  app.get('/api/auth/check', (req: Request, res: Response) => {
    const { authorized } = isAuthorizedRequest(req);
    res.json({ ok: true, authenticated: authorized });
  });

  app.get('/api/menu', async (_req: Request, res: Response) => {
    try {
      const data = await loadMenu();
      res.json({
        ok: true,
        categories: data.categories,
        items: data.items,
      });
    } catch {
      res.status(500).json({ ok: false, error: 'خطا در خواندن اطلاعات منو.' });
    }
  });

  app.put('/api/menu', requireAdminAuth, async (req: Request, res: Response) => {
    try {
      const categories = req.body?.categories;
      const items = req.body?.items;
      if (!Array.isArray(categories) || !Array.isArray(items)) {
        res
          .status(400)
          .json({ ok: false, error: 'ساختار داده‌های منو معتبر نیست.' });
        return;
      }
      const saved = await saveMenu({ categories, items });
      res.json({
        ok: true,
        categories: saved.categories,
        items: saved.items,
      });
    } catch {
      res.status(500).json({ ok: false, error: 'خطا در ذخیره منو روی سرور.' });
    }
  });

  app.post(
    '/api/upload',
    requireAdminAuth,
    uploadMiddleware.single('file'),
    async (req: Request, res: Response) => {
      try {
        await handlePhotoUpload(req, res);
      } catch {
        res.status(500).json({ ok: false, error: 'خطا در ذخیره فایل عکس.' });
      }
    },
  );

  app.post('/api/reset', requireAdminAuth, async (_req: Request, res: Response) => {
    try {
      const fresh = await resetMenu();
      res.json({
        ok: true,
        categories: fresh.categories,
        items: fresh.items,
      });
    } catch {
      res.status(500).json({ ok: false, error: 'خطا در بازنشانی منو.' });
    }
  });

  app.get('/uploads/:filename', (req: Request, res: Response) => {
    void handleServeUpload(req, res);
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    const indexHtml = path.join(distDir, 'index.html');
    app.use(
      express.static(distDir, {
        index: false,
        maxAge: '7d',
        setHeaders(res, filePath) {
          if (filePath.endsWith('.html')) {
            res.setHeader('Cache-Control', 'no-store');
          }
        },
      }),
    );

    const legacyStaticDir = path.resolve(process.cwd(), 'static_menu');
    if (fs.existsSync(legacyStaticDir)) {
      app.use(express.static(legacyStaticDir, { index: false }));
    }

    app.get('*', (req: Request, res: Response) => {
      if (req.path.startsWith('/api/') || req.path.startsWith('/uploads/')) {
        res.status(404).json({ ok: false, error: 'یافت نشد.' });
        return;
      }
      res.setHeader('Cache-Control', 'no-store');
      res.sendFile(indexHtml);
    });
  }

  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    if (err instanceof multer.MulterError) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        res.status(413).json({
          ok: false,
          error: `حجم عکس بیشتر از حد مجاز (${Math.round(MAX_UPLOAD_BYTES / (1024 * 1024))} مگابایت) است.`,
        });
        return;
      }
      res.status(400).json({ ok: false, error: 'خطا در دریافت فایل عکس.' });
      return;
    }
    res.status(500).json({ ok: false, error: 'خطای داخلی سرور.' });
  });

  app.listen(PORT, '0.0.0.0', () => {
    console.log(
      `Arma Cafe server listening on http://0.0.0.0:${PORT} (data: ${DATA_DIR}, mode: ${isProduction ? 'production' : 'development'})`,
    );
  });
}

void createApp();
