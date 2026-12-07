import crypto from 'crypto';
import type { NextFunction, Request, Response } from 'express';
import { loadDatabase, sanitizeUser } from './store.ts';
import type { AdminPermission, User } from '../src/types.ts';

const FALLBACK_SESSION_SECRET = crypto.randomBytes(32).toString('hex');

function getSessionSecret(): string {
  return process.env.SESSION_SECRET?.trim() || FALLBACK_SESSION_SECRET;
}

export function hashPassword(password: string, existingSalt?: string): { hash: string; salt: string } {
  const salt = existingSalt || crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return { hash, salt };
}

export function verifyPassword(password: string, storedHash: string, salt: string): boolean {
  if (!storedHash || !salt) return false;
  const candidate = crypto.scryptSync(password, salt, 64);
  const target = Buffer.from(storedHash, 'hex');
  if (candidate.length !== target.length) return false;
  return crypto.timingSafeEqual(candidate, target);
}

export function timingSafeEqualStrings(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) {
    return false;
  }
  return crypto.timingSafeEqual(bufA, bufB);
}

export interface TokenPayload {
  sub: string;
  role: User['role'];
  email: string;
  exp: number;
}

export function signAuthToken(payload: Omit<TokenPayload, 'exp'>): string {
  const fullPayload: TokenPayload = {
    ...payload,
    exp: Date.now() + 1000 * 60 * 60 * 24 * 7, // 7 days
  };
  const encoded = Buffer.from(JSON.stringify(fullPayload), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(encoded)
    .digest('base64url');
  return `${encoded}.${sig}`;
}

export function verifyAuthToken(token: string): TokenPayload | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(encoded)
    .digest('base64url');
  if (!timingSafeEqualStrings(sig, expectedSig)) return null;
  try {
    const payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as TokenPayload;
    if (!payload.exp || payload.exp < Date.now()) return null;
    return payload;
  } catch {
    return null;
  }
}

export interface AuthenticatedRequest extends Request {
  authUser?: User;
}

export function resolveOptionalUser(req: Request): User | null {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.slice(7).trim();
  const payload = verifyAuthToken(token);
  if (!payload) return null;

  const db = loadDatabase();
  if (payload.sub === 'super_admin') {
    return {
      id: 'super_admin',
      name: 'Vérano Super Admin',
      email: db.adminConfig.email,
      phone: db.siteContent.contactPhone,
      role: 'super_admin',
      permissions: ['analytics', 'crm', 'orders', 'catalog', 'distributors', 'tasks', 'employees', 'cms'],
      active: true,
      createdAt: new Date().toISOString(),
    };
  }
  const found = db.users.find((u) => u.id === payload.sub && u.active);
  return found ? sanitizeUser(found) : null;
}

export function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  const user = resolveOptionalUser(req);
  if (!user) {
    res.status(401).json({ error: 'Authentication required. Please sign in.' });
    return;
  }
  req.authUser = user;
  next();
}

export function requireAdminPermission(permission?: AdminPermission) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    const user = resolveOptionalUser(req);
    if (!user) {
      res.status(401).json({ error: 'Admin authentication required.' });
      return;
    }
    if (user.role === 'customer') {
      res.status(403).json({ error: 'Forbidden: Staff or Administrator clearance required.' });
      return;
    }
    if (
      user.role !== 'super_admin' &&
      permission &&
      !user.permissions.includes(permission)
    ) {
      res.status(403).json({ error: `Forbidden: Missing '${permission}' permission.` });
      return;
    }
    req.authUser = user;
    next();
  };
}
