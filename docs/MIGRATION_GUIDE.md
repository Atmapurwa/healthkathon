# How to Apply the RAG Migration to Supabase

## Method 1: Supabase Dashboard (Easiest) ✅

### Step-by-Step Instructions:

1. **Open Supabase Dashboard**

   - Go to [https://app.supabase.com](https://app.supabase.com)
   - Select your project

2. **Navigate to SQL Editor**

   - Click on "SQL Editor" in the left sidebar
   - Click "New Query" button (top right)

3. **Copy Migration SQL**

   - Open the file: `supabase/migrations/20241121000000_create_embeddings_tables.sql`
   - Select all content (Ctrl+A / Cmd+A)
   - Copy it (Ctrl+C / Cmd+C)

4. **Paste and Run**

   - Paste into the SQL Editor (Ctrl+V / Cmd+V)
   - Click "Run" button (or press Ctrl+Enter / Cmd+Enter)
   - Wait for "Success" message

5. **Verify Tables Created**

   - Go to "Table Editor" in left sidebar
   - You should see:
     - ✅ `resources` table
     - ✅ `embeddings` table

6. **Verify Function Created**
   - Go to "Database" → "Functions" in left sidebar
   - You should see:
     - ✅ `match_embeddings` function

---

## Method 2: Supabase CLI (Advanced)

### Prerequisites:

```bash
# Install Supabase CLI if you haven't
npm install -g supabase
```

### Steps:

1. **Link Your Project**

   ```bash
   # Get your project ref from Supabase Dashboard → Settings → General
   npx supabase link --project-ref your-project-ref
   ```

2. **Push Migration**

   ```bash
   npx supabase db push
   ```

3. **Verify**
   ```bash
   npx supabase db list
   ```

---

## Method 3: Direct SQL (Alternative)

If you prefer psql or another SQL client:

1. **Get Connection String**

   - Go to Supabase Dashboard
   - Settings → Database
   - Copy "Connection string" (select "URI" format)

2. **Connect**

   ```bash
   psql "your-connection-string-here"
   ```

3. **Run Migration**
   ```sql
   \i supabase/migrations/20241121000000_create_embeddings_tables.sql
   ```

---

## What the Migration Does

### 1. Enables pgvector Extension

```sql
create extension if not exists vector;
```

This adds vector data type support for embeddings.

### 2. Creates Resources Table

```sql
create table resources (
  id text primary key,
  content text not null,
  created_at timestamp,
  updated_at timestamp
)
```

Stores the original content/documents.

### 3. Creates Embeddings Table

```sql
create table embeddings (
  id text primary key,
  resource_id text references resources(id),
  content text not null,
  embedding vector(1536) not null
)
```

Stores chunked content with vector embeddings.

### 4. Creates Vector Index

```sql
create index embeddings_embedding_idx
  on embeddings
  using hnsw (embedding vector_cosine_ops);
```

HNSW index for fast similarity search.

### 5. Creates Search Function

```sql
create function match_embeddings(...)
```

RPC function for semantic similarity search.

---

## Verification Checklist

After running the migration, verify:

### ✅ Tables Exist

In Supabase Dashboard → Table Editor:

- [ ] `resources` table is visible
- [ ] `embeddings` table is visible

### ✅ pgvector Extension Enabled

In Supabase Dashboard → Database → Extensions:

- [ ] `vector` extension shows as "Enabled"

### ✅ Function Exists

In Supabase Dashboard → Database → Functions:

- [ ] `match_embeddings` function is listed

### ✅ Index Exists

In SQL Editor, run:

```sql
SELECT indexname, tablename
FROM pg_indexes
WHERE tablename = 'embeddings';
```

Should show `embeddings_embedding_idx`.

---

## Troubleshooting

### Error: "extension 'vector' does not exist"

**Solution:**

1. Go to Database → Extensions
2. Search for "vector"
3. Click "Enable" next to pgvector
4. Run migration again

### Error: "permission denied"

**Solution:**

- Make sure you're using the connection string with proper permissions
- Or use the Supabase Dashboard method instead

### Error: "relation already exists"

**Solution:**

- This means tables already exist
- Either drop them first (if safe to do so)
- Or skip to testing the implementation

To drop tables (⚠️ WARNING: This deletes all data):

```sql
DROP TABLE IF EXISTS embeddings CASCADE;
DROP TABLE IF EXISTS resources CASCADE;
```

### Migration Runs But No Tables Appear

**Solution:**

1. Check which database/schema you're connected to
2. Refresh the Table Editor page
3. Check if tables exist in different schema:

```sql
SELECT schemaname, tablename
FROM pg_tables
WHERE tablename IN ('resources', 'embeddings');
```

---

## Next Steps After Migration

1. ✅ Add `OPENAI_API_KEY` to `.env.local`
2. ✅ Restart your development server
3. ✅ Test the RAG system (see RAG_SETUP.md)
4. ✅ Check the RAG_CHECKLIST.md for full verification

---

## Need Help?

- **Supabase Docs**: [https://supabase.com/docs](https://supabase.com/docs)
- **pgvector Docs**: [https://github.com/pgvector/pgvector](https://github.com/pgvector/pgvector)
- **Project Docs**: See `docs/RAG_IMPLEMENTATION.md`

---

**Remember**: After migration, you need to:

1. Add OpenAI API key to environment variables
2. Restart your dev server
3. Test with the chat interface
