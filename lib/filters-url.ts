import type { DirectorioFilters } from '@/lib/directorio-filters';
import { DEFAULT_DIRECTORIO_FILTERS } from '@/lib/directorio-filters';
import type { TierLevel } from '@/lib/types';

export type SortOption = 'relevance' | 'price-asc' | 'price-desc' | 'level';

const SORT_OPTIONS: { id: SortOption; label: string }[] = [
  { id: 'relevance', label: 'Relevancia' },
  { id: 'price-asc', label: 'Precio: menor a mayor' },
  { id: 'price-desc', label: 'Precio: mayor a menor' },
  { id: 'level', label: 'Nivel de servicio' },
];

export const SORT_SELECT_OPTIONS = SORT_OPTIONS;

function csv(value: string[]): string {
  return value.join(',');
}

function parseCsv(value: string | null): string[] {
  if (!value) return [];
  return value.split(',').map((s) => s.trim()).filter(Boolean);
}

export function filtersToParams(
  filters: DirectorioFilters,
  query: string,
  sort: SortOption,
  favoritesOnly = false,
): URLSearchParams {
  const p = new URLSearchParams();
  if (query.trim()) p.set('q', query.trim());
  if (sort !== 'relevance') p.set('sort', sort);
  if (favoritesOnly) p.set('fav', '1');
  if (filters.profileTier.length) p.set('tier', csv(filters.profileTier));
  if (filters.serviceLevel.length) p.set('level', csv(filters.serviceLevel.map(String)));
  if (filters.budgetType) p.set('budgetType', filters.budgetType);
  if (filters.budgetType && (filters.budgetRange[0] !== 0 || filters.budgetRange[1] !== 5000)) {
    p.set('budget', `${filters.budgetRange[0]}-${filters.budgetRange[1]}`);
  }
  if (filters.countryCodes.length) p.set('countries', csv(filters.countryCodes));
  if (filters.talentType && filters.talentType !== 'both') p.set('talent', filters.talentType);
  if (filters.category.length) p.set('cat', csv(filters.category));
  if (filters.microCategory.length) p.set('micro', csv(filters.microCategory));
  if (filters.languages.length) p.set('lang', csv(filters.languages));
  return p;
}

export function filtersToUrl(
  filters: DirectorioFilters,
  query: string,
  sort: SortOption,
  favoritesOnly = false,
): string {
  const p = filtersToParams(filters, query, sort, favoritesOnly);
  const qs = p.toString();
  return qs ? `/?${qs}` : '/';
}

export function parseUrlState(): {
  filters: DirectorioFilters;
  query: string;
  sort: SortOption;
  favoritesOnly: boolean;
} {
  const fallback = {
    filters: { ...DEFAULT_DIRECTORIO_FILTERS },
    query: '',
    sort: 'relevance' as SortOption,
    favoritesOnly: false,
  };
  if (typeof window === 'undefined') return fallback;
  const sp = new URLSearchParams(window.location.search);
  const filters: DirectorioFilters = { ...DEFAULT_DIRECTORIO_FILTERS };
  const tier = parseCsv(sp.get('tier')) as TierLevel[];
  if (tier.length) filters.profileTier = tier.filter((t) => ['ascenso', 'verificado', 'premium'].includes(t));
  const level = parseCsv(sp.get('level'));
  if (level.length) {
    filters.serviceLevel = level
      .map(Number)
      .filter((n): n is 1 | 2 | 3 => n === 1 || n === 2 || n === 3);
  }
  const budgetType = sp.get('budgetType');
  if (budgetType === 'hourly' || budgetType === 'project') filters.budgetType = budgetType;
  const budget = sp.get('budget');
  if (budget) {
    const [a, b] = budget.split('-').map(Number);
    if (Number.isFinite(a) && Number.isFinite(b)) {
      filters.budgetRange = [Math.max(0, a), Math.min(5000, b)];
    }
  }
  const countries = parseCsv(sp.get('countries'));
  if (countries.length) filters.countryCodes = countries;
  const talent = sp.get('talent');
  if (talent === 'freelancer' || talent === 'agency') filters.talentType = talent;
  const cat = parseCsv(sp.get('cat'));
  if (cat.length) filters.category = cat;
  const micro = parseCsv(sp.get('micro'));
  if (micro.length) filters.microCategory = micro;
  const lang = parseCsv(sp.get('lang'));
  if (lang.length) filters.languages = lang;

  const sort = sp.get('sort');
  const validSort: SortOption = SORT_OPTIONS.some((o) => o.id === sort)
    ? (sort as SortOption)
    : 'relevance';

  return {
    filters,
    query: sp.get('q') ?? '',
    sort: validSort,
    favoritesOnly: sp.get('fav') === '1',
  };
}

export function countActiveFilters(filters: DirectorioFilters): number {
  let count = 0;
  if (filters.profileTier.length > 0) count++;
  if (filters.serviceLevel.length > 0) count++;
  if (filters.budgetType) count++;
  if (filters.countryCodes.length > 0) count++;
  if (filters.talentType && filters.talentType !== 'both') count++;
  if (filters.category.length > 0) count++;
  if (filters.microCategory.length > 0) count++;
  if (filters.languages.length > 0) count++;
  return count;
}
