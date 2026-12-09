import type { Metadata, Viewport } from 'next';
import { Instrument_Serif, Manrope } from 'next/font/google';
import Script from 'next/script';
import './globals.css';

const sans = Manrope({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-sans',
  display: 'swap',
});

const serif = Instrument_Serif({
  subsets: ['latin'],
  weight: '400',
  style: ['normal', 'italic'],
  variable: '--font-serif',
  display: 'swap',
});

export const metadata: Metadata = {
  title: {
    default: 'La jodas shopp | Alquiler y venta de disfraces',
    template: '%s · La jodas shopp',
  },
  description: 'Alquilá o comprá disfraces inflables. Reservá online y pagá con Mercado Pago.',
  openGraph: {
    title: 'La jodas shopp | Alquiler y venta de disfraces',
    description: 'Alquilá o comprá disfraces inflables y pagá con Mercado Pago.',
    locale: 'es_AR',
    type: 'website',
    images: ['/logo.jpg'],
  },
};

export const viewport: Viewport = {
  themeColor: '#0c0c0e',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" suppressHydrationWarning>
      <body className={`${sans.variable} ${serif.variable} bg-ink font-sans text-cream antialiased`}>
        <Script id="ljs-design" strategy="beforeInteractive">
          {`try{var d=localStorage.getItem('ljs-design');if(d==='2'||d==='3')document.documentElement.setAttribute('data-design',d);}catch(e){}`}
        </Script>
        <div className="brand-line h-0.5 bg-accent" />
        {children}
      </body>
    </html>
  );
}
