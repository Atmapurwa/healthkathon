import { NextRequest, NextResponse } from 'next/server';
import { ReminderService } from '@/lib/services';
import { getErrorMessage } from '@/lib/utils';

// PATCH /api/reminders/[id]/skipped - Mark reminder as skipped
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { notes } = body;

    const reminder = await ReminderService.markAsSkipped(id, notes);

    return NextResponse.json({ data: reminder, error: null });
  } catch (error) {
    return NextResponse.json(
      { data: null, error: getErrorMessage(error) },
      { status: 500 }
    );
  }
}
