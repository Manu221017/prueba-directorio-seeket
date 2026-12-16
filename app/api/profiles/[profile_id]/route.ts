import { PERFILES_MOCK } from '@/data/perfiles';
import { NextResponse } from 'next/server';

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ profile_id: string }> }
) {
  const { profile_id } = await params;
  const services = PERFILES_MOCK.filter((s) => s.profile_id === profile_id);
  if (services.length === 0) {
    return NextResponse.json({ error: 'Perfil no encontrado' }, { status: 404 });
  }
  return NextResponse.json(services);
}