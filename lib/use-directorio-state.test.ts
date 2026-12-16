import { describe, it, expect } from 'vitest';
import { sortServices, applyClientSideFilters } from './use-directorio-state';
import { PERFILES_MOCK } from '@/data/perfiles';
import type { DirectorioFilters } from './directorio-filters';
import { DEFAULT_DIRECTORIO_FILTERS } from './directorio-filters';
import type { SortOption } from './filters-url';

const svc = PERFILES_MOCK;

describe('use-directorio-state (funciones puras)', () => {
  describe('sortServices', () => {
    it('ordena por relevancia (fecha publicada descendente)', () => {
      const result = sortServices([...svc], 'relevance');
      const dates = result.map((s) => s.published_at);
      expect(dates).toEqual([...dates].sort((a, b) => b.localeCompare(a)));
    });

    it('ordena por precio ascendente (null al final)', () => {
      const result = sortServices([...svc], 'price-asc');
      const prices = result.map((s) => s.precio_inicial_num);
      const withPrice = prices.filter((p) => p != null);
      expect(withPrice).toEqual([...withPrice].sort((a, b) => (a as number) - (b as number)));
      expect(prices[prices.length - 1]).toBeNull();
    });

    it('ordena por precio descendente (null al final)', () => {
      const result = sortServices([...svc], 'price-desc');
      const prices = result.map((s) => s.precio_inicial_num);
      const withPrice = prices.filter((p) => p != null);
      expect(withPrice).toEqual([...withPrice].sort((a, b) => (b as number) - (a as number)));
      expect(prices[prices.length - 1]).toBeNull();
    });

    it('ordena por nivel de servicio', () => {
      const result = sortServices([...svc], 'level');
      const levels = result.map((s) => s.active_service_level);
      expect(levels).toEqual([...levels].sort((a, b) => b - a));
    });

    it('no muta el array original', () => {
      const original = [...svc].map((s) => s.service_id);
      sortServices([...svc], 'price-asc');
      expect(svc.map((s) => s.service_id)).toEqual(original);
    });
  });

  describe('applyClientSideFilters', () => {
    it('devuelve todos cuando no hay filtros activos', () => {
      const result = applyClientSideFilters([...svc], { ...DEFAULT_DIRECTORIO_FILTERS });
      expect(result).toHaveLength(svc.length);
    });

    it('filtra por país', () => {
      const filters: DirectorioFilters = {
        ...DEFAULT_DIRECTORIO_FILTERS,
        countryCodes: ['MX'],
      };
      const result = applyClientSideFilters([...svc], filters);
      expect(result.every((s) => s.country === 'MX')).toBe(true);
      expect(result.length).toBe(1);
    });

    it('filtra por nivel de perfil (tier)', () => {
      const filters: DirectorioFilters = {
        ...DEFAULT_DIRECTORIO_FILTERS,
        profileTier: ['premium'],
      };
      const result = applyClientSideFilters([...svc], filters);
      expect(result.every((s) => s.tier_level === 'premium')).toBe(true);
    });

    it('filtra por nivel de servicio', () => {
      const filters: DirectorioFilters = {
        ...DEFAULT_DIRECTORIO_FILTERS,
        serviceLevel: [3],
      };
      const result = applyClientSideFilters([...svc], filters);
      expect(result.every((s) => s.active_service_level === 3)).toBe(true);
    });

    it('filtra por categoría', () => {
      const filters: DirectorioFilters = {
        ...DEFAULT_DIRECTORIO_FILTERS,
        category: ['Branding e identidad visual'],
      };
      const result = applyClientSideFilters([...svc], filters);
      expect(result.length).toBe(1);
      expect(result[0].service_id).toBe('svc-3');
    });

    it('filtra por idioma', () => {
      const filters: DirectorioFilters = {
        ...DEFAULT_DIRECTORIO_FILTERS,
        languages: ['Francés'],
      };
      const result = applyClientSideFilters([...svc], filters);
      expect(result.length).toBe(1);
      expect(result[0].service_id).toBe('svc-4');
    });

    it('filtra por presupuesto (rango + billing)', () => {
      const filters: DirectorioFilters = {
        ...DEFAULT_DIRECTORIO_FILTERS,
        budgetType: 'hourly',
        budgetRange: [0, 500],
      };
      const result = applyClientSideFilters([...svc], filters);
      expect(result.map((s) => s.service_id).sort()).toEqual(['svc-4', 'svc-5']);
    });

    it('combina varios filtros', () => {
      const filters: DirectorioFilters = {
        ...DEFAULT_DIRECTORIO_FILTERS,
        countryCodes: ['MX'],
        profileTier: ['ascenso'],
      };
      const result = applyClientSideFilters([...svc], filters);
      expect(result.length).toBe(1);
      expect(result[0].service_id).toBe('svc-1');
    });

    it('no devuelve resultados cuando el filtro no coincide con nada', () => {
      const filters: DirectorioFilters = {
        ...DEFAULT_DIRECTORIO_FILTERS,
        countryCodes: ['XX'],
      };
      const result = applyClientSideFilters([...svc], filters);
      expect(result).toHaveLength(0);
    });
  });
});
