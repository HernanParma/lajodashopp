import { blockLength } from './promos';
import type { Promo } from './types';

export function readPromo(body: {
  name?: string;
  active?: boolean;
  startWeekday?: number;
  endWeekday?: number;
  chargeDays?: number;
}) {
  const name = String(body.name || '').trim().replace(/\s+/g, ' ');
  const startWeekday = Math.round(Number(body.startWeekday));
  const endWeekday = Math.round(Number(body.endWeekday));
  const chargeDays = Math.round(Number(body.chargeDays));
  if (name.length < 2 || name.length > 60) return { error: 'El nombre tiene que tener entre 2 y 60 caracteres.' };
  if (startWeekday < 0 || startWeekday > 6 || endWeekday < 0 || endWeekday > 6) {
    return { error: 'Elegí el día de inicio y el de fin.' };
  }
  const length = blockLength(startWeekday, endWeekday);
  if (chargeDays < 1 || chargeDays > length) {
    return { error: `Esos días son ${length}. Podés cobrar entre 1 y ${length}.` };
  }
  const value: Omit<Promo, 'id' | 'createdAt'> = {
    name,
    active: Boolean(body.active),
    startWeekday,
    endWeekday,
    chargeDays,
  };
  return { value };
}
