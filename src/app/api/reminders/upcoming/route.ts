import { NextResponse } from 'next/server';
import { ReminderService } from '@/lib/services';
import { getErrorMessage } from '@/lib/utils';

// GET /api/reminders/upcoming - Get upcoming reminders for notifications
export async function GET() {
  try {
    const reminders = await ReminderService.getUpcomingReminders();
    
    return NextResponse.json(reminders);
  } catch (error) {
    console.error('Error fetching upcoming reminders:', error);
    return NextResponse.json(
      { error: getErrorMessage(error) || 'Failed to fetch reminders' },
      { status: 500 }
    );
  }
}
