import { NextResponse } from 'next/server';
import { browserIsHttps, clearSessionCookie } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  clearSessionCookie(browserIsHttps(request));
  return NextResponse.json({ ok: true });
}
