import { NextRequest, NextResponse } from 'next/server';
import { ScheduleService } from '@/lib/services';
import { getErrorMessage } from '@/lib/utils';

// GET /api/schedules?medication_id=xxx
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const medicationId = searchParams.get('medication_id');

    if (!medicationId) {
      return NextResponse.json(
        { data: null, error: 'medication_id is required' },
        { status: 400 }
      );
    }

    const schedules = await ScheduleService.getSchedulesByMedication(medicationId);
    return NextResponse.json({ data: schedules, error: null });
  } catch (error) {
    return NextResponse.json(
      { data: null, error: getErrorMessage(error) },
      { status: 500 }
    );
  }
}

// POST /api/schedules - Create new schedule
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const schedule = await ScheduleService.createSchedule(body);
    return NextResponse.json({ data: schedule, error: null }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { data: null, error: getErrorMessage(error) },
      { status: 500 }
    );
  }
}
