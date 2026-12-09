import { createHmac, timingSafeEqual } from 'crypto';
import { NextResponse } from 'next/server';
import { applyPayment } from '@/lib/db';
import { fetchPayment } from '@/lib/mercadopago';

export const dynamic = 'force-dynamic';

function signatureOk(request: Request, dataId: string) {
  const secret = process.env.MP_WEBHOOK_SECRET;
  if (!secret) return true;
  const signature = request.headers.get('x-signature') || '';
  const requestId = request.headers.get('x-request-id') || '';
  const parts = new Map<string, string>();
  for (const piece of signature.split(',')) {
    const [key, value] = piece.split('=');
    if (key && value) parts.set(key.trim(), value.trim());
  }
  const ts = parts.get('ts');
  const v1 = parts.get('v1');
  if (!ts || !v1) return false;
  const manifest = `id:${dataId};request-id:${requestId};ts:${ts};`;
  const hash = createHmac('sha256', secret).update(manifest).digest('hex');
  const left = Buffer.from(hash);
  const right = Buffer.from(v1);
  if (left.length !== right.length) return false;
  return timingSafeEqual(left, right);
}

export async function POST(request: Request) {
  const url = new URL(request.url);
  const body = (await request.json().catch(() => null)) as { type?: string; data?: { id?: string | number } } | null;
  const topic = url.searchParams.get('topic') || url.searchParams.get('type') || body?.type || '';
  if (topic && !topic.includes('payment')) return NextResponse.json({ ok: true });

  const dataId = url.searchParams.get('data.id') || url.searchParams.get('id') || (body?.data?.id ? String(body.data.id) : '');
  if (!dataId) return NextResponse.json({ ok: true });
  if (!signatureOk(request, dataId)) return NextResponse.json({ error: 'Firma inválida' }, { status: 401 });

  try {
    const payment = await fetchPayment(dataId);
    if (payment?.external_reference) await applyPayment(payment.external_reference, payment);
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('Webhook de Mercado Pago sin procesar.', error);
    return NextResponse.json({ error: 'Reintentar' }, { status: 500 });
  }
}
