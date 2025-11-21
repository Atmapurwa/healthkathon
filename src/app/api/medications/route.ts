import { NextRequest, NextResponse } from 'next/server';
import { MedicationService } from '@/lib/services';

// GET /api/medications - Get all medications
export async function GET() {
  try {
    const medications = await MedicationService.getMedications();
    return NextResponse.json({ data: medications, error: null });
  } catch (error: any) {
    return NextResponse.json(
      { data: null, error: error.message },
      { status: 500 }
    );
  }
}

// POST /api/medications - Create new medication
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const medication = await MedicationService.createMedication(body);
    return NextResponse.json({ data: medication, error: null }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json(
      { data: null, error: error.message },
      { status: 500 }
    );
  }
}
