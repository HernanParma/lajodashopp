import { NextResponse } from 'next/server';
import { browserIsHttps, checkPassword, setSessionCookie } from '@/lib/auth';

export const dynamic = 'force-dynamic';

let fails = 0;
let lockedUntil = 0;

export async function POST(request: Request) {
  if (Date.now() < lockedUntil) {
    return NextResponse.json({ error: 'Demasiados intentos. Esperá unos minutos.' }, { status: 429 });
  }

  const body = (await request.json().catch(() => null)) as { password?: string } | null;
  const result = checkPassword(String(body?.password || ''));
  if (result === 'config') {
    return NextResponse.json({ error: 'Falta configurar ADMIN_PASSWORD en el servidor.' }, { status: 500 });
  }
  if (result !== 'ok') {
    fails += 1;
    if (fails >= 8) {
      lockedUntil = Date.now() + 5 * 60 * 1000;
      fails = 0;
    }
    return NextResponse.json({ error: 'Clave incorrecta.' }, { status: 401 });
  }

  fails = 0;
  setSessionCookie(browserIsHttps(request));
  return NextResponse.json({ ok: true });
}
