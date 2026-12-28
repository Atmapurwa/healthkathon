import { NextRequest, NextResponse } from 'next/server';
import { MedicationService } from '@/lib/services';
import { getErrorMessage } from '@/lib/utils';

// GET /api/medications/[id] - Get medication by ID
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const medication = await MedicationService.getMedicationWithSchedules(id);
    return NextResponse.json({ data: medication, error: null });
  } catch (error) {
    return NextResponse.json(
      { data: null, error: getErrorMessage(error) },
      { status: 500 }
    );
  }
}

// PATCH /api/medications/[id] - Update medication
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const medication = await MedicationService.updateMedication(id, body);
    return NextResponse.json({ data: medication, error: null });
  } catch (error) {
    return NextResponse.json(
      { data: null, error: getErrorMessage(error) },
      { status: 500 }
    );
  }
}

// DELETE /api/medications/[id] - Delete medication
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    await MedicationService.deleteMedication(id);
    return NextResponse.json({ data: { success: true }, error: null });
  } catch (error) {
    return NextResponse.json(
      { data: null, error: getErrorMessage(error) },
      { status: 500 }
    );
  }
}
