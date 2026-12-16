import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import FiltersPanel from './FiltersPanel';
import { DEFAULT_DIRECTORIO_FILTERS } from '@/lib/directorio-filters';

describe('FiltersPanel', () => {
  it('renderiza el título del panel de filtros', () => {
    render(
      <FiltersPanel filters={DEFAULT_DIRECTORIO_FILTERS} onFiltersChange={() => {}} />,
    );
    expect(screen.getByText(/Filtros/i)).toBeDefined();
  });

  it('renderiza los wizards de filtro principales', () => {
    render(
      <FiltersPanel filters={DEFAULT_DIRECTORIO_FILTERS} onFiltersChange={() => {}} />,
    );
    ['Etiqueta de perfil', 'Nivel del servicio', 'Ubicación', 'Tipo de talento', 'Idiomas', 'Categoría'].forEach((label) => {
      expect(screen.getAllByText(new RegExp(label, 'i')).length).toBeGreaterThan(0);
    });
  });
});