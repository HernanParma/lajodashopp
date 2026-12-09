import 'server-only';
import { MercadoPagoConfig, Payment, Preference } from 'mercadopago';
import { siteUrl } from './config';
import type { MpPayment, Reservation } from './types';

function client() {
  const accessToken = process.env.MP_ACCESS_TOKEN;
  if (!accessToken) return null;
  return new MercadoPagoConfig({ accessToken });
}

function normalize(data: {
  id?: number | string;
  status?: string;
  status_detail?: string;
  external_reference?: string;
  transaction_amount?: number;
}): MpPayment {
  return {
    id: data.id,
    status: data.status,
    status_detail: data.status_detail,
    external_reference: data.external_reference,
    transaction_amount: data.transaction_amount,
  };
}

export async function createPreference(reservation: Reservation) {
  const mercadoPago = client();
  if (!mercadoPago) throw new Error('Falta MP_ACCESS_TOKEN.');

  const base = siteUrl();
  const secure = base.startsWith('https://');
  const [first, ...rest] = reservation.customerName.split(' ');
  const surname = rest.join(' ');
  const preference = new Preference(mercadoPago);
  const result = await preference.create({
    body: {
      items: [
        {
          id: reservation.costumeId,
          title: (reservation.kind === 'sale'
            ? `Compra ${reservation.costumeName}`
            : `Alquiler ${reservation.costumeName} (${reservation.days} ${reservation.days === 1 ? 'día' : 'días'})`
          ).slice(0, 200),
          quantity: 1,
          unit_price: reservation.total,
          currency_id: 'ARS',
        },
      ],
      payer: {
        name: first,
        email: reservation.email,
        ...(surname ? { surname } : {}),
      },
      external_reference: reservation.id,
      metadata: { reservation_id: reservation.id, code: reservation.code },
      back_urls: {
        success: `${base}/reserva/resultado`,
        failure: `${base}/reserva/resultado`,
        pending: `${base}/reserva/resultado`,
      },
      ...(secure
        ? { auto_return: 'approved' as const, notification_url: `${base}/api/webhooks/mercadopago` }
        : {}),
      statement_descriptor: 'LA JODAS SHOPP',
      date_of_expiration: new Date(Date.now() + 30 * 60 * 1000).toISOString(),
    },
  });

  const sandbox = process.env.MP_SANDBOX !== 'false';
  const initPoint = sandbox ? result.sandbox_init_point || result.init_point : result.init_point;
  if (!result.id || !initPoint) throw new Error('Mercado Pago no devolvió el enlace de pago.');
  return { id: result.id, initPoint };
}

export async function fetchPayment(id: string) {
  const mercadoPago = client();
  if (!mercadoPago) return null;
  const payment = new Payment(mercadoPago);
  return normalize(await payment.get({ id }));
}

export async function findPayment(reservationId: string) {
  const mercadoPago = client();
  if (!mercadoPago) return null;
  const payment = new Payment(mercadoPago);
  const result = await payment.search({
    options: {
      external_reference: reservationId,
      sort: 'date_created',
      criteria: 'desc',
    },
  });
  const first = result.results?.[0];
  return first ? normalize(first) : null;
}
