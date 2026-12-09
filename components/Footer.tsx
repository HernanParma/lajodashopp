import Link from 'next/link';
import { businessEmail } from '@/lib/config';

export function Footer() {
  const email = businessEmail();
  return (
    <footer className="site-footer border-t border-white/10">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-5 py-10 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex items-center gap-3">
          <img src="/logo.jpg" alt="" className="h-11 w-11 rounded-full object-cover" />
          <div>
            <p className="font-serif text-2xl leading-tight">La jodas shopp</p>
            <p className="mt-1 text-sm text-mist">Alquiler y venta de disfraces. Pagos con Mercado Pago.</p>
          </div>
        </div>
        <div className="flex flex-col gap-2 text-sm text-mist sm:items-end">
          {email && (
            <a href={`mailto:${email}`} className="hover:text-cream">
              {email}
            </a>
          )}
          <Link href="/admin" className="hover:text-cream">
            Administración
          </Link>
          <p>© {new Date().getFullYear()} La jodas shopp</p>
        </div>
      </div>
    </footer>
  );
}
