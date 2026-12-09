'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';

const links = [
  { href: '/admin', label: 'Resumen' },
  { href: '/admin/reservas', label: 'Reservas' },
  { href: '/admin/disfraces', label: 'Disfraces' },
  { href: '/admin/promos', label: 'Promos' },
  { href: '/admin/pagos', label: 'Pagos' },
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  function active(href: string) {
    if (href === '/admin') return pathname === '/admin';
    return pathname.startsWith(href);
  }

  async function logout() {
    await fetch('/api/admin/logout', { method: 'POST' });
    window.location.href = '/admin/login';
  }

  return (
    <div className="min-h-screen md:grid md:grid-cols-[240px_1fr]">
      <aside className="border-b border-white/10 bg-ink md:sticky md:top-0 md:flex md:h-screen md:flex-col md:border-b-0 md:border-r">
        <div className="flex items-center justify-between px-5 py-5">
          <Link href="/admin" className="flex items-center gap-3">
            <img src="/logo.jpg" alt="" className="h-9 w-9 rounded-full object-cover" />
            <span>
              <span className="block font-serif text-sm leading-tight">La jodas shopp</span>
              <span className="mt-1 block text-[10px] uppercase tracking-[0.16em] text-mist">Panel</span>
            </span>
          </Link>
          <button type="button" className="text-sm text-mist md:hidden" onClick={() => setOpen((value) => !value)}>
            {open ? 'Cerrar' : 'Menú'}
          </button>
        </div>
        <nav className={`${open ? 'block' : 'hidden'} space-y-1 px-3 pb-4 md:block`} aria-label="Administración">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setOpen(false)}
              className={`block rounded-xl px-3 py-2 text-sm ${
                active(link.href) ? 'bg-white/10 text-cream' : 'text-mist hover:text-cream'
              }`}
            >
              {link.label}
            </Link>
          ))}
          <Link href="/" className="block rounded-xl px-3 py-2 text-sm text-mist hover:text-cream">
            Ver sitio
          </Link>
          <button type="button" onClick={logout} className="block w-full rounded-xl px-3 py-2 text-left text-sm text-mist hover:text-cream">
            Salir
          </button>
        </nav>
      </aside>
      <div className="min-w-0">
        <div className="mx-auto max-w-5xl px-5 py-8">{children}</div>
      </div>
    </div>
  );
}
