'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { useDesign, type DesignId } from '@/components/SiteFrame';

const links = [
  { href: '/catalogo', label: 'Catálogo' },
  { href: '/#como', label: 'Cómo reservar' },
];

const designs: { id: DesignId; label: string; note: string }[] = [
  { id: '1', label: 'Opción 1', note: 'Este diseño' },
  { id: '2', label: 'Opción 2', note: 'Editorial' },
  { id: '3', label: 'Opción 3', note: 'Afiche' },
];

function DesignMenu() {
  const { design, setDesign } = useDesign();
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const current = designs.find((item) => item.id === design) ?? designs[0];

  useEffect(() => {
    function onPointer(event: MouseEvent) {
      if (!box.current?.contains(event.target as Node)) setOpen(false);
    }
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') setOpen(false);
    }
    document.addEventListener('mousedown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  return (
    <div ref={box} className="design-menu relative">
      <button
        type="button"
        className="design-trigger"
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-label="Elegir diseño del sitio"
        onClick={() => setOpen((value) => !value)}
      >
        <span>{current.label}</span>
        <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden className={open ? 'rotate-180' : ''}>
          <path d="M2 4l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.4" />
        </svg>
      </button>
      {open && (
        <ul className="design-list" role="listbox" aria-label="Diseños">
          {designs.map((item) => {
            const selected = item.id === design;
            return (
              <li key={item.id}>
                <button
                  type="button"
                  role="option"
                  aria-selected={selected}
                  className={selected ? 'is-selected' : ''}
                  onClick={() => {
                    setDesign(item.id);
                    setOpen(false);
                  }}
                >
                  <span>
                    <strong>{item.label}</strong>
                    <small>{item.note}</small>
                  </span>
                  {selected && <span aria-hidden>✓</span>}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

export function Header() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') setOpen(false);
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <header className="site-header sticky top-0 z-40 border-b border-white/10 bg-ink/85 backdrop-blur-md">
      <div className="header-bar mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-5">
        <Link href="/" className="brand flex items-center gap-3" onClick={() => setOpen(false)}>
          <img src="/logo.jpg" alt="" className="brand-logo h-10 w-10 rounded-full object-cover ring-1 ring-white/15" />
          <span>
            <span className="brand-name block font-serif text-sm leading-tight">La jodas shopp</span>
            <span className="brand-kicker mt-1 block text-[10px] uppercase tracking-[0.18em] text-mist">Alquiler y venta</span>
          </span>
        </Link>
        <nav className="nav-desktop hidden items-center gap-8 text-sm text-mist md:flex" aria-label="Principal">
          {links.map((link) => (
            <Link key={link.href} href={link.href} className="transition hover:text-cream">
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <DesignMenu />
          <Link href="/catalogo" className="btn reserve-link hidden md:inline-flex">
            Reservar
          </Link>
          <button
            type="button"
            className="menu-button inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/10 md:hidden"
            aria-expanded={open}
            aria-label={open ? 'Cerrar menú' : 'Abrir menú'}
            onClick={() => setOpen((value) => !value)}
          >
            <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden>
              {open ? (
                <path d="M4 4l10 10M14 4L4 14" stroke="currentColor" strokeWidth="1.6" />
              ) : (
                <path d="M2 5h14M2 9h14M2 13h14" stroke="currentColor" strokeWidth="1.6" />
              )}
            </svg>
          </button>
        </div>
      </div>
      {open && (
        <nav className="mobile-nav border-t border-white/10 px-5 py-4 md:hidden" aria-label="Móvil">
          <div className="flex flex-col gap-3 text-sm">
            {links.map((link) => (
              <Link key={link.href} href={link.href} onClick={() => setOpen(false)} className="py-1 text-mist">
                {link.label}
              </Link>
            ))}
            <Link href="/catalogo" onClick={() => setOpen(false)} className="btn mt-2">
              Reservar
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}
