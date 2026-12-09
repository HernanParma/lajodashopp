import 'server-only';
import fs from 'fs';
import path from 'path';
import { isSale, mapStatus, quoteCostume, quoteSale, rentalPeak, salesInUse } from './booking';
import { defaultPromo } from './promos';
import { seedCostumes } from './seed';
import { cleanAlias, transferCharge } from './transfer';
import type { Costume, CostumeInput, MpPayment, Promo, Reservation, ShopSettings, Store } from './types';

const dataDir = path.join(process.cwd(), 'data');
const file = path.join(dataDir, 'store.json');

let chain: Promise<unknown> = Promise.resolve();

function withLock<T>(fn: () => T): Promise<T> {
  const run = chain.then(fn);
  chain = run.then(
    () => undefined,
    () => undefined,
  );
  return run;
}

function write(store: Store) {
  fs.mkdirSync(dataDir, { recursive: true });
  const tmp = `${file}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(store, null, 2));
  try {
    if (fs.existsSync(file)) fs.rmSync(file);
    fs.renameSync(tmp, file);
  } catch {
    fs.writeFileSync(file, JSON.stringify(store, null, 2));
    fs.rmSync(tmp, { force: true });
  }
}

function normalize(store: Store) {
  store.costumes = store.costumes.map((costume) => ({
    ...costume,
    salePrice: Number(costume.salePrice) > 0 ? Math.round(Number(costume.salePrice)) : 0,
  }));
  store.reservations = store.reservations.map((reservation) => ({
    ...reservation,
    kind: reservation.kind === 'sale' ? 'sale' : 'rental',
    channel: reservation.channel === 'in_person' ? 'in_person' : 'online',
    paymentMethod:
      reservation.paymentMethod === 'cash' ? 'cash' : reservation.paymentMethod === 'transfer' ? 'transfer' : 'mercadopago',
  }));
  store.promos = Array.isArray(store.promos) ? store.promos.map(normalizePromo) : [defaultPromo()];
  store.settings = normalizeSettings(store.settings);
  return store;
}

function normalizeSettings(settings?: Partial<ShopSettings>): ShopSettings {
  const discount = Math.round(Number(settings?.transferDiscount) || 0);
  return {
    transferAlias: cleanAlias(String(settings?.transferAlias || '')).slice(0, 40),
    transferDiscount: discount >= 0 && discount <= 90 ? discount : 0,
  };
}

function normalizePromo(promo: Promo): Promo {
  const startWeekday = Math.round(Number(promo.startWeekday));
  const endWeekday = Math.round(Number(promo.endWeekday));
  const chargeDays = Math.round(Number(promo.chargeDays));
  return {
    id: promo.id || crypto.randomUUID(),
    name: String(promo.name || 'Promo').slice(0, 60),
    active: promo.active !== false,
    startWeekday: startWeekday >= 0 && startWeekday <= 6 ? startWeekday : 5,
    endWeekday: endWeekday >= 0 && endWeekday <= 6 ? endWeekday : 1,
    chargeDays: chargeDays >= 1 && chargeDays <= 7 ? chargeDays : 3,
    createdAt: promo.createdAt || new Date().toISOString(),
  };
}

function read(): Store {
  try {
    const parsed = JSON.parse(fs.readFileSync(file, 'utf8')) as Store;
    if (!Array.isArray(parsed.costumes) || !Array.isArray(parsed.reservations)) {
      throw new Error('El archivo de datos está dañado.');
    }
    parsed.seq = parsed.seq || parsed.reservations.length;
    return normalize(parsed);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error;
    const initial: Store = {
      costumes: seedCostumes(),
      reservations: [],
      promos: [defaultPromo()],
      settings: { transferAlias: '', transferDiscount: 0 },
      seq: 0,
    };
    write(initial);
    return initial;
  }
}

export async function listCostumes(includeInactive = false) {
  return withLock(() =>
    read()
      .costumes.filter((costume) => includeInactive || costume.active)
      .sort((a, b) => Number(b.featured) - Number(a.featured) || a.name.localeCompare(b.name, 'es')),
  );
}

export async function getCostume(id: string) {
  return withLock(() => read().costumes.find((costume) => costume.id === id) || null);
}

export async function createCostume(input: CostumeInput) {
  return withLock(() => {
    const store = read();
    const costume: Costume = { ...input, id: crypto.randomUUID(), createdAt: new Date().toISOString() };
    store.costumes.unshift(costume);
    write(store);
    return costume;
  });
}

export async function updateCostume(id: string, input: CostumeInput) {
  return withLock(() => {
    const store = read();
    const index = store.costumes.findIndex((costume) => costume.id === id);
    if (index < 0) return null;
    const next: Costume = { ...store.costumes[index], ...input, id, createdAt: store.costumes[index].createdAt };
    store.costumes[index] = next;
    write(store);
    return next;
  });
}

export async function deleteCostume(id: string) {
  return withLock(() => {
    const store = read();
    const before = store.costumes.length;
    store.costumes = store.costumes.filter((costume) => costume.id !== id);
    if (store.costumes.length === before) return false;
    write(store);
    return true;
  });
}

export async function listReservations() {
  return withLock(() =>
    [...read().reservations].sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
  );
}

export async function getReservation(id: string) {
  return withLock(() => read().reservations.find((reservation) => reservation.id === id) || null);
}

export async function quote(costumeId: string, start: string, end: string, kind: 'rental' | 'sale' = 'rental') {
  return withLock(() => {
    const store = read();
    const costume = store.costumes.find((item) => item.id === costumeId);
    if (kind === 'sale') return quoteSale(costume, store.reservations);
    return quoteCostume(costume, store.reservations, start, end, undefined, store.promos);
  });
}

export async function createReservation(input: {
  costumeId: string;
  customerName: string;
  email: string;
  phone: string;
  notes: string;
  startDate: string;
  endDate: string;
  kind?: 'rental' | 'sale';
  paymentMethod?: 'mercadopago' | 'transfer';
}) {
  return withLock(() => {
    const store = read();
    const costume = store.costumes.find((item) => item.id === input.costumeId);
    const kind = input.kind === 'sale' ? 'sale' : 'rental';
    const own = store.reservations.find(
      (reservation) =>
        reservation.costumeId === input.costumeId &&
        reservation.email === input.email &&
        reservation.email !== '' &&
        reservation.kind === kind &&
        (kind === 'sale' || (reservation.startDate === input.startDate && reservation.endDate === input.endDate)) &&
        reservation.paymentStatus === 'pending' &&
        reservation.channel !== 'in_person',
    );
    const quoteResult =
      kind === 'sale'
        ? quoteSale(costume, store.reservations, own?.id)
        : quoteCostume(costume, store.reservations, input.startDate, input.endDate, own?.id, store.promos);
    if (!quoteResult.ok || !quoteResult.available || !costume) {
      return { error: quoteResult.message || 'No disponible.' } as const;
    }

    const method = input.paymentMethod === 'transfer' ? 'transfer' : 'mercadopago';
    if (method === 'transfer' && !store.settings.transferAlias) {
      return { error: 'La transferencia no está habilitada.' } as const;
    }
    const charge = method === 'transfer' ? transferCharge(quoteResult.total, store.settings.transferDiscount) : null;
    const total = charge ? charge.total : quoteResult.total;
    const detail = charge ? `transferencia:${charge.discount}:${store.settings.transferAlias}` : '';

    const now = new Date().toISOString();
    if (own) {
      own.customerName = input.customerName;
      own.phone = input.phone;
      own.notes = input.notes;
      own.days = quoteResult.days;
      own.total = total;
      own.costumeName = costume.name;
      own.paymentMethod = method;
      own.paymentDetail = detail;
      if (method === 'transfer') own.preferenceId = '';
      own.updatedAt = now;
      write(store);
      return { reservation: own } as const;
    }

    store.seq += 1;
    const reservation: Reservation = {
      id: crypto.randomUUID(),
      code: `LJS-${String(store.seq).padStart(4, '0')}`,
      costumeId: costume.id,
      costumeName: costume.name,
      customerName: input.customerName,
      email: input.email,
      phone: input.phone,
      notes: input.notes,
      kind,
      channel: 'online',
      paymentMethod: method,
      startDate: kind === 'sale' ? '' : input.startDate,
      endDate: kind === 'sale' ? '' : input.endDate,
      days: quoteResult.days,
      total,
      paymentStatus: 'pending',
      paymentId: '',
      preferenceId: '',
      paymentDetail: detail,
      attention: false,
      createdAt: now,
      updatedAt: now,
      paidAt: '',
    };
    store.reservations.push(reservation);
    write(store);
    return { reservation } as const;
  });
}

export async function createWalkIn(input: {
  costumeId: string;
  customerName: string;
  email: string;
  phone: string;
  notes: string;
  startDate: string;
  endDate: string;
  kind: 'rental' | 'sale';
}) {
  return withLock(() => {
    const store = read();
    const costume = store.costumes.find((item) => item.id === input.costumeId);
    const quoteResult =
      input.kind === 'sale'
        ? quoteSale(costume, store.reservations)
        : quoteCostume(costume, store.reservations, input.startDate, input.endDate, undefined, store.promos);
    if (!quoteResult.ok || !quoteResult.available || !costume) {
      return { error: quoteResult.message || 'No disponible.' } as const;
    }

    const now = new Date().toISOString();
    store.seq += 1;
    const reservation: Reservation = {
      id: crypto.randomUUID(),
      code: `LJS-${String(store.seq).padStart(4, '0')}`,
      costumeId: costume.id,
      costumeName: costume.name,
      customerName: input.customerName,
      email: input.email,
      phone: input.phone,
      notes: input.notes,
      kind: input.kind,
      channel: 'in_person',
      paymentMethod: 'cash',
      startDate: input.kind === 'sale' ? '' : input.startDate,
      endDate: input.kind === 'sale' ? '' : input.endDate,
      days: quoteResult.days,
      total: quoteResult.total,
      paymentStatus: 'approved',
      paymentId: '',
      preferenceId: '',
      paymentDetail: 'efectivo',
      attention: false,
      createdAt: now,
      updatedAt: now,
      paidAt: now,
    };
    store.reservations.push(reservation);
    write(store);
    return { reservation } as const;
  });
}

export async function attachPreference(id: string, preferenceId: string) {
  return withLock(() => {
    const store = read();
    const reservation = store.reservations.find((item) => item.id === id);
    if (!reservation) return null;
    reservation.preferenceId = preferenceId;
    reservation.updatedAt = new Date().toISOString();
    write(store);
    return reservation;
  });
}

export async function failReservation(id: string, detail: string) {
  return withLock(() => {
    const store = read();
    const reservation = store.reservations.find((item) => item.id === id);
    if (!reservation || reservation.paymentStatus === 'approved') return reservation || null;
    reservation.paymentStatus = 'cancelled';
    reservation.paymentDetail = detail;
    reservation.updatedAt = new Date().toISOString();
    write(store);
    return reservation;
  });
}

export async function cancelReservation(id: string) {
  return withLock(() => {
    const store = read();
    const reservation = store.reservations.find((item) => item.id === id);
    if (!reservation) return null;
    const manual = reservation.paymentMethod === 'cash' || reservation.paymentMethod === 'transfer';
    if ((reservation.paymentStatus === 'approved' || reservation.paymentStatus === 'refunded') && !manual) return reservation;
    reservation.paymentStatus = 'cancelled';
    reservation.paymentDetail = 'Cancelada desde el panel';
    reservation.updatedAt = new Date().toISOString();
    write(store);
    return reservation;
  });
}

export async function applyPayment(reservationId: string, payment: MpPayment) {
  return withLock(() => {
    const store = read();
    const reservation = store.reservations.find((item) => item.id === reservationId);
    if (!reservation || reservation.paymentMethod === 'transfer') return reservation || null;
    if (payment.external_reference && payment.external_reference !== reservationId) return reservation;
    if (!payment.status) return reservation;

    let status = mapStatus(payment.status);
    let detail = payment.status_detail || '';
    const amount = payment.transaction_amount;
    const mismatch = typeof amount === 'number' && Math.abs(amount - reservation.total) > 1;

    if (reservation.paymentStatus === 'approved' && status !== 'approved' && status !== 'refunded' && status !== 'cancelled') {
      return reservation;
    }

    if (mismatch && status === 'approved') {
      status = 'in_process';
      detail = 'monto_distinto';
      reservation.attention = true;
    }

    if (status === 'approved') {
      const costume = store.costumes.find((item) => item.id === reservation.costumeId);
      if (costume) {
        const sold = salesInUse(store.reservations, costume.id, Date.now(), reservation.id);
        const peak = rentalPeak(store.reservations, costume.id, Date.now(), reservation.id);
        const tight = isSale(reservation)
          ? sold + peak >= costume.units
          : store.reservations.filter(
              (other) =>
                other.id !== reservation.id &&
                other.costumeId === costume.id &&
                !isSale(other) &&
                (other.paymentStatus === 'approved' || other.paymentStatus === 'in_process') &&
                other.endDate >= reservation.startDate &&
                reservation.endDate >= other.startDate,
            ).length +
              sold >=
            costume.units;
        if (tight) reservation.attention = true;
      }
      if (!reservation.paidAt) reservation.paidAt = new Date().toISOString();
    }

    reservation.paymentStatus = status;
    reservation.paymentId = payment.id ? String(payment.id) : reservation.paymentId;
    reservation.paymentDetail = detail;
    reservation.updatedAt = new Date().toISOString();
    write(store);
    return reservation;
  });
}

export async function getSettings() {
  return withLock(() => read().settings);
}

export async function updateSettings(input: ShopSettings) {
  return withLock(() => {
    const store = read();
    store.settings = normalizeSettings(input);
    write(store);
    return store.settings;
  });
}

export async function confirmTransfer(id: string) {
  return withLock(() => {
    const store = read();
    const reservation = store.reservations.find((item) => item.id === id);
    if (!reservation) return { error: 'No existe la reserva.' } as const;
    if (reservation.paymentMethod !== 'transfer') return { error: 'Esa reserva no es una transferencia.' } as const;
    if (reservation.paymentStatus === 'approved') return { reservation } as const;
    if (reservation.paymentStatus !== 'pending') return { error: 'Esa reserva ya no está pendiente.' } as const;
    const costume = store.costumes.find((item) => item.id === reservation.costumeId);
    const quoteResult =
      reservation.kind === 'sale'
        ? quoteSale(costume, store.reservations, reservation.id)
        : quoteCostume(
            costume,
            store.reservations,
            reservation.startDate,
            reservation.endDate,
            reservation.id,
            store.promos,
          );
    if (!quoteResult.available) {
      reservation.attention = true;
      reservation.updatedAt = new Date().toISOString();
      write(store);
      return { error: 'El cupo ya no está libre. Conviene hablar con el cliente.' } as const;
    }
    const now = new Date().toISOString();
    reservation.paymentStatus = 'approved';
    reservation.paidAt = now;
    reservation.updatedAt = now;
    write(store);
    return { reservation } as const;
  });
}

export async function listPromos() {
  return withLock(() => read().promos);
}

export async function createPromo(input: Omit<Promo, 'id' | 'createdAt'>) {
  return withLock(() => {
    const store = read();
    const promo = normalizePromo({ ...input, id: crypto.randomUUID(), createdAt: new Date().toISOString() });
    store.promos.unshift(promo);
    write(store);
    return promo;
  });
}

export async function updatePromo(id: string, input: Omit<Promo, 'id' | 'createdAt'>) {
  return withLock(() => {
    const store = read();
    const index = store.promos.findIndex((promo) => promo.id === id);
    if (index < 0) return null;
    const promo = normalizePromo({ ...input, id, createdAt: store.promos[index].createdAt });
    store.promos[index] = promo;
    write(store);
    return promo;
  });
}

export async function deletePromo(id: string) {
  return withLock(() => {
    const store = read();
    const before = store.promos.length;
    store.promos = store.promos.filter((promo) => promo.id !== id);
    if (store.promos.length === before) return false;
    write(store);
    return true;
  });
}

export async function stats() {
  return withLock(() => {
    const store = read();
    const approved = store.reservations.filter((reservation) => reservation.paymentStatus === 'approved');
    const pending = store.reservations.filter(
      (reservation) => reservation.paymentStatus === 'pending' || reservation.paymentStatus === 'in_process',
    );
    return {
      approvedCount: approved.length,
      pendingCount: pending.length,
      revenue: approved.reduce((sum, reservation) => sum + reservation.total, 0),
      costumes: store.costumes.filter((costume) => costume.active).length,
      recent: [...store.reservations].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 5),
    };
  });
}
