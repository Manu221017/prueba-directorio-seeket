
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, Calendar, DollarSign, Globe, MapPin, Tag } from 'lucide-react';
import { getCountryNameByCode } from '@/lib/constants/countries-latam';
import { findServiceById, listServiceStaticParams } from '@/lib/directorio-lookup';
import { formatAgencyNichosLine } from '@/lib/format-agency-nichos';
import { ProfileProgressionSquare, ServiceProgressionSquare } from '@/components/progression/ProgressionSquareBadge';
import ServiceCardPortfolioSlider from '@/components/ServiceCardPortfolioSlider';

function formatDate(iso: string): string {
  return new Intl.DateTimeFormat('es-MX', { dateStyle: 'long' }).format(new Date(iso));
}

export function generateStaticParams() {
  return listServiceStaticParams();
}

export async function generateMetadata({ params }: { params: Promise<{ service_id: string }> }) {
  const { service_id } = await params;
  const service = findServiceById(service_id);
  if (!service) return { title: 'Servicio no encontrado — SEEKET' };
  return {
    title: `${service.service_title} — SEEKET`,
    description: `${service.display_name ?? 'Proveedor'} · ${service.macro_category_name ?? 'Servicio'} · Desde $${service.precio_inicial_num ?? '—'} USD`,
  };
}

export default async function ServiceDetailPage({
  params,
}: {
  params: Promise<{ service_id: string }>;
}) {
  const { service_id } = await params;
  const service = findServiceById(service_id);
  if (!service) notFound();

  const countryName = service.country ? getCountryNameByCode(service.country) : null;
  const roleLine = service.is_agency
    ? formatAgencyNichosLine(service.agency_nichos)
    : service.profession?.trim() || null;
  const precioFormatted =
    service.precio_inicial_num != null
      ? new Intl.NumberFormat('es-MX').format(service.precio_inicial_num) + ' USD'
      : null;
  const languagesLabel = service.languages
    .filter((l) => l.idioma?.trim())
    .map((l) => (l.nivel?.trim() ? `${l.idioma.trim()} - ${l.nivel.trim()}` : l.idioma.trim()))
    .join(' · ');

  return (
    <div className="relative min-h-[calc(100svh-3.5rem)] overflow-hidden">
      <div aria-hidden className="pointer-events-none absolute inset-0 z-0">
        <div className="ambient-glow -left-32 top-1/4 h-[26rem] w-[26rem] bg-seeket-red-vibrant/[0.13]" />
        <div className="ambient-glow -right-24 bottom-0 h-[22rem] w-[22rem] bg-seeket-orange/[0.11]" />
      </div>

      <main className="relative z-10 mx-auto flex w-full max-w-3xl flex-col gap-4 px-4 py-6">
        <Link
          href="/"
          className="inline-flex w-fit items-center gap-2 rounded-lg border border-white/[0.12] bg-white/[0.06] px-3 py-2 text-xs font-semibold text-white/75 transition-colors hover:bg-white/[0.1] focus:outline-none focus-visible:ring-2 focus-visible:ring-seeket-orange/45"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Volver al directorio
        </Link>

        <article className="rounded-lg border border-white/[0.14] bg-black/[0.38] p-5 shadow-2xl shadow-black/25 backdrop-blur-xl sm:p-7">
          <div className="mb-4 flex items-start justify-between gap-4">
            <p className="text-[10px] font-semibold uppercase text-seeket-orange">Servicio</p>
            {precioFormatted && (
              <div className="shrink-0 rounded-lg border border-white/[0.12] bg-black/[0.32] px-3 py-1.5">
                <p className="text-[8px] font-semibold uppercase text-white/[0.55]">Desde</p>
                <div className="mt-0.5 flex items-center gap-1">
                  <DollarSign className="h-4 w-4 shrink-0 text-seeket-orange" />
                  <span className="text-base font-black leading-none text-white">{precioFormatted}</span>
                </div>
              </div>
            )}
          </div>

          <h1 className="text-[clamp(1.6rem,4vw,2.4rem)] font-black leading-[1.05] text-white">
            {service.service_title}
          </h1>
          <ServiceProgressionSquare activeLevel={service.active_service_level} />

          <p className="mt-4 inline-flex items-center gap-2 text-xs text-white/60">
            <Calendar className="h-3.5 w-3.5 text-white/[0.45]" />
            Publicado el {formatDate(service.published_at)}
          </p>

          {service.macro_category_name && (
            <div className="mt-5">
              <p className="mb-1.5 text-[10px] font-semibold uppercase text-white/[0.55]">
                Especialidad principal
              </p>
              <span className="inline-block rounded-lg border border-seeket-orange/25 bg-seeket-orange/[0.12] px-2.5 py-1 text-xs text-seeket-orange">
                {service.macro_category_name}
                {service.micro_category_name ? ` · ${service.micro_category_name}` : ''}
              </span>
            </div>
          )}

          {service.portfolio_projects.length > 0 && (
            <div className="mt-5">
              <p className="mb-1.5 text-[10px] font-semibold uppercase text-white/[0.55]">Portafolio</p>
              <ServiceCardPortfolioSlider projects={service.portfolio_projects} />
            </div>
          )}

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            {service.search_tags.length > 0 && (
              <div>
                <p className="mb-1.5 flex items-center gap-1.5 text-[10px] font-semibold uppercase text-white/[0.55]">
                  <Tag className="h-3 w-3" /> Enfoque
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {service.search_tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-lg border border-white/[0.14] bg-white/[0.06] px-2 py-1 text-[11px] text-white/[0.72]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {service.service_markets.length > 0 && (
              <div>
                <p className="mb-1.5 text-[10px] font-semibold uppercase text-white/40">Mercados</p>
                <div className="flex flex-wrap gap-1.5">
                  {service.service_markets.map((market) => (
                    <span
                      key={market}
                      className="rounded-lg border border-seeket-orange/20 bg-seeket-orange/[0.08] px-2 py-1 text-[11px] text-seeket-orange/85"
                    >
                      {market}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </article>

        <aside className="rounded-lg border border-white/[0.14] bg-black/[0.36] p-5 shadow-2xl shadow-black/20 backdrop-blur-xl">
          <p className="text-[10px] font-semibold uppercase text-seeket-orange">Proveedor</p>
          <div className="mt-2 flex items-center justify-between gap-3">
            <h2 className="text-xl font-black leading-tight text-white">
              {service.display_name ?? 'Proveedor'}
              <ProfileProgressionSquare tierLevel={service.tier_level} />
            </h2>
            {service.is_agency && (
              <span className="shrink-0 rounded-lg border border-seeket-orange/25 bg-seeket-orange/[0.12] px-2 py-0.5 text-[10px] font-medium text-seeket-orange">
                Agencia
              </span>
            )}
          </div>
          {roleLine && <p className="mt-1 text-xs text-white/[0.72]">{roleLine}</p>}
          <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-white/[0.68]">
            {countryName && (
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 shrink-0 text-seeket-orange/90" /> {countryName}
              </span>
            )}
            {languagesLabel && (
              <span className="inline-flex items-center gap-1.5">
                <Globe className="h-3.5 w-3.5 shrink-0 text-white/[0.55]" /> {languagesLabel}
              </span>
            )}
          </div>
          <Link
            href={`/perfil/${service.profile_id}`}
            className="mt-4 inline-block rounded-lg border border-seeket-orange/35 bg-seeket-orange/[0.12] px-4 py-2 text-xs font-semibold text-seeket-orange transition-colors hover:bg-seeket-orange/[0.2] focus:outline-none focus-visible:ring-2 focus-visible:ring-seeket-orange/45"
          >
            Ver perfil completo
          </Link>
        </aside>
      </main>
    </div>
  );
}
