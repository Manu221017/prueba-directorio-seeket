import { PERFILES_MOCK } from '@/data/perfiles';
import { NextResponse } from 'next/server';

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ service_id: string }> }
) {
  const { service_id } = await params;
  const service = PERFILES_MOCK.find((s) => s.service_id === service_id);
  if (!service) {
    return NextResponse.json({ error: 'Servicio no encontrado' }, { status: 404 });
  }
  return NextResponse.json(service);
}