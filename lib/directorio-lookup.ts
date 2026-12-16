import { PERFILES_MOCK } from '@/data/perfiles';
import type { PublicServiceEntry } from '@/lib/types';

export function findServiceById(serviceId: string): PublicServiceEntry | undefined {
  return PERFILES_MOCK.find((s) => s.service_id === serviceId);
}

export function findServicesByProfileId(profileId: string): PublicServiceEntry[] {
  return PERFILES_MOCK.filter((s) => s.profile_id === profileId);
}

export function listServiceStaticParams(): { service_id: string }[] {
  return PERFILES_MOCK.map((s) => ({ service_id: s.service_id }));
}

export function listProfileStaticParams(): { profile_id: string }[] {
  const seen = new Set<string>();
  const params: { profile_id: string }[] = [];
  for (const s of PERFILES_MOCK) {
    if (seen.has(s.profile_id)) continue;
    seen.add(s.profile_id);
    params.push({ profile_id: s.profile_id });
  }
  return params;
}
