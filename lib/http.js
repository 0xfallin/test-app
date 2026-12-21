import { NextResponse } from 'next/server';
import { getCurrentUser } from './auth.js';
import { AppError } from './finance.js';

export function json(data, status = 200) {
  return NextResponse.json(data, { status, headers: { 'Cache-Control': 'no-store' } });
}

export function err(message, status = 400, extra = {}) {
  return NextResponse.json({ error: message, ...extra }, { status, headers: { 'Cache-Control': 'no-store' } });
}

export async function readJson(req) {
  try {
    return await req.json();
  } catch {
    return {};
  }
}

export async function requireUser() {
  const user = await getCurrentUser();
  if (!user) return { user: null, res: err('Please sign in to continue.', 401) };
  return { user, res: null };
}

export async function requireAdmin() {
  const user = await getCurrentUser();
  if (!user) return { user: null, res: err('Please sign in to continue.', 401) };
  if (user.role !== 'admin' && user.role !== 'csr') return { user: null, res: err('Admin access required.', 403) };
  return { user, res: null };
}

export async function handle(fn) {
  try {
    return await fn();
  } catch (e) {
    if (e instanceof AppError) return err(e.message, e.status, e.code ? { code: e.code } : {});
    console.error('[api]', e);
    const message = process.env.NODE_ENV === 'production' ? 'Something went wrong. Try again.' : (e?.message || 'Something went wrong. Try again.');
    return err(message, 500);
  }
}

export function normalizeUsername(input) {
  const s = String(input || '').trim().toLowerCase();
  if (/[a-z_]/.test(s)) {
    if (/^[a-z_][a-z0-9_]{2,29}$/.test(s)) return s;
    return '';
  }
  let t = s.replace(/\D/g, '');
  if (t.startsWith('63') && t.length === 12) t = t.slice(2);
  else if (t.startsWith('0') && t.length === 11) t = t.slice(1);
  return /^9\d{9}$/.test(t) ? t : '';
}

export function displayPhone(username) {
  const s = String(username || '');
  if (/^9\d{9}$/.test(s)) return `+63 ${s.slice(0, 3)} ${s.slice(3, 6)} ${s.slice(6)}`;
  return s;
}

export function baseUrl(req) {
  try {
    const u = new URL(req.url);
    return u.origin;
  } catch {
    return process.env.NEXT_PUBLIC_SITE_URL || '';
  }
}
