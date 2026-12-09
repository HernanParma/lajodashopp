import 'server-only';
import { mpConfigured } from './config';
import { applyPayment, getReservation } from './db';
import { fetchPayment, findPayment } from './mercadopago';

export async function syncReservation(reservationId: string, paymentId?: string) {
  const current = await getReservation(reservationId);
  if (!current || current.paymentMethod === 'transfer' || !mpConfigured()) return current;
  try {
    const payment = paymentId ? await fetchPayment(paymentId) : await findPayment(reservationId);
    if (!payment) return current;
    return (await applyPayment(reservationId, payment)) || current;
  } catch (error) {
    console.error('No se pudo sincronizar el pago de Mercado Pago.', error);
    return current;
  }
}
