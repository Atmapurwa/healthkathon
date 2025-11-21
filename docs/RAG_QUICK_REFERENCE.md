# RAG Quick Reference

## 🚀 Quick Start (3 Steps)

1. **Run Migration** → Supabase Dashboard → SQL Editor → Paste & Run
2. **Add API Key** → `.env.local` → `OPENAI_API_KEY=sk-...`
3. **Test** → `npm run dev` → Chat: "My name is Alice" → "What's my name?"

---

## 📁 File Structure

```
src/
├── lib/
│   ├── ai/
│   │   └── embedding.ts          # Core RAG logic
│   ├── actions/
│   │   └── resources.ts          # Database operations
│   ├── types/
│   │   └── rag.ts               # TypeScript types
│   └── utils/
│       └── rag-helpers.ts       # Testing utilities
└── app/
    └── api/
        └── chat/
            └── route.ts         # Updated with RAG tools

supabase/
└── migrations/
    └── 20241121000000_create_embeddings_tables.sql

docs/
├── RAG_IMPLEMENTATION.md        # Full guide
├── RAG_SETUP.md                 # Setup instructions
├── RAG_SUMMARY.md               # Overview
└── RAG_CHECKLIST.md            # Verification checklist
```

---

## 🔑 Key Functions

### `generateEmbeddings(text: string)`

Splits text and creates embeddings for each chunk.

### `findRelevantContent(query: string)`

Searches knowledge base using vector similarity.

### `createResource(content: string)`

Stores content and generates embeddings.

---

## 🛠️ Tools Available in Chat

### `addResource`

- **Description**: Adds information to knowledge base
- **When**: User provides facts/information
- **Example**: "Remember that I'm allergic to peanuts"

### `getInformation`

- **Description**: Queries knowledge base
- **When**: User asks questions
- **Example**: "What am I allergic to?"

---

## 📊 Database Schema

```sql
resources (
  id: text,
  content: text,
  created_at: timestamp,
  updated_at: timestamp
)

embeddings (
  id: text,
  resource_id: text,
  content: text,
  embedding: vector(1536)
)
```

---

## ⚙️ Configuration

### Similarity Threshold

```typescript
// In embedding.ts findRelevantContent()
match_threshold: 0.5; // 0.3 = lenient, 0.7 = strict
```

### Number of Results

```typescript
match_count: 4; // How many results to return
```

### Chunking Strategy

```typescript
// In embedding.ts generateChunks()
return input
  .trim()
  .split(".")
  .filter((i) => i !== "");
```

### Embedding Model

```typescript
// In embedding.ts
const embeddingModel = openai.embedding("text-embedding-ada-002");
```

---

## 🧪 Testing Examples

```typescript
// Add knowledge
"I graduated from MIT in 2020"
"My favorite color is blue"
"I have two cats named Luna and Max"

// Query knowledge
"Where did I graduate from?"
"What's my favorite color?"
"What are my cats' names?"

// Should say "I don't know"
"What's my phone number?" (if not added)
```

---

## 🐛 Common Errors & Fixes

| Error                                 | Fix                           |
| ------------------------------------- | ----------------------------- |
| `relation 'resources' does not exist` | Run migration                 |
| `extension 'vector' does not exist`   | Enable in Supabase Extensions |
| `OPENAI_API_KEY not found`            | Add to `.env.local`           |
| No search results                     | Lower threshold to 0.3        |
| Tools not being called                | Check system prompt           |

---

## 📈 Performance Tips

1. **Use proper indexing**: HNSW index is already created
2. **Limit results**: Adjust `match_count` based on needs
3. **Tune threshold**: Higher = faster but less recall
4. **Chunk appropriately**: Smaller chunks = more precise, larger = more context

---

## 🔍 Debug Helpers

```typescript
// Get all resources
import { getAllResources } from "@/lib/utils/rag-helpers";
const resources = await getAllResources();

// Get stats
import { getKnowledgeBaseStats } from "@/lib/utils/rag-helpers";
const stats = await getKnowledgeBaseStats();

// Clear everything (careful!)
import { clearKnowledgeBase } from "@/lib/utils/rag-helpers";
await clearKnowledgeBase();
```

---

## 📚 Key Differences from Original

| Original           | This Implementation |
| ------------------ | ------------------- |
| Drizzle ORM        | Supabase Client     |
| Neon DB            | Supabase            |
| SQL queries        | RPC functions       |
| `cosineDistance()` | `<=>` operator      |

---

## 🎯 System Prompt

```typescript
`You are a helpful assistant with a knowledge base. 
Check your knowledge base before answering any questions.
Only respond to questions using information from tool calls.
If no relevant information is found in the tool calls, 
respond, "Sorry, I don't know."`;
```

---

## 🔗 Useful Links

- [Vercel AI SDK Docs](https://ai-sdk.dev/)
- [Original Cookbook](https://ai-sdk.dev/cookbook/guides/rag-chatbot)
- [Supabase Vector Docs](https://supabase.com/docs/guides/ai)
- [pgvector GitHub](https://github.com/pgvector/pgvector)

---

## 💡 Pro Tips

1. **Multi-step calls**: `stopWhen: stepCountIs(5)` allows model to call tool + respond
2. **Chunking matters**: Experiment with different strategies
3. **Monitor costs**: Each embedding call costs tokens
4. **User isolation**: Add `user_id` column for multi-user apps
5. **Semantic vs keyword**: Vector search is semantic, not keyword-based

---

**Need more details?** Check `docs/RAG_IMPLEMENTATION.md`
