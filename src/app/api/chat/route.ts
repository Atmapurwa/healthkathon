import { createOpenAICompatible } from "@ai-sdk/openai-compatible";
import {
  streamText,
  generateText,
  stepCountIs,
  UIMessage,
  convertToModelMessages,
  tool,
} from "ai";
import { z } from "zod";
import { createResource } from "@/lib/actions/resources";
import { findRelevantContent } from "@/lib/ai/embedding";
import { MedicationService, ScheduleService } from "@/lib/services";
import { getErrorMessage } from "@/lib/utils";
import type {
  CreateMedicationInput,
  CreateScheduleInput,
} from "@/lib/types/database.types";

const tokenHarbor = createOpenAICompatible({
  name: "tokenharbor",
  baseURL: "https://tokenharbor.ai/v1",
  apiKey: process.env.OPENAI_API_KEY,
});

const chatModel = tokenHarbor("deepseek-v4.1-flash:free");

type ChatMessage = UIMessage & { content?: string };

interface ChatIntent {
  isMedicationReminder: boolean;
  needsMoreInfo?: boolean;
  isMedicationDataQuery?: boolean;
  medicationName?: string | null;
  dosage?: string | null;
  frequencyType?: string | null;
  times?: string[];
  stockQuantity?: number | null;
}

export async function POST(req: Request) {
  const { messages }: { messages: ChatMessage[] } = await req.json();

  const lastMessage = messages[messages.length - 1];
  const userMessage =
    typeof lastMessage.content === "string"
      ? lastMessage.content
      : lastMessage.parts
          ?.map((part) =>
            "text" in part && typeof part.text === "string" ? part.text : ""
          )
          .join(" ") || JSON.stringify(lastMessage);

  // Step 1: Analyze user intent
  const { text: intentText } = await generateText({
    model: chatModel,
    prompt: `Analyze if this is a medication reminder request: "${userMessage}"
    
    Return ONLY a JSON object with this exact structure (no markdown, no explanation):
    {
      "isMedicationReminder": boolean,
      "medicationName": string or null,
      "dosage": string or null,
      "frequencyType": "daily" or "weekly" or "interval" or "as_needed" or null,
      "times": array of time strings in 24hr format like ["08:00"] or null,
      "stockQuantity": number or null,
      "needsMoreInfo": boolean,
      "isMedicationDataQuery": boolean
    }
    
    Set isMedicationDataQuery to true when the user asks about medication records already saved to their account, including their medication list, dosages, schedules, or stock. Set it to false for general medication questions or requests to create a reminder.

    Example: {"isMedicationReminder":true,"medicationName":"Paracetamol","dosage":"500mg","frequencyType":"daily","times":["08:00","14:00","20:00"],"stockQuantity":30,"needsMoreInfo":false,"isMedicationDataQuery":false}`,
  });

  // Parse the JSON response
  let intent: ChatIntent;
  try {
    intent = JSON.parse(intentText);
  } catch {
    // If parsing fails, treat as not a medication reminder
    intent = {
      isMedicationReminder: false,
      needsMoreInfo: true,
      isMedicationDataQuery: false,
    };
  }

  // Step 2: If it's a medication reminder request with complete info, execute workflow
  if (
    intent.isMedicationReminder &&
    !intent.needsMoreInfo &&
    intent.medicationName
  ) {
    try {
      // Sequential Step 1: Create medication
      const medication = await MedicationService.createMedication({
        name: intent.medicationName,
        dosage: intent.dosage,
        dosage_unit: "tablet",
        stock_quantity: intent.stockQuantity || 0,
      } as CreateMedicationInput);

      // Sequential Step 2: Create schedule with medication_id
      await ScheduleService.createSchedule({
        medication_id: medication.id,
        frequency_type: intent.frequencyType || "daily",
        specific_times: intent.times,
        times_per_day: intent.times?.length,
        start_date: new Date().toISOString().split("T")[0],
      } as CreateScheduleInput);

      // Step 3: Return streaming response with confirmation
      const confirmationPrompt = `Generate a friendly confirmation message that:
- Medication "${medication.name}" (${
        intent.dosage || "no dosage specified"
      }) has been successfully added
- Stock quantity: ${intent.stockQuantity || "not specified"}
- Reminders are set for ${intent.frequencyType} at ${intent.times?.join(", ")}
- Everything is ready to go

Keep it conversational and reassuring. Be specific about what was set up.`;

      const result = streamText({
        model: chatModel,
        system: `You are Medibot, a medical assistant confirming a successful medication setup.`,
        messages: [
          ...convertToModelMessages(messages),
          {
            role: "user",
            content: confirmationPrompt,
          },
        ],
      });

      return result.toUIMessageStreamResponse();
    } catch (error) {
      // Return error as streaming response for UI compatibility
      const result = streamText({
        model: chatModel,
        system: `You are Medibot, a medical assistant reporting an error.`,
        messages: [
          ...convertToModelMessages(messages),
          {
            role: "user",
            content: `There was an error setting up the medication: ${getErrorMessage(error)}. Please apologize and ask the user to try again.`,
          },
        ],
      });
      return result.toUIMessageStreamResponse();
    }
  }

  const [relevantContent, medications] = await Promise.all([
    findRelevantContent(userMessage),
    intent.isMedicationDataQuery
      ? MedicationService.getMedicationsWithSchedules()
      : Promise.resolve(null),
  ]);
  const databaseContext = relevantContent.length
    ? relevantContent
        .map(({ content }, index) => `[${index + 1}] ${content}`)
        .join("\n\n")
    : "No relevant reference information was found for this message.";
  const medicationContext =
    medications === null
      ? ""
      : medications.length
        ? JSON.stringify(medications, null, 2)
        : "No medications are saved to this account.";

  // Step 3: Otherwise, use regular streaming with database context and tools
  const result = streamText({
    model: chatModel,
    system: `You are Medibot, a medical assistant. Help users with medication reminders and health questions.

Database grounding:
- Use the reference database context below when answering health questions. Do not claim that a fact came from the database unless it appears there.
- For questions about the user's saved medications, dosages, schedules, or stock, use the getMedications tool if the account data below is absent or insufficient.
- Never guess what medications the user takes or what schedules they have. If the account contains no matching record, say so plainly.
- Clearly distinguish general health information from information found in the database. Do not present general information as a user's medical record.
- For medication reminder requests, gather the medication name, dosage, frequency, and times before setting up anything.

Reference database context:
${databaseContext}

${medicationContext ? `Saved medication records for this account:\n${medicationContext}` : ""}`,
    messages: convertToModelMessages(messages),
    stopWhen: stepCountIs(5),
    tools: {
      addResource: tool({
        description:
          "Add non-personal reference information to the shared knowledge base. Never use this to store a user's personal health information.",
        inputSchema: z.object({ content: z.string() }),
        execute: async ({ content }) => createResource({ content }),
      }),
      getInformation: tool({
        description:
          "Search the reference knowledge base for health information relevant to the user's question.",
        inputSchema: z.object({ question: z.string() }),
        execute: async ({ question }) => findRelevantContent(question),
      }),
      getMedications: tool({
        description:
          "Retrieve the authenticated user's saved medications, dosages, stock, and schedules. Use this whenever they ask what they are taking or ask about their saved medication details.",
        inputSchema: z.object({}),
        execute: async () => MedicationService.getMedicationsWithSchedules(),
      }),
    },
  });

  return result.toUIMessageStreamResponse();
}
