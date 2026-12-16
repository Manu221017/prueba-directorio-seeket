'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import FiltersPanel from '@/components/FiltersPanel';
import SortSelect from '@/components/SortSelect';
import type { DirectorioFilters } from '@/lib/directorio-filters';
import type { SortOption } from '@/lib/filters-url';

interface MobileFiltersDrawerProps {
  filters: DirectorioFilters;
  setFilters: (filters: DirectorioFilters) => void;
  sort: SortOption;
  setSort: (sort: SortOption) => void;
  mobileFiltersOpen: boolean;
  setMobileFiltersOpen: (open: boolean) => void;
  activeFilterCount: number;
  clearAllFilters: () => void;
  filteredServicesLength: number;
  canClearFilters: boolean;
  reduceMotion: boolean;
  drawerRef: React.Ref<HTMLDivElement>;
}

export default function MobileFiltersDrawer({
  filters,
  setFilters,
  sort,
  setSort,
  mobileFiltersOpen,
  setMobileFiltersOpen,
  activeFilterCount,
  clearAllFilters,
  filteredServicesLength,
  canClearFilters,
  reduceMotion,
  drawerRef,
}: MobileFiltersDrawerProps) {
  return (
    <AnimatePresence>
      {mobileFiltersOpen && (
        <motion.div
          key="mobile-filters"
          id="mobile-filters-drawer"
          className="fixed inset-0 z-[120] lg:hidden"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduceMotion ? 0.12 : 0.2 }}
        >
          <button
            type="button"
            tabIndex={-1}
            aria-label="Cerrar panel de filtros"
            className="absolute inset-0 bg-black/55"
            onClick={() => setMobileFiltersOpen(false)}
          />
          <motion.div
            ref={drawerRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="mobile-filters-title"
            tabIndex={-1}
            className="absolute inset-x-2 bottom-2 flex max-h-[82svh] min-h-0 flex-col overflow-hidden rounded-lg border border-white/[0.14] bg-[#080706]/[0.96] shadow-2xl shadow-black/70 focus:outline-none"
            initial={reduceMotion ? { opacity: 0 } : { y: '110%', opacity: 0.85 }}
            animate={reduceMotion ? { opacity: 1 } : { y: 0, opacity: 1 }}
            exit={reduceMotion ? { opacity: 0 } : { y: '110%', opacity: 0.85 }}
            transition={
              reduceMotion
                ? { duration: 0.12 }
                : { type: 'spring', stiffness: 420, damping: 34 }
            }
          >
            <div className="flex shrink-0 items-center justify-between border-b border-white/10 px-3 py-3">
              <div>
                <p id="mobile-filters-title" className="brand-display text-2xl leading-none text-white">
                  Afinar búsqueda
                </p>
                <p className="mt-0.5 text-xs text-white/50">Orden, filtros y presupuesto.</p>
              </div>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/[0.12] bg-white/[0.06] text-white/80 transition-colors hover:bg-white/[0.1] focus:outline-none focus-visible:ring-2 focus-visible:ring-seeket-orange/45"
                aria-label="Cerrar filtros"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="shrink-0 space-y-2 border-b border-white/10 px-3 py-3">
              <label className="block text-xs font-semibold text-white/75">Ordenar por</label>
              <SortSelect sort={sort} onSortChange={setSort} />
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
            <div className="min-h-0 flex-1 overflow-hidden">
              <FiltersPanel filters={filters} onFiltersChange={setFilters} />
            </div>
            <div className="shrink-0 border-t border-white/10 p-3">
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="w-full rounded-lg border border-seeket-orange/40 bg-seeket-orange/[0.16] px-4 py-2.5 text-sm font-semibold text-seeket-orange transition-colors hover:bg-seeket-orange/[0.24] focus:outline-none focus-visible:ring-2 focus-visible:ring-seeket-orange/45"
              >
                Ver {filteredServicesLength} resultado{filteredServicesLength === 1 ? '' : 's'}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
