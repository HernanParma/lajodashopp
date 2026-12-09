import { PaymentSettingsForm } from '@/components/PaymentSettingsForm';
import { getSettings } from '@/lib/db';

export const dynamic = 'force-dynamic';

export default async function PaymentsPage() {
  const settings = await getSettings();
  return (
    <main>
      <h1 className="text-4xl">Pagos</h1>
      <p className="mt-2 max-w-xl text-sm text-mist">
        Mercado Pago sigue disponible. Si cargás un alias, el cliente también puede transferir y se le aplica el descuento.
      </p>
      <PaymentSettingsForm settings={settings} />
    </main>
  );
}
