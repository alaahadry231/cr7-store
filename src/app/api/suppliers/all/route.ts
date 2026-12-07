import { NextResponse } from 'next/server';
import { sql } from '@/lib/db';

export async function GET() {
  try {
    const suppliers = await sql`SELECT id, name FROM suppliers ORDER BY name ASC`;
    return NextResponse.json({ suppliers });
  } catch (error) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}