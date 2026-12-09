import { mpConfigured } from '@/lib/config';

export function MpBanner() {
  if (mpConfigured()) return null;
  return (
    <p className="mb-6 rounded-2xl border border-amber-200/20 bg-amber-200/10 px-4 py-3 text-sm text-amber-100">
      Mercado Pago no está configurado. Las reservas se pueden simular, pero todavía no se cobran. Agregá <span className="font-mono">MP_ACCESS_TOKEN</span> en <span className="font-mono">.env.local</span>.
    </p>
  );
}
