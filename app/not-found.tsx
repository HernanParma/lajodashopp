import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="mx-auto max-w-xl px-5 py-24 text-center">
      <h1 className="text-4xl">No encontramos esa página.</h1>
      <Link href="/" className="btn mt-8">
        Volver al inicio
      </Link>
    </main>
  );
}
