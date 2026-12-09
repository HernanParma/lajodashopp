import { addDays, countDays } from './dates';

export const WEEKDAYS = [
  { id: 0, label: 'Domingo' },
  { id: 1, label: 'Lunes' },
  { id: 2, label: 'Martes' },
  { id: 3, label: 'Miércoles' },
  { id: 4, label: 'Jueves' },
  { id: 5, label: 'Viernes' },
  { id: 6, label: 'Sábado' },
];

export type PromoRule = {
  name: string;
  active: boolean;
  startWeekday: number;
  endWeekday: number;
  chargeDays: number;
};

export function weekdayOf(iso: string) {
  const [year, month, day] = iso.split('-').map(Number);
  return new Date(Date.UTC(year, month - 1, day)).getUTCDay();
}

export function weekdayLabel(id: number) {
  return WEEKDAYS.find((day) => day.id === id)?.label || '';
}

export function blockLength(startWeekday: number, endWeekday: number) {
  return ((endWeekday - startWeekday + 7) % 7) + 1;
}

export function billRental(start: string, end: string, promos: PromoRule[]) {
  const calendarDays = countDays(start, end);
  if (calendarDays < 1) return { calendarDays: 0, billedDays: 0, promoName: '' };

  const dates: string[] = [];
  for (let index = 0; index < calendarDays; index += 1) dates.push(addDays(start, index));

  const covered = new Set<number>();
  let savings = 0;
  let promoName = '';

  for (const promo of promos) {
    if (!promo.active) continue;
    const length = blockLength(promo.startWeekday, promo.endWeekday);
    const charge = Math.round(promo.chargeDays);
    if (charge < 1 || charge > length) continue;
    for (let index = 0; index <= dates.length - length; index += 1) {
      if (weekdayOf(dates[index]) !== promo.startWeekday) continue;
      if (weekdayOf(dates[index + length - 1]) !== promo.endWeekday) continue;
      const indexes = Array.from({ length }, (_, offset) => index + offset);
      if (indexes.some((item) => covered.has(item))) continue;
      indexes.forEach((item) => covered.add(item));
      savings += length - charge;
      if (!promoName) promoName = promo.name;
    }
  }

  return { calendarDays, billedDays: calendarDays - savings, promoName };
}

export function defaultPromo() {
  return {
    id: 'finde',
    name: 'Finde',
    active: true,
    startWeekday: 5,
    endWeekday: 1,
    chargeDays: 3,
    createdAt: '2026-12-09T12:00:00.000Z',
  };
}
