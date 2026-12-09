import { NextResponse } from 'next/server';
import { quote } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const url = new URL(request.url);
  const costumeId = url.searchParams.get('costumeId') || '';
  const start = url.searchParams.get('start') || '';
  const end = url.searchParams.get('end') || '';
  const kind = url.searchParams.get('kind') === 'sale' ? 'sale' : 'rental';
  const result = await quote(costumeId, start, end, kind);
  return NextResponse.json(result);
}
