import { HOLD_MS, TRANSFER_HOLD_MS } from './dates';
import type { PaymentStatus } from './types';

export function formatMoney(value: number) {
  return new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: 'ARS',
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatDate(iso: string) {
  const [y, m, d] = iso.split('-');
  if (!y || !m || !d) return iso;
  return `${d}/${m}/${y}`;
}

export function formatDateTime(iso: string) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat('es-AR', {
    dateStyle: 'short',
    timeStyle: 'short',
    timeZone: 'America/Argentina/Buenos_Aires',
  }).format(date);
}

export function paymentLabel(status: PaymentStatus | string, createdAt?: string, paymentMethod?: string) {
  const hold = paymentMethod === 'transfer' ? TRANSFER_HOLD_MS : HOLD_MS;
  if (status === 'pending' && createdAt && Date.now() - Date.parse(createdAt) >= hold) {
    return 'Pendiente · cupo liberado';
  }
  const labels: Record<string, string> = {
    pending: 'Pendiente',
    approved: 'Aprobado',
    rejected: 'Rechazado',
    in_process: 'En proceso',
    cancelled: 'Cancelado',
    refunded: 'Reembolsado',
  };
  return labels[status] || status;
}

export function paymentDetailLabel(detail: string) {
  if (!detail) return '';
  const labels: Record<string, string> = {
    accredited: 'Acreditado',
    pending_contingency: 'En revisión',
    pending_waiting_payment: 'Esperando el pago',
    pending_review_manual: 'En revisión manual',
    pending_waiting_transfer: 'Esperando la transferencia',
    cc_rejected_insufficient_amount: 'Fondos insuficientes',
    cc_rejected_bad_filled_security_code: 'Código de seguridad incorrecto',
    cc_rejected_bad_filled_date: 'Vencimiento incorrecto',
    cc_rejected_bad_filled_other: 'Datos de la tarjeta incorrectos',
    cc_rejected_call_for_authorize: 'El banco pide autorización',
    cc_rejected_other_reason: 'Rechazado por el banco',
    rejected_by_bank: 'Rechazado por el banco',
    rejected_insufficient_data: 'Datos insuficientes',
    monto_distinto: 'El monto no coincide con la reserva',
    efectivo: 'Pagado en efectivo',
    transferencia: 'Transferencia',
  };
  if (detail.startsWith('transferencia:')) {
    const percent = Number(detail.slice('transferencia:'.length));
    return percent > 0 ? `Transferencia con ${percent}% de descuento` : 'Transferencia';
  }
  return labels[detail] || detail.replaceAll('_', ' ');
}

export function dayLabel(days: number) {
  return days === 1 ? '1 día' : `${days} días`;
}
