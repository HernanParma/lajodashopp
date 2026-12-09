import Link from 'next/link';

export function Hero() {
  return (
    <section className="site-hero relative overflow-hidden">
      <div className="hero-glow pointer-events-none absolute -left-24 top-0 h-80 w-80 rounded-full bg-accent/10 blur-3xl" />
      <div className="hero-grid mx-auto grid max-w-6xl items-center gap-12 px-5 py-16 md:grid-cols-[1.1fr_0.9fr] md:py-24">
        <div className="hero-copy">
          <p className="hero-kicker text-xs uppercase tracking-[0.22em] text-mist">Alquiler y venta de disfraces</p>
          <h1 className="hero-title mt-4 text-5xl leading-[1.02] tracking-tight md:text-7xl">
            Disfraces listos
            <br />
            para la <em className="text-accent">joda.</em>
          </h1>
          <p className="hero-lead mt-6 max-w-md text-base leading-relaxed text-mist md:text-lg">
            Alquilá por día o comprá el disfraz. Elegí el modelo, y si es un alquiler marcá las fechas. El pago online se confirma con Mercado Pago.
          </p>
          <div className="hero-actions mt-8 flex flex-wrap gap-3">
            <Link href="/#catalogo" className="btn">
              Ver disfraces
            </Link>
            <Link href="/#como" className="btn-ghost">
              Cómo reservar
            </Link>
          </div>
        </div>
        <div className="hero-logo relative mx-auto w-full max-w-md">
          <div className="hero-glow pointer-events-none absolute -inset-8 rounded-full bg-accent/15 blur-3xl" />
          <img
            src="/logo.jpg"
            alt="Cartel de neón de La jodas shopp"
            className="hero-photo relative aspect-square w-full rounded-[2rem] object-cover shadow-2xl ring-1 ring-white/10"
          />
        </div>
      </div>
    </section>
  );
}
