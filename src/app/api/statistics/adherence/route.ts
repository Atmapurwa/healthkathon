import { NextResponse } from 'next/server';
import { StatisticsService } from '@/lib/services';
import { getErrorMessage } from '@/lib/utils';

// GET /api/statistics/adherence - Get medication adherence
export async function GET() {
  try {
    const adherence = await StatisticsService.getMedicationAdherence();
    return NextResponse.json({ data: adherence, error: null });
  } catch (error) {
    return NextResponse.json(
      { data: null, error: getErrorMessage(error) },
      { status: 500 }
    );
  }
}
