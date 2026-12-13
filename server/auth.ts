import crypto from 'node:crypto';
import type { Request, Response, NextFunction } from 'express';

const ADMIN_PASSWORD = process.env.ARMA_ADMIN_PASSWORD || '1405';
const SESSION_SECRET =
  process.env.ARMA_SESSION_SECRET || crypto.randomBytes(32).toString('hex');

const TOKEN_COOKIE_NAME = 'arma_admin_token';
const TOKEN_TTL_SECONDS = 60 * 60 * 24 * 7;

function sha256(value: string): Buffer {
  return crypto.createHash('sha256').update(value, 'utf8').digest();
}

export function verifyAdminPassword(candidate: string): boolean {
  if (typeof candidate !== 'string' || candidate.length === 0) {
    return false;
  }
  return crypto.timingSafeEqual(sha256(candidate), sha256(ADMIN_PASSWORD));
}

export function signSessionToken(): string {
  const exp = Math.floor(Date.now() / 1000) + TOKEN_TTL_SECONDS;
  const payload = `arma_admin:${exp}`;
  const sig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payload)
    .digest('hex');
  return Buffer.from(`${exp}:${sig}`, 'utf8').toString('base64url');
}

export function verifySessionToken(token: string | undefined): boolean {
  if (!token || typeof token !== 'string') return false;
  try {
    const decoded = Buffer.from(token, 'base64url').toString('utf8');
    const sep = decoded.indexOf(':');
    if (sep <= 0) return false;
    const expStr = decoded.slice(0, sep);
    const sig = decoded.slice(sep + 1);
    const exp = Number(expStr);
    if (!Number.isFinite(exp) || exp < Math.floor(Date.now() / 1000)) {
      return false;
    }
    const expected = crypto
      .createHmac('sha256', SESSION_SECRET)
      .update(`arma_admin:${exp}`)
      .digest('hex');
    return crypto.timingSafeEqual(
      Buffer.from(sig, 'utf8'),
      Buffer.from(expected, 'utf8'),
    );
  } catch {
    return false;
  }
}

function parseCookies(cookieHeader: string | undefined): Record<string, string> {
  const result: Record<string, string> = {};
  if (!cookieHeader) return result;
  const parts = cookieHeader.split(';');
  for (const part of parts) {
    const eq = part.indexOf('=');
    if (eq <= 0) continue;
    const key = part.slice(0, eq).trim();
    const val = part.slice(eq + 1).trim();
    try {
      result[key] = decodeURIComponent(val);
    } catch {
      result[key] = val;
    }
  }
  return result;
}

function isSameOriginMutation(req: Request): boolean {
  const origin = req.headers.origin;
  const host = (req.headers['x-forwarded-host'] || req.headers.host || '') as string;
  if (origin && host) {
    try {
      const parsedOrigin = new URL(origin);
      const expectedHost = host.split(',')[0].trim().toLowerCase();
      if (parsedOrigin.host.toLowerCase() === expectedHost) {
        return true;
      }
    } catch {
      return false;
    }
  }
  return req.headers['x-requested-with'] === 'XMLHttpRequest';
}

export function isAuthorizedRequest(req: Request): {
  authorized: boolean;
  viaCookie: boolean;
} {
  const authHeader = req.headers.authorization;
  if (typeof authHeader === 'string' && authHeader.startsWith('Bearer ')) {
    const token = authHeader.slice(7).trim();
    if (verifySessionToken(token)) {
      return { authorized: true, viaCookie: false };
    }
  }
  const cookies = parseCookies(req.headers.cookie);
  const cookieToken = cookies[TOKEN_COOKIE_NAME];
  if (verifySessionToken(cookieToken)) {
    return { authorized: true, viaCookie: true };
  }
  return { authorized: false, viaCookie: false };
}

export function requireAdminAuth(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  const { authorized, viaCookie } = isAuthorizedRequest(req);
  if (!authorized) {
    res
      .status(401)
      .json({ ok: false, error: 'ابتدا پسورد داشبورد را وارد کنید.' });
    return;
  }
  if (
    viaCookie &&
    req.method !== 'GET' &&
    req.method !== 'HEAD' &&
    !isSameOriginMutation(req)
  ) {
    res.status(403).json({ ok: false, error: 'درخواست نامعتبر است.' });
    return;
  }
  next();
}

export function setAuthCookie(req: Request, res: Response, token: string): void {
  const isHttps =
    req.secure ||
    String(req.headers['x-forwarded-proto'] || '').toLowerCase() === 'https';
  const maxAge = TOKEN_TTL_SECONDS;
  const parts = [
    `${TOKEN_COOKIE_NAME}=${encodeURIComponent(token)}`,
    `Max-Age=${maxAge}`,
    'Path=/',
    'HttpOnly',
  ];
  if (isHttps) {
    parts.push('Secure', 'SameSite=None', 'Partitioned');
  } else {
    parts.push('SameSite=Lax');
  }
  res.setHeader('Set-Cookie', parts.join('; '));
}

export function clearAuthCookie(req: Request, res: Response): void {
  const isHttps =
    req.secure ||
    String(req.headers['x-forwarded-proto'] || '').toLowerCase() === 'https';
  const parts = [
    `${TOKEN_COOKIE_NAME}=`,
    'Max-Age=0',
    'Path=/',
    'HttpOnly',
  ];
  if (isHttps) {
    parts.push('Secure', 'SameSite=None', 'Partitioned');
  } else {
    parts.push('SameSite=Lax');
  }
  res.setHeader('Set-Cookie', parts.join('; '));
}
