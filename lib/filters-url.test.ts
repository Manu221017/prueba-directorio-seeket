import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { filtersToParams, parseUrlState, countActiveFilters, filtersToUrl } from './filters-url';
import { DEFAULT_DIRECTORIO_FILTERS } from './directorio-filters';
import type { TierLevel } from '@/lib/types';

function mockLocation(search: string) {
  const originalLocation = window.location;
  const mock: Location = {
    search,
    hash: '',
    href: `http://localhost:3000${search}`,
    origin: 'http://localhost:3000',
    protocol: 'http:',
    host: 'localhost:3000',
    hostname: 'localhost',
    port: '3000',
    pathname: '/',
    assign: vi.fn(),
    replace: vi.fn(),
    reload: vi.fn(),
    toString: () => `http://localhost:3000${search}`,
  } as unknown as Location;
  Object.defineProperty(window, 'location', { value: mock, configurable: true });
  return originalLocation;
}

describe('filters-url', () => {
  let originalLocation: Location;

  beforeEach(() => {
    originalLocation = window.location;
  });

  afterEach(() => {
    Object.defineProperty(window, 'location', { value: originalLocation, configurable: true });
    vi.restoreAllMocks();
  });

  it('convierte filtros vacíos en query string vacía', () => {
    const p = filtersToParams(DEFAULT_DIRECTORIO_FILTERS, '', 'relevance');
    expect(p.toString()).toBe('');
  });

  it('incluye sort y query cuando existen', () => {
    const p = filtersToParams(DEFAULT_DIRECTORIO_FILTERS, 'react', 'price-asc');
    expect(p.get('q')).toBe('react');
    expect(p.get('sort')).toBe('price-asc');
  });

  it('cuenta filtros activos', () => {
    const f = { ...DEFAULT_DIRECTORIO_FILTERS, profileTier: ['premium'] as TierLevel[] };
    expect(countActiveFilters(f)).toBe(1);
  });

  it('filtrosToUrl devuelve "/" cuando no hay query', () => {
    expect(filtersToUrl(DEFAULT_DIRECTORIO_FILTERS, '', 'relevance')).toBe('/');
  });

  it('filtrosToUrl devuelve "/?q=..." cuando hay búsqueda', () => {
    expect(filtersToUrl(DEFAULT_DIRECTORIO_FILTERS, 'react', 'relevance')).toBe('/?q=react');
  });

  it('parseUrlState devuelve valores por defecto sin query string', () => {
    mockLocation('');
    const state = parseUrlState();
    expect(state.query).toBe('');
    expect(state.sort).toBe('relevance');
    expect(state.favoritesOnly).toBe(false);
    expect(state.filters).toEqual(DEFAULT_DIRECTORIO_FILTERS);
  });

  it('parseUrlState lee tier, nivel, país y búsqueda de la URL', () => {
    mockLocation('?q=shopify&tier=premium&level=3&countries=MX,CO&sort=price-asc&fav=1');
    const state = parseUrlState();
    expect(state.query).toBe('shopify');
    expect(state.sort).toBe('price-asc');
    expect(state.favoritesOnly).toBe(true);
    expect(state.filters.profileTier).toContain('premium');
    expect(state.filters.serviceLevel).toContain(3);
    expect(state.filters.countryCodes).toEqual(['MX', 'CO']);
  });

  it('parseUrlState ignora valores de tier inválidos', () => {
    mockLocation('?tier=inexistente');
    const state = parseUrlState();
    expect(state.filters.profileTier).toEqual([]);
  });

  it('parseUrlState ignora sort inválido y usa relevance', () => {
    mockLocation('?sort=invalido');
    const state = parseUrlState();
    expect(state.sort).toBe('relevance');
  });

  it('cuenta múltiples filtros activos', () => {
    const f = {
      ...DEFAULT_DIRECTORIO_FILTERS,
      profileTier: ['premium'] as TierLevel[],
      serviceLevel: [1, 2] as (1 | 2 | 3)[],
      countryCodes: ['MX', 'AR'],
    };
    expect(countActiveFilters(f)).toBe(3);
  });

  it('no cuenta talentType both como filtro activo', () => {
    const f = { ...DEFAULT_DIRECTORIO_FILTERS, talentType: 'both' as const };
    expect(countActiveFilters(f)).toBe(0);
  });
});