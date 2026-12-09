import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { validateCustomer } from '@/lib/booking';
import { createWalkIn } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  const denied = requireAdmin();
  if (denied) return denied;

  const body = (await request.json().catch(() => null)) as {
    costumeId?: string;
    kind?: string;
    startDate?: string;
    endDate?: string;
    customerName?: string;
    email?: string;
    phone?: string;
    notes?: string;
  } | null;
  if (!body) return NextResponse.json({ error: 'Pedido inválido.' }, { status: 400 });

  const kind = body.kind === 'sale' ? 'sale' : 'rental';
  const customer = validateCustomer(
    {
      customerName: String(body.customerName || ''),
      email: String(body.email || ''),
      phone: String(body.phone || ''),
      notes: String(body.notes || ''),
    },
    { emailOptional: true },
  );
  if ('error' in customer) return NextResponse.json({ error: customer.error }, { status: 400 });

  const created = await createWalkIn({
    costumeId: String(body.costumeId || ''),
    kind,
    startDate: String(body.startDate || ''),
    endDate: String(body.endDate || ''),
    ...customer,
  });
  if ('error' in created) return NextResponse.json({ error: created.error }, { status: 409 });
  return NextResponse.json({ reservation: created.reservation });
}
