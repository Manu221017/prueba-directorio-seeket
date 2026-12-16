'use client';

import { useCallback } from 'react';
import AnimatedBubbles from '@/components/AnimatedBubbles';
import FiltersPanel from '@/components/FiltersPanel';
import MobileFiltersDrawer from '@/components/MobileFiltersDrawer';
import SortSelect from '@/components/SortSelect';
import VideoFeed from '@/components/VideoFeed';
import { useDirectorioState } from '@/lib/use-directorio-state';
import { useRouter } from 'next/navigation';
import { Search, SlidersHorizontal, Compass, Heart, Filter } from 'lucide-react';
import type { PublicServiceEntry } from '@/lib/types';

function DirectorioLoading() {
  return (
    <div className="relative h-[calc(100svh-3.5rem)] min-h-0 overflow-hidden">
      <main className="relative z-10 flex h-full min-h-0 flex-col gap-3 px-3 pb-3 pt-3 sm:px-4 lg:flex-row lg:gap-4 lg:px-5">
        <section className="shrink-0 animate-pulse rounded-lg border border-white/[0.12] bg-black/[0.38] p-2.5 lg:hidden">
          <div className="mb-2 flex items-center justify-between gap-3">
            <div className="space-y-2">
              <div className="h-7 w-28 rounded bg-white/[0.08]" />
              <div className="h-3 w-20 rounded bg-white/[0.05]" />
            </div>
            <div className="flex gap-1.5">
              <div className="h-10 w-10 rounded-lg bg-white/[0.06]" />
              <div className="h-10 w-10 rounded-lg bg-white/[0.06]" />
            </div>
          </div>
          <div className="h-10 w-full rounded-lg bg-white/[0.07]" />
        </section>

        <aside className="hidden min-h-0 lg:flex lg:w-[16rem] lg:shrink-0 lg:flex-col lg:gap-3 xl:w-[18rem]">
          <div className="animate-pulse rounded-lg border border-white/[0.12] bg-black/[0.36] p-3">
            <div className="h-8 w-36 rounded bg-white/[0.08]" />
            <div className="mt-2 h-8 w-full rounded-lg bg-white/[0.06]" />
            <div className="mt-3 h-3 w-28 rounded bg-white/[0.05]" />
          </div>
          <div className="animate-pulse rounded-lg border border-white/[0.12] bg-black/[0.36] p-3">
            <div className="h-8 w-full rounded-lg bg-white/[0.06]" />
            <div className="mt-2 h-8 w-full rounded-lg bg-white/[0.06]" />
          </div>
          <div className="min-h-0 flex-1 animate-pulse rounded-lg border border-white/[0.12] bg-black/[0.36] p-3">
            <div className="h-6 w-20 rounded bg-white/[0.08]" />
            <div className="mt-3 space-y-2">
              <div className="h-14 w-full rounded-lg bg-white/[0.05]" />
              <div className="h-10 w-full rounded-lg bg-white/[0.05]" />
              <div className="h-10 w-full rounded-lg bg-white/[0.05]" />
              <div className="h-10 w-full rounded-lg bg-white/[0.05]" />
            </div>
          </div>
        </aside>

        <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-lg border border-white/10 bg-black/[0.24]">
          <div className="flex h-full flex-col items-center justify-center gap-3 px-3 py-12 md:flex-row md:gap-4 lg:gap-6">
            <div className="aspect-[4/5] w-full max-w-[16.5rem] shrink-0 animate-pulse rounded-lg border border-white/[0.1] bg-white/[0.05] sm:max-w-[20rem] md:aspect-[9/16] md:h-full md:w-auto md:max-h-[min(38rem,calc(100svh-9.5rem))]" />
            <div className="flex w-full max-w-[29rem] shrink-0 animate-pulse flex-col gap-2 md:h-full md:max-h-[min(38rem,calc(100svh-9.5rem))] md:w-auto md:aspect-[9/16]">
              <div className="h-20 rounded-lg border border-white/[0.1] bg-white/[0.05]" />
              <div className="min-h-[12rem] flex-1 rounded-lg border border-white/[0.1] bg-white/[0.04]" />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

function EmptyResults({
  kind,
  onClear,
  onShowAll,
}: {
  kind: 'no-favorites' | 'favorites-filtered' | 'no-match';
  onClear: () => void;
  onShowAll: () => void;
}) {
  if (kind === 'no-favorites') {
    return (
      <div className="flex h-full items-center justify-center px-4">
        <div className="max-w-xs text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-xl border border-seeket-red-vibrant/30 bg-seeket-red-vibrant/[0.12]">
            <Heart className="h-6 w-6 text-seeket-red-vibrant" strokeWidth={1.5} />
          </div>
          <p className="brand-display title-gradient text-3xl leading-none">Sin favoritos</p>
          <p className="mt-2 text-sm text-white/[0.55]">
            Todavía no marcaste ninguno. Tocá el corazón en una ficha para guardarlo acá.
          </p>
          <button
            type="button"
            onClick={onShowAll}
            className="mt-4 rounded-lg border border-seeket-orange/35 bg-seeket-orange/[0.12] px-4 py-2 text-xs font-semibold text-seeket-orange transition-colors hover:bg-seeket-orange/[0.2] focus:outline-none focus-visible:ring-2 focus-visible:ring-seeket-orange/45"
          >
            Ver todos los perfiles
          </button>
        </div>
      </div>
    );
  }

  if (kind === 'favorites-filtered') {
    return (
      <div className="flex h-full items-center justify-center px-4">
        <div className="max-w-xs text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-xl border border-white/[0.12] bg-white/[0.05]">
            <Filter className="h-6 w-6 text-seeket-orange" strokeWidth={1.5} />
          </div>
          <p className="brand-display title-gradient text-3xl leading-none">Nada acá</p>
          <p className="mt-2 text-sm text-white/[0.55]">
            Tus favoritos no coinciden con la búsqueda o los filtros activos.
          </p>
          <button
            type="button"
            onClick={onClear}
            className="mt-4 rounded-lg border border-seeket-orange/35 bg-seeket-orange/[0.12] px-4 py-2 text-xs font-semibold text-seeket-orange transition-colors hover:bg-seeket-orange/[0.2] focus:outline-none focus-visible:ring-2 focus-visible:ring-seeket-orange/45"
          >
            Limpiar búsqueda y filtros
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full items-center justify-center px-4">
      <div className="max-w-xs text-center">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-xl border border-white/[0.12] bg-white/[0.05]">
          <Compass className="h-6 w-6 text-seeket-orange" strokeWidth={1.5} />
        </div>
        <p className="brand-display title-gradient text-3xl leading-none">Sin match</p>
        <p className="mt-2 text-sm text-white/[0.55]">
          Probá ajustar la búsqueda o limpiar algún filtro.
        </p>
        <button
          type="button"
          onClick={onClear}
          className="mt-4 rounded-lg border border-seeket-orange/35 bg-seeket-orange/[0.12] px-4 py-2 text-xs font-semibold text-seeket-orange transition-colors hover:bg-seeket-orange/[0.2] focus:outline-none focus-visible:ring-2 focus-visible:ring-seeket-orange/45"
        >
          Limpiar búsqueda y filtros
        </button>
      </div>
    </div>
  );
}

export default function DirectorioPage() {
  const {
    services,
    filteredServices,
    searchQuery,
    setSearchQuery,
    filters,
    setFilters,
    sort,
    setSort,
    favoritesOnly,
    setFavoritesOnly,
    loading,
    mobileFiltersOpen,
    setMobileFiltersOpen,
    toggleFavorite,
    isFavorite,
    reduceMotion,
    activeFilterCount,
    canClearFilters,
    clearAllFilters,
    emptyKind,
    resultsKey,
    mobileFiltersButtonRef,
    drawerRef,
  } = useDirectorioState();

  const router = useRouter();

  const handleViewService = useCallback(
    (service: PublicServiceEntry) => {
      router.push(`/servicio/${service.service_id}`);
    },
    [router],
  );

  const handleViewProfile = useCallback(
    (profileId: string) => {
      router.push(`/perfil/${profileId}`);
    },
    [router],
  );

  if (loading) return <DirectorioLoading />;

  return (
    <div className="relative h-[calc(100svh-3.5rem)] min-h-0 overflow-hidden">
      <div aria-hidden className="pointer-events-none absolute inset-0 z-0">
        <div className="ambient-glow -left-32 top-1/4 h-[26rem] w-[26rem] bg-seeket-red-vibrant/[0.13]" />
        <div className="ambient-glow -right-24 bottom-0 h-[22rem] w-[22rem] bg-seeket-orange/[0.11]" />
      </div>
      <AnimatedBubbles />
      <main className="relative z-10 flex h-full min-h-0 flex-col gap-3 px-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] pt-[calc(0.75rem+env(safe-area-inset-top))] sm:px-4 sm:pb-4 lg:flex-row lg:gap-4 lg:px-5">
        <section className="shrink-0 rounded-lg border border-white/[0.12] bg-black/[0.38] p-2.5 shadow-2xl shadow-black/25 backdrop-blur-xl lg:hidden">
          <div className="mb-2 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="brand-display title-gradient text-2xl leading-none">Directorio</p>
              <p className="mt-0.5 text-xs text-white/[0.55]">
                {filteredServices.length} de {services.length} perfiles
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                onClick={() => setFavoritesOnly((v) => !v)}
                aria-pressed={favoritesOnly}
                aria-label={favoritesOnly ? 'Ver todos' : 'Ver solo favoritos'}
                className={`flex h-10 w-10 items-center justify-center rounded-lg border transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-seeket-orange/45 ${
                  favoritesOnly
                    ? 'border-seeket-red-vibrant/50 bg-seeket-red-vibrant/[0.18] text-seeket-red-vibrant'
                    : 'border-white/[0.12] bg-white/[0.06] text-white/70 hover:bg-white/[0.1]'
                }`}
              >
                <Heart className={`h-4 w-4 ${favoritesOnly ? 'fill-current' : ''}`} />
              </button>
              <button
                ref={mobileFiltersButtonRef}
                type="button"
                onClick={() => setMobileFiltersOpen(true)}
                aria-expanded={mobileFiltersOpen}
                aria-controls="mobile-filters-drawer"
                aria-label={
                  activeFilterCount > 0
                    ? `Abrir filtros (${activeFilterCount} activos)`
                    : 'Abrir filtros'
                }
                className="relative flex h-10 w-10 items-center justify-center rounded-lg border border-seeket-orange/35 bg-seeket-orange/[0.12] text-seeket-orange transition-colors hover:bg-seeket-orange/[0.18] focus:outline-none focus-visible:ring-2 focus-visible:ring-seeket-orange/45"
              >
                <SlidersHorizontal className="h-4 w-4" />
                {activeFilterCount > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-seeket-orange px-1 text-[10px] font-bold leading-none text-black">
                    {activeFilterCount}
                  </span>
                )}
              </button>
            </div>
          </div>
          <label className="sr-only" htmlFor="mobile-search">Buscar por nombre o servicio</label>
          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-white/[0.45]" />
            <input
              id="mobile-search"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Busca nombre, servicio o especialidad"
              className="w-full rounded-lg border border-white/[0.12] bg-white/[0.07] py-2.5 pl-9 pr-3 text-sm text-white placeholder:text-white/35 transition-all focus:border-seeket-orange/45 focus:outline-none focus:ring-2 focus:ring-seeket-orange/25"
            />
          </div>
        </section>

        <aside className="hidden min-h-0 lg:flex lg:w-[16rem] lg:shrink-0 lg:flex-col lg:gap-3 xl:w-[18rem] 2xl:w-[20rem]">
          <div className="flex shrink-0 flex-col rounded-lg border border-white/[0.12] bg-black/[0.36] p-3 shadow-2xl shadow-black/20 backdrop-blur-xl">
            <p className="brand-display title-gradient text-3xl leading-none">Directorio</p>
            <p className="mt-1 text-xs leading-snug text-white/[0.55]">
              Proveedores listos para crecer con marcas que buscan criterio, ejecución y resultados.
            </p>
            <div className="my-3 h-px bg-gradient-to-r from-seeket-red-vibrant/[0.55] via-seeket-orange/35 to-transparent" />
            <label className="mb-1.5 block text-xs font-semibold text-white/75">Buscar por nombre</label>
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-white/[0.45]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Busca por nombre o servicio..."
                className="w-full rounded-lg border border-white/[0.15] bg-white/[0.08] py-2 pl-9 pr-3 text-xs text-white placeholder:text-white/35 transition-all focus:border-seeket-orange/45 focus:outline-none focus:ring-2 focus:ring-seeket-orange/25"
              />
            </div>
            <p className="mt-2 text-[11px] text-white/[0.45]">
              {filteredServices.length} resultados visibles
            </p>
          </div>
          <div className="flex shrink-0 flex-col gap-2 rounded-lg border border-white/[0.12] bg-black/[0.36] p-3 shadow-2xl shadow-black/20 backdrop-blur-xl">
            <label className="block text-xs font-semibold text-white/75">Ordenar por</label>
            <SortSelect sort={sort} onSortChange={setSort} />
            <button
              type="button"
              onClick={() => setFavoritesOnly((v) => !v)}
              aria-pressed={favoritesOnly}
              className={`flex items-center justify-center gap-2 rounded-lg border px-2 py-2 text-xs font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-seeket-orange/45 ${
                favoritesOnly
                  ? 'border-seeket-red-vibrant/50 bg-seeket-red-vibrant/[0.18] text-seeket-red-vibrant'
                  : 'border-white/[0.12] bg-white/[0.06] text-white/70 hover:bg-white/[0.1]'
              }`}
            >
              <Heart className={`h-3.5 w-3.5 ${favoritesOnly ? 'fill-current' : ''}`} />
              {favoritesOnly ? 'Viendo favoritos' : 'Solo favoritos'}
            </button>
            {canClearFilters && (
              <button
                type="button"
                onClick={clearAllFilters}
                className="text-[11px] font-medium text-white/45 underline-offset-2 hover:text-white/75 hover:underline"
              >
                {activeFilterCount > 0
                  ? `Limpiar ${activeFilterCount} filtro${activeFilterCount > 1 ? 's' : ''}`
                  : 'Limpiar búsqueda y orden'}
              </button>
            )}
          </div>
          <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-lg shadow-lg shadow-black/25">
            <FiltersPanel filters={filters} onFiltersChange={setFilters} />
          </div>
        </aside>

        <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-lg border border-white/10 bg-black/[0.24] shadow-2xl shadow-black/30 backdrop-blur-[2px]">
          {filteredServices.length === 0 ? (
            <EmptyResults
              kind={emptyKind}
              onClear={clearAllFilters}
              onShowAll={() => setFavoritesOnly(false)}
            />
          ) : (
            <VideoFeed
              services={filteredServices}
              onViewStrategy={handleViewService}
              onViewProfile={handleViewProfile}
              resultsKey={resultsKey}
              isFavorite={isFavorite}
              onToggleFavorite={toggleFavorite}
            />
          )}
        </div>
      </main>

      <p className="sr-only" role="status" aria-live="polite" aria-atomic="true">
        {filteredServices.length === 0
          ? 'Sin resultados con los filtros actuales'
          : `${filteredServices.length} resultado${filteredServices.length === 1 ? '' : 's'} visibles`}
      </p>

      <MobileFiltersDrawer
        filters={filters}
        setFilters={setFilters}
        sort={sort}
        setSort={setSort}
        mobileFiltersOpen={mobileFiltersOpen}
        setMobileFiltersOpen={setMobileFiltersOpen}
        activeFilterCount={activeFilterCount}
        clearAllFilters={clearAllFilters}
        filteredServicesLength={filteredServices.length}
        canClearFilters={canClearFilters}
        reduceMotion={Boolean(reduceMotion)}
        drawerRef={drawerRef}
      />
    </div>
  );
}
