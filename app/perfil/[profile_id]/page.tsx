import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, Calendar, Globe, MapPin } from 'lucide-react';
import { getCountryNameByCode } from '@/lib/constants/countries-latam';
import { findServicesByProfileId, listProfileStaticParams } from '@/lib/directorio-lookup';
import { formatAgencyNichosLine } from '@/lib/format-agency-nichos';
import { ProfileProgressionSquare, ServiceProgressionSquare } from '@/components/progression/ProgressionSquareBadge';

function formatDate(iso: string): string {
  return new Intl.DateTimeFormat('es-MX', { dateStyle: 'long' }).format(new Date(iso));
}

export function generateStaticParams() {
  return listProfileStaticParams();
}

export async function generateMetadata({ params }: { params: Promise<{ profile_id: string }> }) {
  const { profile_id } = await params;
  const services = findServicesByProfileId(profile_id);
  if (services.length === 0) return { title: 'Perfil no encontrado — SEEKET' };
  const provider = services[0];
  return {
    title: `${provider.display_name ?? 'Proveedor'} — SEEKET`,
    description: `${provider.profession ?? provider.macro_category_name ?? 'Proveedor'} · ${getCountryNameByCode(provider.country ?? '')}`,
  };
}

export default async function ProfilePage({ params }: { params: Promise<{ profile_id: string }> }) {
  const { profile_id } = await params;
  const services = findServicesByProfileId(profile_id);
  if (services.length === 0) notFound();

  const provider = services[0];
  const countryName = provider.country ? getCountryNameByCode(provider.country) : null;
  const roleLine = provider.is_agency
    ? formatAgencyNichosLine(provider.agency_nichos)
    : provider.profession?.trim() || null;
  const languagesLabel = provider.languages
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
            <p className="text-[10px] font-semibold uppercase text-seeket-orange">Proveedor</p>
            {provider.is_agency && (
              <span className="shrink-0 rounded-lg border border-seeket-orange/25 bg-seeket-orange/[0.12] px-2 py-0.5 text-[10px] font-medium text-seeket-orange">
                Agencia
              </span>
            )}
          </div>

          <h1 className="text-[clamp(1.6rem,4vw,2.4rem)] font-black leading-[1.05] text-white">
            {provider.display_name ?? 'Proveedor'}
            <ProfileProgressionSquare tierLevel={provider.tier_level} />
          </h1>

          {roleLine && (
            <p className="mt-1.5 line-clamp-2 text-xs leading-snug text-white/[0.72]">{roleLine}</p>
          )}

          <p className="mt-4 inline-flex items-center gap-2 text-xs text-white/60">
            <Calendar className="h-3.5 w-3.5 text-white/[0.45]" />
            {provider.published_at && <span>Activo desde {formatDate(provider.published_at)}</span>}
          </p>

          <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-white/[0.68]">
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

          {provider.portfolio_projects.length > 0 && (
            <div className="mt-6">
              <p className="mb-2 text-[10px] font-semibold uppercase text-white/[0.55]">Portafolio</p>
              <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3">
                {provider.portfolio_projects.map((project) => (
                  <div key={project.id} className="aspect-[5/3] rounded-lg border border-white/10 bg-white/5 overflow-hidden">
                    {project.cover_url ? (
                      <img src={project.cover_url} alt={project.title} className="h-full w-full object-cover" />
                    ) : (
                      <div className="h-full w-full flex items-center justify-center bg-white/[0.05] px-3">
                        <span className="text-white/35">📄</span>
                      </div>
                    )}
                    <p className="mt-1.5 truncate text-xs text-white/80">{project.title}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </article>

        <section>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="brand-display text-2xl leading-none text-white">Servicios disponibles</h2>
            <p className="text-xs text-white/50">{services.length} servicio{services.length !== 1 ? 's' : ''}</p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((service) => (
              <Link
                key={service.service_id}
                href={`/servicio/${service.service_id}`}
                className="group flex flex-col gap-2 rounded-lg border border-white/[0.14] bg-black/[0.32] p-4 shadow-2xl shadow-black/20 backdrop-blur-xl hover:border-white/20 transition-all"
              >
                <div className="flex items-start justify-between gap-3">
                  <p className="text-[10px] font-semibold uppercase text-seeket-orange">Servicio</p>
                  {service.precio_inicial_num != null && (
                    <div className="shrink-0 rounded-lg border border-white/[0.12] bg-black/[0.32] px-2 py-1">
                      <p className="text-[8px] font-semibold uppercase text-white/[0.55]">Desde</p>
                      <div className="mt-0.5 flex items-center gap-1">
                        <span className="text-sm font-black leading-none text-white">
                          {new Intl.NumberFormat('es-MX').format(service.precio_inicial_num)} USD
                        </span>
                      </div>
                    </div>
                  )}
                </div>
                <h3 className="line-clamp-2 text-[clamp(1.2rem,2vw,1.5rem)] font-black leading-[1.03] text-white group-hover:text-seeket-orange/90 transition-colors">
                  {service.service_title}
                </h3>
                <ServiceProgressionSquare activeLevel={service.active_service_level} />
                <div className="mt-auto flex flex-wrap gap-1.5">
                  {service.search_tags.slice(0, 3).map((tag) => (
                    <span key={tag} className="rounded-lg border border-white/[0.14] bg-white/[0.06] px-2 py-1 text-[10px] text-white/[0.72]">
                      {tag}
                    </span>
                  ))}
                  {service.search_tags.length > 3 && (
                    <span className="rounded-lg border border-white/[0.14] bg-white/[0.06] px-2 py-1 text-[10px] text-white/50">
                      +{service.search_tags.length - 3} más
                    </span>
                  )}
                </div>
              </Link>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
