import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import PublicServiceCard from './PublicServiceCard';
import { PERFILES_MOCK } from '@/data/perfiles';

describe('PublicServiceCard', () => {
  it('renderiza el nombre del proveedor', () => {
    const service = PERFILES_MOCK[0];
    render(<PublicServiceCard service={service} />);
    expect(screen.getByText(service.display_name ?? '')).toBeDefined();
  });

  it('renderiza el país del proveedor', () => {
    const service = PERFILES_MOCK[0];
    render(<PublicServiceCard service={service} />);
    expect(screen.getAllByText('México').length).toBeGreaterThan(0);
  });

  it('muestra el precio cuando existe', () => {
    const service = PERFILES_MOCK[0];
    render(<PublicServiceCard service={service} />);
    const prices = screen.getAllByText('850 USD');
    expect(prices.length).toBeGreaterThan(0);
  });

  it('no muestra precio cuando es null', () => {
    const service = PERFILES_MOCK.find((s) => s.precio_inicial_num === null)!;
    render(<PublicServiceCard service={service} />);
    expect(screen.queryByText('USD')).toBeNull();
  });

  it('muestra tags de enfoque', () => {
    const service = PERFILES_MOCK[0];
    render(<PublicServiceCard service={service} />);
    service.search_tags.slice(0, 4).forEach((tag) => {
      expect(screen.getAllByText(tag).length).toBeGreaterThan(0);
    });
  });
});