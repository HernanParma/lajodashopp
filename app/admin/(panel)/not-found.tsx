import Link from 'next/link';

export default function AdminNotFound() {
  return (
    <div className="py-10">
      <h1 className="text-4xl">No está en el panel.</h1>
      <Link href="/admin/disfraces" className="btn mt-6">
        Volver a disfraces
      </Link>
    </div>
  );
}
