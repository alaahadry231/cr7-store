import { NextResponse } from 'next/server';
import { sql } from '@/lib/db';

export async function GET() {
  try {
    const customers = await sql`SELECT id, name FROM customers ORDER BY name ASC`;
    return NextResponse.json({ customers });
  } catch (error) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}