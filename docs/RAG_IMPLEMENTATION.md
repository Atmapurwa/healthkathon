# RAG (Retrieval-Augmented Generation) Implementation

This implementation adapts the Vercel AI SDK RAG Cookbook for use with **Supabase** and **Vercel AI SDK** instead of Drizzle ORM and Neon.

## Features

- ✅ Vector embeddings using OpenAI's `text-embedding-ada-002`
- ✅ Supabase with pgvector for vector similarity search
- ✅ Multi-step tool calling with Vercel AI SDK
- ✅ Automatic chunking and embedding of content
- ✅ Semantic search with cosine similarity

## Setup Instructions

### 1. Database Migration

Run the migration to set up the required tables and pgvector extension in your Supabase database.

You can apply the migration using:

- Supabase CLI: `supabase db push`
- Supabase Dashboard: Copy the SQL from `supabase/migrations/20241121000000_create_embeddings_tables.sql` and run it in the SQL Editor

The migration creates:

- `resources` table: stores original content
- `embeddings` table: stores chunked content with vector embeddings
- `match_embeddings` function: performs vector similarity search
- Vector index using HNSW for fast similarity search

### 2. Environment Variables

Add your OpenAI API key to `.env.local`:

```env
OPENAI_API_KEY=sk-...
```

Make sure you also have your Supabase credentials:

```env
NEXT_PUBLIC_SUPABASE_URL=your-project-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

### 3. Install Dependencies

Ensure you have the required packages:

```bash
npm install @ai-sdk/openai ai zod nanoid
```

## How It Works

### Adding Knowledge to the Knowledge Base

The assistant can automatically add information to its knowledge base when you provide facts:

**User:** "My favorite food is pizza"
**Assistant:** _calls `addResource` tool and stores the information_

### Querying the Knowledge Base

The assistant will automatically search its knowledge base when you ask questions:

**User:** "What's my favorite food?"
**Assistant:** _calls `getInformation` tool, finds relevant content, and responds with "Your favorite food is pizza"_

## Architecture

### 1. Embedding Generation (`src/lib/ai/embedding.ts`)

- **`generateChunks`**: Splits content by sentences (periods)
- **`generateEmbeddings`**: Creates embeddings for multiple chunks
- **`generateEmbedding`**: Creates a single embedding for queries
- **`findRelevantContent`**: Performs vector similarity search

### 2. Resource Management (`src/lib/actions/resources.ts`)

- **`createResource`**: Server action that:
  1. Stores content in `resources` table
  2. Generates embeddings for chunks
  3. Stores embeddings in `embeddings` table

### 3. Chat API (`src/app/api/chat/route.ts`)

Implements two tools:

- **`addResource`**: Adds content to knowledge base
- **`getInformation`**: Retrieves relevant content via vector search

Uses `stopWhen: stepCountIs(5)` to allow multi-step tool calling, enabling the assistant to:

1. Call a tool
2. Receive results
3. Formulate a natural language response

## Database Schema

### Resources Table

```sql
resources (
  id TEXT PRIMARY KEY,
  content TEXT NOT NULL,
  created_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ
)
```

### Embeddings Table

```sql
embeddings (
  id TEXT PRIMARY KEY,
  resource_id TEXT REFERENCES resources(id),
  content TEXT NOT NULL,
  embedding VECTOR(1536) NOT NULL
)
```

### Vector Search Function

```sql
match_embeddings(
  query_embedding VECTOR(1536),
  match_threshold FLOAT DEFAULT 0.5,
  match_count INT DEFAULT 4
)
```

## Customization

### Chunking Strategy

The default strategy splits by periods. You can customize in `src/lib/ai/embedding.ts`:

```typescript
const generateChunks = (input: string): string[] => {
  // Custom chunking logic here
  // Examples:
  // - Split by paragraphs: input.split('\n\n')
  // - Split by character count: (use a chunking library)
  // - Split by sentences: (use NLP library)
  return input
    .trim()
    .split(".")
    .filter((i) => i !== "");
};
```

### Similarity Threshold

Adjust the similarity threshold in the RPC call (default: 0.5):

```typescript
match_threshold: 0.5,  // Lower = more results, Higher = more strict
match_count: 4,        // Number of results to return
```

### Embedding Model

Change the embedding model in `src/lib/ai/embedding.ts`:

```typescript
const embeddingModel = openai.embedding("text-embedding-3-small"); // or other models
```

Note: If you change the model, update the vector dimensions in the database schema accordingly.

## Testing

### Using the Chat Interface

1. **Add knowledge:**

   - "Remember that my birthday is January 15th"
   - "I work at Acme Corp as a software engineer"
   - "My favorite color is blue"

2. **Query knowledge:**
   - "When is my birthday?"
   - "Where do I work?"
   - "What's my favorite color?"

### Verify in Supabase

Check your data in the Supabase Dashboard:

1. Go to Table Editor
2. View `resources` table for stored content
3. View `embeddings` table for vector embeddings

## Key Differences from Original Cookbook

| Original (Drizzle + Neon) | This Implementation (Supabase)          |
| ------------------------- | --------------------------------------- |
| Drizzle ORM queries       | Supabase client + RPC functions         |
| Drizzle migrations        | Supabase SQL migrations                 |
| Direct SQL with pgvector  | Supabase RPC for vector search          |
| `cosineDistance` helper   | Custom RPC function with `<=>` operator |

## Troubleshooting

### pgvector Extension Error

If you get an error about pgvector not being available:

1. Go to Supabase Dashboard > Database > Extensions
2. Enable the `vector` extension
3. Re-run the migration

### OpenAI API Errors

- Ensure `OPENAI_API_KEY` is set correctly
- Check you have credits in your OpenAI account
- Verify the embedding model name is correct

### Empty Search Results

- Lower the `match_threshold` value
- Ensure embeddings were created (check `embeddings` table)
- Verify the vector index was created

## Resources

- [Vercel AI SDK Docs](https://ai-sdk.dev/)
- [Original RAG Cookbook](https://ai-sdk.dev/cookbook/guides/rag-chatbot)
- [Supabase Vector Documentation](https://supabase.com/docs/guides/ai/vector-columns)
- [pgvector GitHub](https://github.com/pgvector/pgvector)
