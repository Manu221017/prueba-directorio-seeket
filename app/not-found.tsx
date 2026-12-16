import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="flex min-h-[calc(100svh-3.5rem)] items-center justify-center px-4">
      <div className="max-w-sm text-center">
        <p className="brand-display title-gradient text-4xl leading-none">404</p>
        <p className="mt-3 text-sm text-white/[0.55]">
          No encontramos esa página. Puede que el enlace esté roto o el contenido ya no exista.
        </p>
        <Link
          href="/"
          className="mt-5 inline-block rounded-lg border border-seeket-orange/35 bg-seeket-orange/[0.12] px-4 py-2 text-xs font-semibold text-seeket-orange transition-colors hover:bg-seeket-orange/[0.2] focus:outline-none focus-visible:ring-2 focus-visible:ring-seeket-orange/45"
        >
          Volver al directorio
        </Link>
      </div>
    </div>
  );
}
