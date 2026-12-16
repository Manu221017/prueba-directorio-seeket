import type { PublicServiceEntry } from '@/lib/types';

const API_BASE = '';

async function json<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(text || `Error ${res.status}`);
  }
  return res.json();
}

export async function fetchServices(): Promise<PublicServiceEntry[]> {
  return json<PublicServiceEntry[]>(
    await fetch(`${API_BASE}/api/services`, { cache: 'no-store' })
  );
}

export async function fetchServiceById(serviceId: string): Promise<PublicServiceEntry> {
  return json<PublicServiceEntry>(
    await fetch(`${API_BASE}/api/services/${serviceId}`, { cache: 'no-store' })
  );
}

export async function fetchProfiles(): Promise<PublicServiceEntry[]> {
  return json<PublicServiceEntry[]>(
    await fetch(`${API_BASE}/api/profiles`, { cache: 'no-store' })
  );
}

export async function fetchServicesByProfile(profileId: string): Promise<PublicServiceEntry[]> {
  return json<PublicServiceEntry[]>(
    await fetch(`${API_BASE}/api/profiles/${profileId}`, { cache: 'no-store' })
  );
}