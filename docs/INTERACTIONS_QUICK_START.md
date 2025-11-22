# 🚀 Quick Start: Drug Interaction System

## Setup (One-time)

### 1. Ensure Environment Variables

`.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=your-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-key
OPENAI_API_KEY=sk-...
```

### 2. Seed Drug Interaction Data

```bash
npm run seed:interactions
```

**Expected Output:**

```
✅ Seeded: Aspirin and Ibuprofen Interaction
✅ Seeded: Warfarin and Aspirin Interaction
...
🎉 All drug interactions seeded successfully!
```

## Usage

### User Flow

1. **Navigate to Interactions Page**

   - Click "Interactions" in sidebar
   - Or go to `/interactions`

2. **Add Your Medications**

   - Click "Add Medicine" button
   - Fill in:
     - Medicine Name (required)
     - Dosage (required)
     - Unit (e.g., mg, ml)
     - Instructions (optional)
   - Click "Add Medicine"
   - System automatically checks for interactions

3. **Check New Medication**
   - Go to "Check Interactions" tab
   - Enter medication name
   - Click "Check"
   - Review results:
     - ✅ Green = Safe
     - 🟡 Yellow = Moderate caution
     - 🔴 Red = Critical warning

### Developer Flow

#### Check Interactions in Code

```typescript
import { InteractionService } from "@/lib/services";

// For logged-in user
const result = await InteractionService.checkInteractions("Ibuprofen");

// For specific user
const result = await InteractionService.checkInteractions("Ibuprofen", userId);

// Check specific drug pair
const interactions = await InteractionService.checkDrugPair(
  "Aspirin",
  "Warfarin"
);
```

#### API Endpoints

```typescript
// POST /api/interactions/check
fetch("/api/interactions/check", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ drugName: "Ibuprofen" }),
});

// GET /api/interactions/check?drug1=X&drug2=Y
fetch("/api/interactions/check?drug1=Aspirin&drug2=Warfarin");
```

## Response Structure

```typescript
{
  drugName: "Ibuprofen",
  userMedications: [
    { id: "...", name: "Aspirin", dosage: "100 mg" }
  ],
  interactions: [
    {
      id: "...",
      drug1: "Aspirin",
      drug2: "Ibuprofen",
      severity: "critical",
      category: "NSAIDs",
      description: "Concurrent use increases bleeding risk...",
      recommendation: "Avoid combination. Use only one NSAID...",
      confidence: 0.95,
      source: "RAG Knowledge Base"
    }
  ],
  stats: {
    total: 1,
    critical: 1,
    moderate: 0,
    mild: 0
  },
  safeToUse: false,
  warnings: [
    "⚠️ CRITICAL: 1 critical interaction(s) detected...",
    "DO NOT take this medication without consulting your doctor..."
  ],
  recommendations: [
    "Consult your doctor or pharmacist BEFORE taking...",
    "Discuss alternative medications..."
  ]
}
```

## Common Scenarios

### Scenario 1: Safe Medication

```typescript
// User has: Metformin
// Checking: Acetaminophen
// Result: ✅ No interactions, safe to use
```

### Scenario 2: Mild Interaction

```typescript
// User has: Lisinopril
// Checking: Ibuprofen
// Result: 🟡 Moderate - may reduce blood pressure control
```

### Scenario 3: Critical Interaction

```typescript
// User has: Warfarin
// Checking: Aspirin
// Result: 🔴 CRITICAL - severe bleeding risk, blocked from adding
```

## Testing

### Test Data

The system includes 20+ pre-seeded interactions covering:

- NSAIDs (Aspirin, Ibuprofen, Naproxen)
- Blood pressure meds (Lisinopril, Amlodipine)
- Anticoagulants (Warfarin)
- Statins (Atorvastatin, Simvastatin)
- SSRIs (Fluoxetine, Sertraline)
- And more...

### Quick Tests

```bash
# 1. Add Aspirin (should work)
# 2. Try to add Ibuprofen → Should warn about NSAIDs interaction
# 3. Check "Warfarin" → Should show critical interaction with Aspirin
```

## Troubleshooting

### "No interactions found" but should have

**Causes:**

1. RAG not seeded → Run `npm run seed:interactions`
2. Drug name mismatch → Try generic name (e.g., "Acetaminophen" not "Tylenol")
3. Threshold too high → Lower `match_threshold` in `embedding.ts`

### OpenAI API Errors

**Solutions:**

1. Check `OPENAI_API_KEY` is set
2. Verify API key has credits
3. Check rate limits

### Supabase Errors

**Solutions:**

1. Verify `pgvector` extension is enabled
2. Check RLS policies allow access
3. Ensure tables exist (run migrations)

## Tips

1. **Use generic names**: "Ibuprofen" not "Advil"
2. **Case insensitive**: "aspirin" = "Aspirin" = "ASPIRIN"
3. **Real-time checking**: Interactions checked when adding medications
4. **Multiple sources**: System combines local DB + RAG for comprehensive coverage

## Need Help?

- 📖 Full documentation: `docs/DRUG_INTERACTIONS_RAG.md`
- 🗂️ Database schema: `DATABASE_SCHEMA.md`
- 🧪 RAG implementation: `docs/RAG_IMPLEMENTATION.md`

---

**Next Steps:**

1. Seed the interactions: `npm run seed:interactions`
2. Open interactions page: `http://localhost:3000/interactions`
3. Add your medications and test!
