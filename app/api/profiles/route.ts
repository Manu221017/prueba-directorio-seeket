import { PERFILES_MOCK } from '@/data/perfiles';
import { NextResponse } from 'next/server';

export async function GET() {
  const seen = new Set<string>();
  const profiles = PERFILES_MOCK.filter((s) => {
    if (seen.has(s.profile_id)) return false;
    seen.add(s.profile_id);
    return true;
  });
  return NextResponse.json(profiles);
}