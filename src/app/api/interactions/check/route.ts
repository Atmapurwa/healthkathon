import { NextRequest, NextResponse } from "next/server";
import { InteractionService } from "@/lib/services/interaction.service";
import { getErrorMessage } from '@/lib/utils';

// POST /api/interactions/check - Check drug interactions
export async function POST(request: NextRequest) {
  try {
    const { drugName, userId } = await request.json();

    if (!drugName) {
      return NextResponse.json(
        { error: "Drug name is required" },
        { status: 400 }
      );
    }

    const result = await InteractionService.checkInteractions(drugName, userId);

    return NextResponse.json({ data: result, error: null });
  } catch (error) {
    console.error("Interaction check error:", error);
    return NextResponse.json(
      { data: null, error: getErrorMessage(error) || "Failed to check interactions" },
      { status: 500 }
    );
  }
}

// GET /api/interactions/check?drug1=aspirin&drug2=ibuprofen
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const drug1 = searchParams.get("drug1");
    const drug2 = searchParams.get("drug2");

    if (!drug1 || !drug2) {
      return NextResponse.json(
        { error: "Both drug1 and drug2 parameters are required" },
        { status: 400 }
      );
    }

    const interactions = await InteractionService.checkDrugPair(drug1, drug2);

    return NextResponse.json({ data: interactions, error: null });
  } catch (error) {
    console.error("Drug pair check error:", error);
    return NextResponse.json(
      { data: null, error: getErrorMessage(error) || "Failed to check drug pair" },
      { status: 500 }
    );
  }
}
