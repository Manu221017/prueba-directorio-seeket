'use client';

import { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { useFavorites } from '@/lib/favorites';
import {
  countActiveFilters,
  filtersToUrl,
  parseUrlState,
  type SortOption,
} from '@/lib/filters-url';
import type { DirectorioFilters } from '@/lib/directorio-filters';
import { DEFAULT_DIRECTORIO_FILTERS } from '@/lib/directorio-filters';
import { fetchServices } from '@/lib/api';
import type { PublicServiceEntry } from '@/lib/types';

const TIER_ORDER: Record<string, number> = { premium: 0, verificado: 1, ascenso: 2 };
const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function sortServices(services: PublicServiceEntry[], sort: SortOption): PublicServiceEntry[] {
  return [...services].sort((a, b) => {
    let primary = 0;
    if (sort === 'price-asc') {
      primary = (a.precio_inicial_num ?? Infinity) - (b.precio_inicial_num ?? Infinity);
    } else if (sort === 'price-desc') {
      primary = (b.precio_inicial_num ?? -Infinity) - (a.precio_inicial_num ?? -Infinity);
    } else if (sort === 'level') {
      primary =
        (TIER_ORDER[a.tier_level] ?? 9) - (TIER_ORDER[b.tier_level] ?? 9) ||
        b.active_service_level - a.active_service_level;
    } else {
      primary = b.published_at.localeCompare(a.published_at);
    }
    return primary || a.service_id.localeCompare(b.service_id);
  });
}

export function applyClientSideFilters(services: PublicServiceEntry[], filters: DirectorioFilters): PublicServiceEntry[] {
  let filtered = services;
  if (filters.countryCodes.length > 0) {
    filtered = filtered.filter((s) => s.country != null && filters.countryCodes.includes(s.country));
  }
  if (filters.profileTier.length > 0) {
    filtered = filtered.filter((s) => filters.profileTier.includes(s.tier_level));
  }
  if (filters.serviceLevel.length > 0) {
    filtered = filtered.filter((s) => filters.serviceLevel.includes(s.active_service_level));
  }
  if (filters.talentType && filters.talentType !== 'both') {
    filtered = filtered.filter((s) => (filters.talentType === 'agency' ? s.is_agency : !s.is_agency));
  }
  if (filters.category.length > 0) {
    filtered = filtered.filter((s) => (s.macro_category_name ? filters.category.includes(s.macro_category_name) : false));
  }
  if (filters.microCategory.length > 0) {
    filtered = filtered.filter((s) => s.micro_category_name != null && filters.microCategory.includes(s.micro_category_name));
  }
  if (filters.languages.length > 0) {
    filtered = filtered.filter((s) =>
      s.languages.some((l: { idioma: string; nivel: string }) =>
        filters.languages.some((sel: string) => l.idioma?.trim().toLowerCase() === sel.trim().toLowerCase()),
      ),
    );
  }
  if (filters.budgetType) {
    filtered = filtered.filter((s) => {
      if (s.precio_inicial_num == null) return false;
      const billing = s.pricing_scheme?.billing;
      if (billing === 'hourly' || billing === 'project') {
        if (billing !== filters.budgetType) return false;
      }
      return (
        s.precio_inicial_num >= filters.budgetRange[0] &&
        s.precio_inicial_num <= filters.budgetRange[1]
      );
    });
  }
  return filtered;
}

export function useDirectorioState() {
  const [services, setServices] = useState<PublicServiceEntry[]>([]);
  const [filteredServices, setFilteredServices] = useState<PublicServiceEntry[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filters, setFilters] = useState<DirectorioFilters>({ ...DEFAULT_DIRECTORIO_FILTERS });
  const [sort, setSort] = useState<SortOption>('relevance');
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [loading, setLoading] = useState(true);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const mobileFiltersButtonRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();
  const { favoriteIds, toggleFavorite, isFavorite } = useFavorites();

  useEffect(() => {
    const urlState = parseUrlState();
    setSearchQuery(urlState.query);
    setFilters(urlState.filters);
    setSort(urlState.sort);
    setFavoritesOnly(urlState.favoritesOnly);

    let cancelled = false;
    fetchServices()
      .then((data) => {
        if (!cancelled) {
          setServices(data);
          setFilteredServices(data);
          setLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (loading) return;
    window.history.replaceState(null, '', filtersToUrl(filters, searchQuery, sort, favoritesOnly));
  }, [filters, searchQuery, sort, favoritesOnly, loading]);

  const deferredSearchQuery = useDeferredValue(searchQuery);

  const applyFilters = useCallback(() => {
    const qLower = deferredSearchQuery.trim().toLowerCase();
    let filtered = [...services];
    if (favoritesOnly) {
      filtered = filtered.filter((s) => favoriteIds.includes(s.profile_id));
    }
    if (qLower) {
      filtered = filtered.filter(
        (s) =>
          (s.display_name ?? '').toLowerCase().includes(qLower) ||
          s.service_title.toLowerCase().includes(qLower) ||
          s.search_tags.some((tag) => tag.toLowerCase().includes(qLower)),
      );
    }
    filtered = applyClientSideFilters(filtered, filters);
    filtered = sortServices(filtered, sort);
    setFilteredServices(filtered);
  }, [services, deferredSearchQuery, filters, sort, favoritesOnly, favoriteIds]);

  useEffect(() => {
    applyFilters();
  }, [applyFilters]);

  const clearAllFilters = useCallback(() => {
    setFilters({ ...DEFAULT_DIRECTORIO_FILTERS });
    setSearchQuery('');
    setFavoritesOnly(false);
    setSort('relevance');
  }, []);

  const activeFilterCount = useMemo(() => countActiveFilters(filters), [filters]);
  const canClearFilters =
    activeFilterCount > 0 || favoritesOnly || sort !== 'relevance' || searchQuery.trim().length > 0;

  const emptyKind =
    favoritesOnly && favoriteIds.length === 0
      ? ('no-favorites' as const)
      : favoritesOnly
        ? ('favorites-filtered' as const)
        : ('no-match' as const);

  const resultsKey = useMemo(
    () => `${searchQuery.trim()}::${JSON.stringify(filters)}::${sort}::${favoritesOnly}`,
    [searchQuery, filters, sort, favoritesOnly],
  );

  useEffect(() => {
    if (!mobileFiltersOpen) return;
    const drawer = drawerRef.current;
    if (!drawer) return;
    const previousOverflow = document.body.style.overflow;
    const buttonRef = mobileFiltersButtonRef.current;
    document.body.style.overflow = 'hidden';
    const focusables = () =>
      Array.from(drawer.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
        (el) => !el.hasAttribute('disabled') && el.getClientRects().length > 0,
      );
    const initial = focusables();
    (initial[0] ?? drawer).focus();
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileFiltersOpen(false);
        return;
      }
      if (e.key !== 'Tab') return;
      const items = focusables();
      if (items.length === 0) {
        e.preventDefault();
        drawer.focus();
        return;
      }
      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement as HTMLElement | null;
      if (e.shiftKey) {
        if (active === first || active === drawer || !drawer.contains(active)) {
          e.preventDefault();
          last.focus();
        }
      } else if (active === last || !drawer.contains(active)) {
        e.preventDefault();
        first.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
      buttonRef?.focus();
    };
  }, [mobileFiltersOpen]);

  return {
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
    favoriteIds,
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
  };
}
