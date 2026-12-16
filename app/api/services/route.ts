import { PERFILES_MOCK } from '@/data/perfiles';
import { NextResponse } from 'next/server';

export async function GET() {
  return NextResponse.json(PERFILES_MOCK);
}