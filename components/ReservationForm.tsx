'use client';

import { useEffect, useState } from 'react';
import { addDays, countDays } from '@/lib/dates';
import { dayLabel, formatMoney } from '@/lib/format';
import { transferCharge } from '@/lib/transfer';
import type { Costume, Quote } from '@/lib/types';

export function ReservationForm({
  costume,
  today,
  mpConfigured,
  transferAlias,
  transferDiscount,
}: {
  costume: Costume;
  today: string;
  mpConfigured: boolean;
  transferAlias: string;
  transferDiscount: number;
}) {
  const max = addDays(today, 365);
  const [mode, setMode] = useState<'rental' | 'sale'>('rental');
  const [start, setStart] = useState(today);
  const [end, setEnd] = useState(today);
  const [quote, setQuote] = useState<Quote | null>(null);
  const [checking, setChecking] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [pay, setPay] = useState<'mercadopago' | 'transfer'>('mercadopago');

  const canBuy = costume.salePrice > 0;

  useEffect(() => {
    if (mode === 'rental' && (!start || !end)) return;
    const controller = new AbortController();
    setChecking(true);
    const timer = setTimeout(async () => {
      try {
        const params = new URLSearchParams({ costumeId: costume.id, kind: mode });
        if (mode === 'rental') {
          params.set('start', start);
          params.set('end', end);
        }
        const response = await fetch(`/api/availability?${params}`, { signal: controller.signal });
        const data = (await response.json()) as Quote;
        if (controller.signal.aborted) return;
        setQuote(data);
        setError('');
      } catch (fetchError) {
        if ((fetchError as Error).name !== 'AbortError') {
          setQuote(null);
          setError('No pudimos verificar las fechas.');
        }
      } finally {
        if (!controller.signal.aborted) setChecking(false);
      }
    }, 250);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [costume.id, start, end, mode]);

  const days = mode === 'sale' ? 0 : quote?.days || (start && end && end >= start ? countDays(start, end) : 0);
  const listPrice = mode === 'sale' ? costume.salePrice : quote && quote.days > 0 ? quote.total : days * costume.rentalPrice;
  const priced = pay === 'transfer' && transferAlias ? transferCharge(listPrice, transferDiscount) : null;
  const total = priced ? priced.total : listPrice;
  const blocked = checking || submitting || !quote?.available;

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (blocked) return;
    setSubmitting(true);
    setError('');
    const form = new FormData(event.currentTarget);
    try {
      const response = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          costumeId: costume.id,
          kind: mode,
          startDate: start,
          endDate: end,
          customerName: form.get('customerName'),
          email: form.get('email'),
          phone: form.get('phone'),
          notes: form.get('notes'),
          paymentMethod: transferAlias ? pay : 'mercadopago',
        }),
      });
      const data = (await response.json()) as { error?: string; initPoint?: string; reservationId?: string; demo?: boolean; transfer?: boolean };
      if (!response.ok || data.error) {
        setError(data.error || 'No se pudo iniciar la reserva.');
        setSubmitting(false);
        return;
      }
      if (data.transfer) {
        window.location.href = `/reserva/resultado?external_reference=${data.reservationId}`;
        return;
      }
      if (data.initPoint) {
        window.location.href = data.initPoint;
        return;
      }
      window.location.href = `/reserva/resultado?external_reference=${data.reservationId}&demo=1`;
    } catch {
      setError('No se pudo iniciar la reserva.');
      setSubmitting(false);
    }
  }

  const tone = !quote || checking ? 'text-mist' : quote.ok && quote.available ? 'text-emerald-300' : 'text-amber-200';

  return (
    <form onSubmit={onSubmit} className="reserve-card h-fit rounded-3xl border border-white/10 bg-panel p-5 lg:sticky lg:top-24">
      {canBuy && (
        <div className="mb-5 flex gap-2">
          <button
            type="button"
            onClick={() => setMode('rental')}
            className={`rounded-full px-3 py-1.5 text-sm ${mode === 'rental' ? 'bg-cream text-ink' : 'border border-white/15 text-mist'}`}
          >
            Alquilar
          </button>
          <button
            type="button"
            onClick={() => setMode('sale')}
            className={`rounded-full px-3 py-1.5 text-sm ${mode === 'sale' ? 'bg-cream text-ink' : 'border border-white/15 text-mist'}`}
          >
            Comprar
          </button>
        </div>
      )}
      <p className="text-xs uppercase tracking-[0.16em] text-mist">{mode === 'sale' ? 'Compra' : 'Alquiler'}</p>
      <p className="mt-2 font-serif text-4xl">{formatMoney(mode === 'sale' ? costume.salePrice : costume.rentalPrice)}</p>
      <p className="text-sm text-mist">{mode === 'sale' ? 'precio final' : 'por día'}</p>

      {mode === 'rental' && <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <label>
          <span className="label">Retiro</span>
          <input
            type="date"
            name="start"
            required
            min={today}
            max={max}
            value={start}
            onChange={(event) => {
              const value = event.target.value;
              setStart(value);
              if (end < value) setEnd(value);
            }}
            className="field"
          />
        </label>
        <label>
          <span className="label">Devolución</span>
          <input
            type="date"
            name="end"
            required
            min={start || today}
            max={max}
            value={end}
            onChange={(event) => setEnd(event.target.value)}
            className="field"
          />
        </label>
      </div>}
      {mode === 'rental' && (
        <p className="mt-2 text-xs text-mist">Se cuentan el día de retiro y el de devolución. Si es el mismo día, es un día.</p>
      )}
      <p role="status" className={`mt-3 text-sm ${tone}`}>
        {checking ? 'Revisando disponibilidad…' : quote?.message || 'Elegí las fechas.'}
      </p>

      {(mode === 'sale' || days > 0) && (
        <div className="price-box mt-5 rounded-2xl border border-white/10 bg-black/20 p-4">
          <div className="flex items-center justify-between text-sm text-mist">
            <span>
              {mode === 'sale'
                ? 'Compra del disfraz'
                : quote?.promoName && quote.calendarDays > days
                  ? `${quote.promoName}: ${quote.calendarDays} días, se cobran ${dayLabel(days)} × ${formatMoney(costume.rentalPrice)}`
                  : `${dayLabel(days)} × ${formatMoney(costume.rentalPrice)}`}
            </span>
            <span>{formatMoney(listPrice)}</span>
          </div>
          {priced && priced.discount > 0 && (
            <div className="mt-2 flex items-center justify-between text-sm text-emerald-300">
              <span>Descuento por transferencia {priced.discount}%</span>
              <span>− {formatMoney(priced.off)}</span>
            </div>
          )}
          <div className="mt-3 flex items-end justify-between">
            <span className="text-sm">Total</span>
            <span className="font-serif text-3xl">{formatMoney(total)}</span>
          </div>
        </div>
      )}

      {transferAlias && (
        <div className="mt-5 flex gap-2">
          <button
            type="button"
            onClick={() => setPay('mercadopago')}
            className={`rounded-full px-3 py-1.5 text-sm ${pay === 'mercadopago' ? 'bg-cream text-ink' : 'border border-white/15 text-mist'}`}
          >
            Mercado Pago
          </button>
          <button
            type="button"
            onClick={() => setPay('transfer')}
            className={`rounded-full px-3 py-1.5 text-sm ${pay === 'transfer' ? 'bg-cream text-ink' : 'border border-white/15 text-mist'}`}
          >
            Transferencia{transferDiscount > 0 ? ` −${transferDiscount}%` : ''}
          </button>
        </div>
      )}

      <div className="mt-5 space-y-4">
        <label>
          <span className="label">Nombre</span>
          <input name="customerName" required autoComplete="name" maxLength={80} className="field" placeholder="Nombre y apellido" />
        </label>
        <label>
          <span className="label">Email</span>
          <input name="email" type="email" required autoComplete="email" maxLength={120} className="field" placeholder="tu@email.com" />
        </label>
        <label>
          <span className="label">Teléfono</span>
          <input name="phone" type="tel" required autoComplete="tel" maxLength={30} className="field" placeholder="11 5555 5555" />
        </label>
        <label>
          <span className="label">Notas</span>
          <textarea name="notes" maxLength={400} className="field min-h-24 resize-y" placeholder="Horario de retiro, barrio, alguna aclaración." />
        </label>
      </div>

      {error && (
        <p role="alert" className="mt-4 text-sm text-rose-300">
          {error}
        </p>
      )}

      <button type="submit" className="btn mt-6 w-full" disabled={blocked} aria-busy={submitting}>
        {submitting
          ? pay === 'transfer' && transferAlias
            ? 'Reservando…'
            : 'Conectando con el pago…'
          : pay === 'transfer' && transferAlias
            ? 'Reservar por transferencia'
            : mpConfigured
              ? 'Pagar con Mercado Pago'
              : mode === 'sale'
                ? 'Continuar con la compra'
                : 'Continuar con la reserva'}
      </button>
      <p className="mt-3 text-xs leading-relaxed text-mist">
        {pay === 'transfer' && transferAlias
          ? `Transferí a ${transferAlias}${transferDiscount > 0 ? ` con ${transferDiscount}% de descuento` : ''}. El cupo se mantiene 24 horas y la reserva se confirma cuando vemos el pago.`
          : mpConfigured
            ? 'Te llevamos a Mercado Pago para completar el pago. La reserva se confirma cuando el pago queda aprobado.'
            : 'Mercado Pago todavía no está configurado en el servidor. La reserva se guarda para que puedas probar el circuito.'}
      </p>
    </form>
  );
}
