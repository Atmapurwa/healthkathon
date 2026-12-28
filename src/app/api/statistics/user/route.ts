import { NextResponse } from 'next/server';
import { StatisticsService } from '@/lib/services';
import { getErrorMessage } from '@/lib/utils';

// GET /api/statistics/user - Get user medication statistics
export async function GET() {
  try {
    const stats = await StatisticsService.getUserStats();
    return NextResponse.json({ data: stats, error: null });
  } catch (error) {
    return NextResponse.json(
      { data: null, error: getErrorMessage(error) },
      { status: 500 }
    );
  }
}
