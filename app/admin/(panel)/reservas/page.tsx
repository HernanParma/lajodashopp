import { ReservationsPanel } from '@/components/ReservationsPanel';
import { WalkInForm } from '@/components/WalkInForm';
import { mpConfigured } from '@/lib/config';
import { todayAR } from '@/lib/dates';
import { listCostumes, listPromos, listReservations } from '@/lib/db';

export const dynamic = 'force-dynamic';

export default async function ReservationsPage() {
  const [reservations, costumes, promos] = await Promise.all([listReservations(), listCostumes(true), listPromos()]);
  return (
    <main>
      <h1 className="text-4xl">Reservas y ventas</h1>
      <p className="mt-2 max-w-xl text-sm text-mist">
        Cada operación muestra el estado del pago. Con Mercado Pago conectado, “Actualizar pago” consulta la confirmación más reciente.
      </p>
      <WalkInForm
        today={todayAR()}
        promos={promos}
        costumes={costumes.map((costume) => ({
          id: costume.id,
          name: costume.name,
          rentalPrice: costume.rentalPrice,
          salePrice: costume.salePrice,
        }))}
      />
      <ReservationsPanel reservations={reservations} mpConfigured={mpConfigured()} />
    </main>
  );
}
