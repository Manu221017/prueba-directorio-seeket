import { describe, it, expect } from 'vitest';
import {
  findServiceById,
  findServicesByProfileId,
  listServiceStaticParams,
  listProfileStaticParams,
} from './directorio-lookup';

describe('directorio-lookup', () => {
  it('encuentra un servicio existente', () => {
    const service = findServiceById('svc-1');
    expect(service?.service_title).toContain('Shopify');
  });

  it('devuelve undefined para servicio inexistente (base de notFound)', () => {
    expect(findServiceById('svc-no-existe')).toBeUndefined();
  });

  it('encuentra servicios de un perfil', () => {
    const services = findServicesByProfileId('profile-1');
    expect(services).toHaveLength(1);
    expect(services[0].service_id).toBe('svc-1');
  });

  it('devuelve lista vacía para perfil inexistente (base de notFound)', () => {
    expect(findServicesByProfileId('profile-no-existe')).toEqual([]);
  });

  it('lista params estáticos de servicios sin duplicar', () => {
    const params = listServiceStaticParams();
    expect(params.some((p) => p.service_id === 'svc-1')).toBe(true);
    expect(new Set(params.map((p) => p.service_id)).size).toBe(params.length);
  });

  it('lista params estáticos de perfiles sin duplicar', () => {
    const params = listProfileStaticParams();
    expect(params.some((p) => p.profile_id === 'profile-1')).toBe(true);
    expect(new Set(params.map((p) => p.profile_id)).size).toBe(params.length);
  });
});
