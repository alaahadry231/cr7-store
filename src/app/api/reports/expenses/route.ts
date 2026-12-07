import { NextResponse } from 'next/server';
import { sql } from '@/lib/db';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const period = searchParams.get('period') || 'month';
  
  let interval = '30 days';
  if (period === 'week') interval = '7 days';
  if (period === 'year') interval = '1 year';

  try {
    const transactions = await sql`
      SELECT * FROM transactions 
      WHERE type = 'expense' AND created_at >= NOW() - INTERVAL '${sql.unsafe(interval)}'
      ORDER BY created_at DESC
    `;
    
    const total = transactions.reduce((sum: number, t: any) => sum + Number(t.amount), 0);
    
    return NextResponse.json({ transactions, total });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}