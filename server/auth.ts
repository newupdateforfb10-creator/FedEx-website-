import crypto from 'crypto';
import type { Request, Response, NextFunction } from 'express';

export type AdminRole = 'super_admin' | 'admin';

export interface SessionPayload {
  type: 'admin' | 'customer' | 'guest_chat';
  sub: string;
  role?: AdminRole;
  email?: string;
  name?: string;
  slug?: string;
  accessScope?: 'all' | 'own';
  iat: number;
  exp: number;
}

export const ADMIN_COOKIE_NAME = 'fedex_admin_session';
export const CUSTOMER_COOKIE_NAME = 'fedex_customer_session';
export const GUEST_CHAT_COOKIE_NAME = 'fedex_guest_chat';

const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 days

// Ephemeral fallback signing secret if SESSION_SECRET is not set in env (regenerated on restart).
// For production on Render, set SESSION_SECRET in environment variables so sessions persist across restarts.
const EPHEMERAL_SECRET = crypto.randomBytes(32).toString('hex');

function getSessionSecret(): string {
  const configured = process.env.SESSION_SECRET?.trim();
  if (configured && configured.length >= 16) {
    return configured;
  }
  return EPHEMERAL_SECRET;
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `scrypt:${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  if (!password || !storedHash || !storedHash.startsWith('scrypt:')) {
    return false;
  }
  const parts = storedHash.split(':');
  if (parts.length !== 3) return false;
  const [, salt, hashHex] = parts;
  if (!salt || !hashHex) return false;
  try {
    const derived = crypto.scryptSync(password, salt, 64);
    const storedBuf = Buffer.from(hashHex, 'hex');
    if (derived.length !== storedBuf.length) return false;
    return crypto.timingSafeEqual(derived, storedBuf);
  } catch {
    return false;
  }
}

export function safeCompareString(a: string, b: string): boolean {
  if (typeof a !== 'string' || typeof b !== 'string') return false;
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) {
    // Compare against dummy buffer to keep timing uniform
    crypto.timingSafeEqual(bufA, bufA);
    return false;
  }
  return crypto.timingSafeEqual(bufA, bufB);
}

function base64UrlEncode(input: Buffer | string): string {
  return Buffer.from(input)
    .toString('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
}

function base64UrlDecode(input: string): string {
  let padded = input.replace(/-/g, '+').replace(/_/g, '/');
  while (padded.length % 4 !== 0) padded += '=';
  return Buffer.from(padded, 'base64').toString('utf8');
}

export function signSessionToken(payload: Omit<SessionPayload, 'iat' | 'exp'>, ttlMs = SESSION_TTL_MS): string {
  const now = Date.now();
  const fullPayload: SessionPayload = {
    ...payload,
    iat: now,
    exp: now + ttlMs,
  };
  const encoded = base64UrlEncode(JSON.stringify(fullPayload));
  const signature = crypto
    .createHmac('sha256', getSessionSecret())
    .update(encoded)
    .digest();
  return `${encoded}.${base64UrlEncode(signature)}`;
}

export function verifySessionToken(token: string | undefined): SessionPayload | null {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  if (!encoded || !sig) return null;
  try {
    const expectedSig = crypto
      .createHmac('sha256', getSessionSecret())
      .update(encoded)
      .digest();
    const expectedEncoded = base64UrlEncode(expectedSig);
    if (!safeCompareString(sig, expectedEncoded)) return null;
    const decoded = JSON.parse(base64UrlDecode(encoded)) as SessionPayload;
    if (!decoded || typeof decoded.exp !== 'number' || decoded.exp < Date.now()) {
      return null;
    }
    if (!decoded.type || !decoded.sub) return null;
    return decoded;
  } catch {
    return null;
  }
}

export function parseCookies(cookieHeader: string | undefined): Record<string, string> {
  const out: Record<string, string> = {};
  if (!cookieHeader) return out;
  const pairs = cookieHeader.split(';');
  for (const pair of pairs) {
    const idx = pair.indexOf('=');
    if (idx === -1) continue;
    const key = pair.slice(0, idx).trim();
    const value = pair.slice(idx + 1).trim();
    if (key) {
      try {
        out[key] = decodeURIComponent(value);
      } catch {
        out[key] = value;
      }
    }
  }
  return out;
}

function isHttpsRequest(req: Request): boolean {
  const proto = req.headers['x-forwarded-proto'];
  if (typeof proto === 'string') {
    return proto.split(',')[0].trim().toLowerCase() === 'https';
  }
  return req.secure || process.env.NODE_ENV === 'production';
}

export function setSessionCookie(req: Request, res: Response, name: string, token: string, maxAgeMs = SESSION_TTL_MS): void {
  const secure = isHttpsRequest(req);
  const parts = [
    `${name}=${encodeURIComponent(token)}`,
    'Path=/',
    'HttpOnly',
    `Max-Age=${Math.floor(maxAgeMs / 1000)}`,
  ];
  if (secure) {
    parts.push('SameSite=None', 'Secure', 'Partitioned');
  } else {
    parts.push('SameSite=Lax');
  }
  const existing = res.getHeader('Set-Cookie');
  const nextCookie = parts.join('; ');
  if (!existing) {
    res.setHeader('Set-Cookie', [nextCookie]);
  } else if (Array.isArray(existing)) {
    res.setHeader('Set-Cookie', [...existing, nextCookie]);
  } else {
    res.setHeader('Set-Cookie', [String(existing), nextCookie]);
  }
}

export function clearSessionCookie(req: Request, res: Response, name: string): void {
  const secure = isHttpsRequest(req);
  const parts = [
    `${name}=`,
    'Path=/',
    'HttpOnly',
    'Max-Age=0',
  ];
  if (secure) {
    parts.push('SameSite=None', 'Secure', 'Partitioned');
  } else {
    parts.push('SameSite=Lax');
  }
  const existing = res.getHeader('Set-Cookie');
  const nextCookie = parts.join('; ');
  if (!existing) {
    res.setHeader('Set-Cookie', [nextCookie]);
  } else if (Array.isArray(existing)) {
    res.setHeader('Set-Cookie', [...existing, nextCookie]);
  } else {
    res.setHeader('Set-Cookie', [String(existing), nextCookie]);
  }
}

export function getAdminSession(req: Request): SessionPayload | null {
  const cookies = parseCookies(req.headers.cookie);
  const payload = verifySessionToken(cookies[ADMIN_COOKIE_NAME]);
  if (!payload || payload.type !== 'admin') return null;
  return payload;
}

export function getCustomerSession(req: Request): SessionPayload | null {
  const cookies = parseCookies(req.headers.cookie);
  const payload = verifySessionToken(cookies[CUSTOMER_COOKIE_NAME]);
  if (!payload || payload.type !== 'customer') return null;
  return payload;
}

export function getGuestChatSession(req: Request): SessionPayload | null {
  const cookies = parseCookies(req.headers.cookie);
  const payload = verifySessionToken(cookies[GUEST_CHAT_COOKIE_NAME]);
  if (!payload || payload.type !== 'guest_chat') return null;
  return payload;
}

/**
 * CSRF guard for mutating API routes.
 * Allows requests with custom header `X-Requested-With: fetch` AND/OR matching Origin/Host.
 */
export function csrfProtect(req: Request, res: Response, next: NextFunction): void {
  const method = req.method.toUpperCase();
  if (method === 'GET' || method === 'HEAD' || method === 'OPTIONS') {
    next();
    return;
  }

  const origin = req.headers.origin;
  const host = (req.headers['x-forwarded-host'] as string | undefined)?.split(',')[0].trim() || req.headers.host;

  if (origin && host) {
    try {
      const originHost = new URL(origin).host;
      if (originHost === host) {
        next();
        return;
      }
      res.status(403).json({ error: 'Cross-origin request blocked.' });
      return;
    } catch {
      res.status(403).json({ error: 'Invalid Origin header.' });
      return;
    }
  }

  const xrw = req.headers['x-requested-with'];
  if (typeof xrw === 'string' && xrw.toLowerCase() === 'fetch') {
    next();
    return;
  }

  // Allow non-browser same-host requests if no Origin header is present and content-type is json
  if (!origin && req.headers['content-type']?.includes('application/json')) {
    next();
    return;
  }

  res.status(403).json({ error: 'Request verification failed.' });
}

export interface AuthedRequest extends Request {
  adminSession?: SessionPayload;
  customerSession?: SessionPayload;
}

export function requireAdmin(req: AuthedRequest, res: Response, next: NextFunction): void {
  const session = getAdminSession(req);
  if (!session) {
    res.status(401).json({ error: 'Admin authentication required.' });
    return;
  }
  req.adminSession = session;
  next();
}

export function requireSuperAdmin(req: AuthedRequest, res: Response, next: NextFunction): void {
  const session = getAdminSession(req);
  if (!session) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  if (session.role !== 'super_admin') {
    res.status(403).json({ error: 'Super Admin privileges required for this action.' });
    return;
  }
  req.adminSession = session;
  next();
}

export function requireCustomer(req: AuthedRequest, res: Response, next: NextFunction): void {
  const session = getCustomerSession(req);
  if (!session) {
    res.status(401).json({ error: 'Please sign in to continue.' });
    return;
  }
  req.customerSession = session;
  next();
}
