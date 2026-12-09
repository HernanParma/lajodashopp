import Link from 'next/link';
import { redirect } from 'next/navigation';
import { LoginForm } from '@/components/LoginForm';
import { getSession } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export default function LoginPage() {
  if (getSession()) redirect('/admin');

  return (
    <main className="flex min-h-screen items-center justify-center px-5 py-16">
      <div className="w-full max-w-sm">
        <img src="/logo.jpg" alt="La jodas shopp" className="mx-auto h-24 w-24 rounded-full object-cover ring-1 ring-white/10" />
        <h1 className="mt-6 text-center text-4xl">Administración</h1>
        <p className="mt-2 text-center text-sm text-mist">Reservas, pagos y catálogo.</p>
        <LoginForm />
        <p className="mt-6 text-center text-sm">
          <Link href="/" className="text-mist hover:text-cream">
            Volver al sitio
          </Link>
        </p>
      </div>
    </main>
  );
}
