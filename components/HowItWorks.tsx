import { weekdayLabel, type PromoRule } from '@/lib/promos';

export function HowItWorks({ promos }: { promos: PromoRule[] }) {
  const promo = promos.find((item) => item.active);
  const steps = [
    {
      number: '01',
      title: 'Elegí el disfraz',
      text: 'Recorré el catálogo y abrí el modelo que quieras alquilar o comprar.',
    },
    {
      number: '02',
      title: 'Marcá las fechas',
      text: promo
        ? `El precio es por día. Con ${promo.name}, de ${weekdayLabel(promo.startWeekday)} a ${weekdayLabel(promo.endWeekday)} se cobran ${promo.chargeDays} días.`
        : 'Indicá el día de retiro y el de devolución. El precio se calcula por día.',
    },
    {
      number: '03',
      title: 'Pagá online',
      text: 'Mercado Pago procesa el cobro. Si se aprueba, el cupo queda a tu nombre.',
    },
  ];

  return (
    <section id="como" className="site-steps border-y border-white/10">
      <div className="mx-auto max-w-6xl px-5 py-16">
        <h2 className="text-4xl md:text-5xl">Cómo reservar</h2>
        <ol className="step-list mt-10 grid gap-10 md:grid-cols-3">
          {steps.map((step) => (
            <li key={step.number}>
              <span className="text-2xl text-accent">{step.number}</span>
              <h3 className="mt-3 text-2xl">{step.title}</h3>
              <p className="mt-2 max-w-xs leading-relaxed text-mist">{step.text}</p>
            </li>
          ))}
        </ol>
        <p className="mt-10 max-w-xl text-sm text-mist">
          El cupo se sostiene 30 minutos mientras el pago está pendiente. Si Mercado Pago no lo aprueba, las fechas vuelven a quedar libres. También podés comprar el disfraz: en ese caso no hay fechas, te llevás el modelo.
        </p>
      </div>
    </section>
  );
}
