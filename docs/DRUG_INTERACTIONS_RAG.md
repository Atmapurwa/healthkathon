# 💊 Drug Interaction System with RAG

## Overview

This advanced drug interaction checking system combines **local rule-based checking** with **RAG (Retrieval-Augmented Generation)** using Supabase vector embeddings to provide comprehensive, grounded medication safety information.

## 🎯 Why RAG for Drug Interactions?

### Advantages of RAG-based Approach:

1. **✅ Grounded in Facts**: RAG ensures all responses are based on actual medical data stored in the vector database, preventing AI hallucinations which is critical for medical safety.

2. **📚 Comprehensive Coverage**: Can store vast amounts of drug interaction data including:
   - Mechanism of action
   - Clinical significance
   - Patient management strategies
   - Monitoring parameters
   - Evidence levels and references

3. **🔄 Easy Updates**: New drug interactions can be added to the knowledge base without code changes.

4. **🎯 Semantic Search**: Finds relevant interactions even when drug names are spelled differently or when using brand vs. generic names.

5. **⚡ Real-time**: Checks against user's actual medications stored in Supabase.

6. **📊 Audit Trail**: Every interaction check is grounded in retrievable source data.

## 🏗️ Architecture

### Hybrid Approach: Local DB + RAG

```
User Query (Drug Name)
        ↓
    ┌───────────────────────────────┐
    │  Interaction Service          │
    │                               │
    │  1. Fetch User's Medications  │ ← Supabase (medications table)
    │  2. Quick Check (Local DB)    │ ← interactions-db.ts (hardcoded rules)
    │  3. Enhanced Check (RAG)      │ ← Supabase (embeddings table)
    │  4. Merge & Deduplicate       │
    │  5. Assess Safety & Generate  │
    │     Recommendations            │
    └───────────────────────────────┘
        ↓
    Interaction Result
    - List of interactions
    - Severity statistics
    - Safety assessment
    - Warnings & recommendations
```

### Components

1. **Local Database** (`src/lib/interactions-db.ts`)
   - Fast, rule-based checking
   - Critical interactions hardcoded
   - No API calls required
   - Instant response

2. **RAG System** (`src/lib/ai/embedding.ts`)
   - Vector similarity search
   - Comprehensive medical knowledge
   - Semantic understanding
   - Handles drug name variations

3. **Interaction Service** (`src/lib/services/interaction.service.ts`)
   - Orchestrates checking
   - Merges results from both sources
   - Generates safety assessments
   - Provides clinical recommendations

4. **API Endpoint** (`src/app/api/interactions/check/route.ts`)
   - RESTful interface
   - Accepts drug name
   - Returns comprehensive results

5. **UI Component** (`src/app/(core)/interactions/page.tsx`)
   - User-friendly interface
   - Real-time checking
   - Visual severity indicators
   - Medication management

## 📊 Database Schema

### Medications Table
Stores user's current medications:
```sql
medications (
  id uuid PRIMARY KEY,
  user_id uuid REFERENCES auth.users(id),
  name text NOT NULL,
  dosage text,
  dosage_unit text,
  instructions text,
  ...
)
```

### Resources Table
Stores drug interaction knowledge:
```sql
resources (
  id text PRIMARY KEY,
  content text NOT NULL,
  metadata jsonb DEFAULT '{}'
)
```

### Embeddings Table
Stores vector embeddings for semantic search:
```sql
embeddings (
  id text PRIMARY KEY,
  resource_id text REFERENCES resources(id),
  content text NOT NULL,
  embedding vector(1536) NOT NULL  -- OpenAI embeddings
)
```

## 🚀 Usage

### For Users

1. **Add Medications**:
   - Navigate to Interactions page
   - Click "Add Medicine"
   - Enter medication details
   - System automatically checks for interactions

2. **Check New Medication**:
   - Go to "Check Interactions" tab
   - Enter medication name
   - Click "Check"
   - Review results and recommendations

3. **Review Results**:
   - **Critical** (Red): Dangerous - consult doctor immediately
   - **Moderate** (Yellow): Caution advised - review with doctor
   - **Mild** (Blue): Monitor for side effects

### For Developers

#### Check Interactions Programmatically

```typescript
import { InteractionService } from '@/lib/services/interaction.service';

// Check a specific drug against user's medications
const result = await InteractionService.checkInteractions(
  'Ibuprofen',
  userId // optional, uses auth.user if not provided
);

console.log(result.safeToUse);
console.log(result.stats); // { total, critical, moderate, mild }
console.log(result.interactions); // Array of DrugInteraction
console.log(result.warnings);
console.log(result.recommendations);
```

#### Check Drug Pair

```typescript
// Check interaction between two specific drugs
const interactions = await InteractionService.checkDrugPair(
  'Aspirin',
  'Warfarin'
);
```

#### API Usage

```bash
# Check interactions
curl -X POST http://localhost:3000/api/interactions/check \
  -H "Content-Type: application/json" \
  -d '{"drugName": "Ibuprofen", "userId": "user-id"}'

# Check specific drug pair
curl "http://localhost:3000/api/interactions/check?drug1=Aspirin&drug2=Warfarin"
```

## 🌱 Seeding Drug Interaction Data

### Step 1: Set Environment Variables

Add to `.env.local`:
```env
NEXT_PUBLIC_SUPABASE_URL=your-project-url
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key  # For seeding
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key      # Fallback
OPENAI_API_KEY=sk-...
```

### Step 2: Run Seed Script

```bash
npm run seed:interactions
```

This will:
- Read drug interaction data from the seed file
- Generate embeddings using OpenAI
- Store in Supabase `resources` and `embeddings` tables
- Show progress and summary

### Step 3: Verify

Check in Supabase Dashboard:
- `resources` table should have ~20 drug interaction entries
- `embeddings` table should have corresponding embeddings
- Each embedding is a 1536-dimensional vector

## 📝 Adding New Interactions

### Method 1: Update Seed Script

Add to `scripts/seed-drug-interactions.ts`:

```typescript
{
  title: 'Drug A and Drug B Interaction',
  content: `Detailed description including:
    - Mechanism of interaction
    - Clinical significance
    - Symptoms to watch for
    - Management recommendations
    - Monitoring parameters
    - Evidence level`,
  category: 'Category Name',
  severity: 'critical' | 'moderate' | 'mild',
}
```

Then re-run: `npm run seed:interactions`

### Method 2: Direct Database Insert

```typescript
import { createResource } from '@/lib/actions/resources';

await createResource({
  content: "Drug interaction information...",
  metadata: {
    type: 'drug_interaction',
    severity: 'moderate',
    drugs: ['DrugA', 'DrugB']
  }
});
```

## 🔍 How RAG Search Works

1. **User Query**: "Check Ibuprofen"

2. **Embedding Generation**: 
   - Query: "drug interaction between Ibuprofen and Aspirin"
   - OpenAI generates 1536-dim vector

3. **Vector Similarity Search**:
   ```sql
   SELECT * FROM match_embeddings(
     query_embedding := [0.1, 0.2, ...],
     match_threshold := 0.5,
     match_count := 4
   );
   ```

4. **Content Parsing**:
   - Extract severity, category, description
   - Parse recommendations
   - Calculate confidence score

5. **Merge with Local DB**:
   - Combine RAG results with hardcoded rules
   - Deduplicate
   - Prioritize higher-confidence results

6. **Generate Assessment**:
   - Calculate statistics
   - Assess safety
   - Generate warnings and recommendations

## 🎨 UI Features

### Current Medications Tab
- ✅ List all user's medications
- ✅ Add new medications with interaction check
- ✅ Remove medications
- ✅ Search/filter medications
- ✅ Display dosage and instructions

### Check Interactions Tab
- ✅ Enter drug name to check
- ✅ Real-time interaction checking
- ✅ Severity-coded results
- ✅ Detailed interaction information
- ✅ Clinical recommendations

### Visual Indicators
- 🔴 **Critical**: Red background, X icon
- 🟡 **Moderate**: Yellow background, Warning icon
- 🔵 **Mild**: Blue background, Info icon
- 🟢 **Safe**: Green background, Check icon

## 🛡️ Safety Features

1. **Critical Interaction Blocking**: Prevents adding medications with critical interactions

2. **Multiple Warning Levels**: Clear severity categorization

3. **Clinical Recommendations**: Actionable advice for each interaction

4. **Grounded Information**: All responses based on stored medical data

5. **Confidence Scoring**: RAG results include similarity scores

6. **Audit Trail**: All checks are logged (can be extended)

## 📈 Future Enhancements

### Planned Features

1. **Drug Name Normalization**:
   - Handle brand/generic names
   - Fuzzy matching
   - International drug names

2. **Interaction History**:
   - Track all interaction checks
   - Analytics dashboard
   - Adherence monitoring

3. **Healthcare Provider Integration**:
   - Share interaction reports
   - Export to PDF
   - Integration with EHR systems

4. **Enhanced RAG**:
   - Multiple embedding models
   - Re-ranking for better accuracy
   - Citation tracking

5. **Personalization**:
   - Patient-specific risk factors
   - Allergy checking
   - Contraindications

6. **Real-time Updates**:
   - Subscribe to drug safety alerts
   - FDA warnings integration
   - Automatic knowledge base updates

## 🔧 Configuration

### Similarity Threshold

Adjust in `src/lib/ai/embedding.ts`:

```typescript
const { data } = await supabase.rpc('match_embeddings', {
  query_embedding: userQueryEmbedded,
  match_threshold: 0.5,  // Lower = more results, Higher = stricter
  match_count: 4,        // Number of results
});
```

### Chunking Strategy

Currently splits by sentences (periods). Customize in `generateChunks()`:

```typescript
const generateChunks = (input: string): string[] => {
  // Custom logic here
  return input.split('.').filter(i => i !== '');
};
```

### Embedding Model

Change in `src/lib/ai/embedding.ts`:

```typescript
const embeddingModel = openai.embedding('text-embedding-ada-002');
// or: 'text-embedding-3-small', 'text-embedding-3-large'
```

## 🧪 Testing

### Manual Testing Checklist

- [ ] Add medication without interactions → Success
- [ ] Add medication with mild interaction → Warning shown
- [ ] Add medication with critical interaction → Blocked
- [ ] Check new medication against existing → Results shown
- [ ] Remove medication → Removed from list
- [ ] Search medications → Filtered correctly
- [ ] Empty state → Shows helpful message
- [ ] Loading states → Shown during API calls

### API Testing

```bash
# Test with curl
curl -X POST http://localhost:3000/api/interactions/check \
  -H "Content-Type: application/json" \
  -d '{"drugName": "Ibuprofen"}'
```

## 📚 References

- [Vercel AI SDK](https://ai-sdk.dev/)
- [Supabase Vector](https://supabase.com/docs/guides/ai/vector-columns)
- [OpenAI Embeddings](https://platform.openai.com/docs/guides/embeddings)
- [Drug Interaction Database Standards](https://www.fda.gov/drugs/drug-interactions-labeling)

## 🤝 Contributing

When adding drug interactions:

1. **Verify Medical Accuracy**: Use reliable sources (FDA, medical journals)
2. **Include Evidence Level**: Strong/Moderate/Weak
3. **Cite Sources**: Add references to medical literature
4. **Clear Recommendations**: Provide actionable clinical advice
5. **Update Tests**: Add test cases for new interactions

## ⚠️ Medical Disclaimer

This system provides drug interaction information for educational purposes. It should NOT replace professional medical advice, diagnosis, or treatment. Always consult qualified healthcare providers for medical decisions.

---

**Created for**: Health Management System  
**Version**: 1.0.0  
**Last Updated**: November 22, 2025
