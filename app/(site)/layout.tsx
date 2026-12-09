import { Footer } from '@/components/Footer';
import { Header } from '@/components/Header';
import { SiteFrame } from '@/components/SiteFrame';
import { WhatsAppButton } from '@/components/WhatsAppButton';

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <SiteFrame>
      <a
        href="#contenido"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-cream focus:px-4 focus:py-2 focus:text-ink"
      >
        Saltar al contenido
      </a>
      <Header />
      <div id="contenido" className="flex-1">
        {children}
      </div>
      <Footer />
      <WhatsAppButton />
    </SiteFrame>
  );
}
