import 'server-only';
import { createHmac, timingSafeEqual } from 'crypto';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';

const COOKIE = 'ljs_session';
const WEEK = 60 * 60 * 24 * 7;

function secret() {
  return process.env.ADMIN_SECRET || 'ljs-dev-secret';
}

export function signSession() {
  const payload = Buffer.from(
    JSON.stringify({ role: 'admin', exp: Date.now() + WEEK * 1000 }),
  ).toString('base64url');
  const signature = createHmac('sha256', secret()).update(payload).digest('base64url');
  return `${payload}.${signature}`;
}

export function verifySession(token?: string) {
  if (!token) return false;
  const [payload, signature] = token.split('.');
  if (!payload || !signature) return false;
  const expected = createHmac('sha256', secret()).update(payload).digest('base64url');
  const left = Buffer.from(signature);
  const right = Buffer.from(expected);
  if (left.length !== right.length || !timingSafeEqual(left, right)) return false;
  try {
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString()) as { role?: string; exp?: number };
    return data.role === 'admin' && typeof data.exp === 'number' && data.exp > Date.now();
  } catch {
    return false;
  }
}

export function getSession() {
  return verifySession(cookies().get(COOKIE)?.value);
}

export function requireAdmin() {
  if (!getSession()) return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
  return null;
}

export function checkPassword(input: string) {
  const expected = process.env.ADMIN_PASSWORD || '';
  if (expected.length < 6) return 'config' as const;
  if (!input || input.length > 200) return 'bad' as const;
  const left = createHmac('sha256', secret()).update(input).digest();
  const right = createHmac('sha256', secret()).update(expected).digest();
  return timingSafeEqual(left, right) ? ('ok' as const) : ('bad' as const);
}

export function browserIsHttps(request: Request) {
  const origin = request.headers.get('origin') || request.headers.get('referer') || '';
  if (origin.startsWith('https://')) return true;
  if (origin.startsWith('http://')) return false;
  const forwarded = request.headers.get('x-forwarded-proto') || '';
  return forwarded.split(',')[0].trim().toLowerCase() === 'https';
}

export function setSessionCookie(secure: boolean) {
  cookies().set(COOKIE, signSession(), {
    httpOnly: true,
    sameSite: 'lax',
    secure,
    path: '/',
    maxAge: WEEK,
  });
}

export function clearSessionCookie(secure: boolean) {
  cookies().set(COOKIE, '', {
    httpOnly: true,
    sameSite: 'lax',
    secure,
    path: '/',
    maxAge: 0,
  });
}
