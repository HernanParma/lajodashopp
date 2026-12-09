import { addDays, HOLD_MS, isIsoDate, MAX_DAYS, todayAR, TRANSFER_HOLD_MS } from './dates';
import { billRental, type PromoRule } from './promos';
import type { Costume, PaymentStatus, Quote, Reservation } from './types';

function emptyQuote(message: string, extra?: Partial<Quote>): Quote {
  return { ok: false, available: false, days: 0, calendarDays: 0, total: 0, promoName: '', message, ...extra };
}

export function mapStatus(status: string): PaymentStatus {
  switch (status) {
    case 'approved':
      return 'approved';
    case 'rejected':
      return 'rejected';
    case 'cancelled':
      return 'cancelled';
    case 'refunded':
    case 'charged_back':
      return 'refunded';
    case 'in_process':
    case 'in_mediation':
    case 'authorized':
      return 'in_process';
    default:
      return 'pending';
  }
}

export function isBlocking(reservation: Reservation, now = Date.now()) {
  if (reservation.paymentStatus === 'approved' || reservation.paymentStatus === 'in_process') return true;
  if (reservation.paymentStatus === 'pending') {
    const hold = reservation.paymentMethod === 'transfer' ? TRANSFER_HOLD_MS : HOLD_MS;
    return now - Date.parse(reservation.createdAt) < hold;
  }
  return false;
}

export function overlaps(start: string, end: string, otherStart: string, otherEnd: string) {
  return start <= otherEnd && otherStart <= end;
}

export function isSale(reservation: Reservation) {
  return reservation.kind === 'sale';
}

export function salesInUse(reservations: Reservation[], costumeId: string, now = Date.now(), ignoreId?: string) {
  return reservations.filter(
    (reservation) =>
      reservation.costumeId === costumeId &&
      reservation.id !== ignoreId &&
      isSale(reservation) &&
      isBlocking(reservation, now),
  ).length;
}

export function rentalPeak(reservations: Reservation[], costumeId: string, now = Date.now(), ignoreId?: string) {
  const today = todayAR(new Date(now));
  const events: { date: string; delta: number }[] = [];
  for (const reservation of reservations) {
    if (reservation.costumeId !== costumeId || reservation.id === ignoreId || isSale(reservation)) continue;
    if (!isBlocking(reservation, now) || !isIsoDate(reservation.startDate) || !isIsoDate(reservation.endDate)) continue;
    if (reservation.endDate < today) continue;
    events.push({ date: reservation.startDate, delta: 1 });
    events.push({ date: addDays(reservation.endDate, 1), delta: -1 });
  }
  events.sort((a, b) => (a.date === b.date ? a.delta - b.delta : a.date < b.date ? -1 : 1));
  let current = 0;
  let peak = 0;
  for (const event of events) {
    current += event.delta;
    if (current > peak) peak = current;
  }
  return peak;
}

export function unitsForRent(costume: Costume, reservations: Reservation[], now = Date.now(), ignoreId?: string) {
  return Math.max(0, costume.units - salesInUse(reservations, costume.id, now, ignoreId));
}

export function quoteSale(costume: Costume | undefined, reservations: Reservation[], ignoreId?: string): Quote {
  if (!costume || !costume.active) {
    return emptyQuote('Ese disfraz no está disponible.');
  }
  if (!costume.salePrice) {
    return emptyQuote('Ese disfraz no está a la venta.');
  }
  const left = costume.units - salesInUse(reservations, costume.id, Date.now(), ignoreId) - rentalPeak(reservations, costume.id, Date.now(), ignoreId);
  if (left < 1) {
    return emptyQuote('No hay unidades libres para vender.', { ok: true, total: costume.salePrice });
  }
  return emptyQuote('Disponible para comprar.', { ok: true, available: true, total: costume.salePrice });
}

export function validateCustomer(
  input: {
    customerName: string;
    email: string;
    phone: string;
    notes: string;
  },
  options?: { emailOptional?: boolean },
) {
  const customerName = input.customerName.trim().replace(/\s+/g, ' ');
  const email = input.email.trim().toLowerCase();
  const phone = input.phone.trim();
  const notes = input.notes.trim();

  if (customerName.length < 3 || customerName.length > 80) {
    return { error: 'Ingresá tu nombre completo.' };
  }
  if (email || !options?.emailOptional) {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 120) {
      return { error: 'Ingresá un email válido.' };
    }
  }
  if (phone.replace(/\D/g, '').length < 8 || phone.length > 30) {
    return { error: 'Ingresá un teléfono válido, con código de área.' };
  }
  if (notes.length > 400) {
    return { error: 'La nota es demasiado larga.' };
  }
  return { customerName, email, phone, notes };
}

export function quoteCostume(
  costume: Costume | undefined,
  reservations: Reservation[],
  start: string,
  end: string,
  ignoreId?: string,
  promos: PromoRule[] = [],
): Quote {
  if (!costume || !costume.active) {
    return emptyQuote('Ese disfraz no está disponible.');
  }

  const today = todayAR();
  const max = addDays(today, 365);
  if (!isIsoDate(start) || !isIsoDate(end)) {
    return emptyQuote('Elegí un rango de fechas válido.');
  }
  if (start < today) {
    return emptyQuote('La fecha de retiro no puede ser anterior a hoy.');
  }
  if (start > max || end > max) {
    return emptyQuote('Elegí fechas dentro del próximo año.');
  }
  if (end < start) {
    return emptyQuote('La devolución tiene que ser el mismo día o después del retiro.');
  }

  const pricing = billRental(start, end, promos);
  const calendarDays = pricing.calendarDays;
  const days = pricing.billedDays;
  if (calendarDays > MAX_DAYS) {
    return emptyQuote(`El alquiler máximo es de ${MAX_DAYS} días.`, { days, calendarDays });
  }

  const total = days * costume.rentalPrice;
  const promoNote = pricing.promoName
    ? `${pricing.promoName}: se cobran ${days} días en vez de ${calendarDays}. `
    : '';
  const rentable = unitsForRent(costume, reservations, Date.now(), ignoreId);
  const used = reservations.filter(
    (reservation) =>
      reservation.costumeId === costume.id &&
      reservation.id !== ignoreId &&
      !isSale(reservation) &&
      isBlocking(reservation) &&
      overlaps(start, end, reservation.startDate, reservation.endDate),
  ).length;

  if (rentable < 1) {
    return emptyQuote('No quedan unidades de ese disfraz.', { ok: true, days, calendarDays, total, promoName: pricing.promoName });
  }

  if (used >= rentable) {
    return emptyQuote(`${promoNote}Esas fechas ya están reservadas. Probá con otros días.`, {
      ok: true,
      days,
      calendarDays,
      total,
      promoName: pricing.promoName,
    });
  }

  const left = rentable - used;
  const availability = left > 1 ? `Hay ${left} unidades libres para esas fechas.` : 'Disponible para esas fechas.';
  return emptyQuote(`${promoNote}${availability}`, {
    ok: true,
    available: true,
    days,
    calendarDays,
    total,
    promoName: pricing.promoName,
  });
}
