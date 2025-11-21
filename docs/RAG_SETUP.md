# Quick Setup Guide for RAG

## Step 1: Run Database Migration

### Option A: Using Supabase CLI (Recommended)

If you have Supabase CLI installed:

```bash
# Link your project (if not already linked)
npx supabase link --project-ref your-project-ref

# Push the migration
npx supabase db push
```

### Option B: Using Supabase Dashboard

1. Go to your Supabase Dashboard
2. Navigate to **SQL Editor**
3. Click **New Query**
4. Copy the entire content from `supabase/migrations/20241121000000_create_embeddings_tables.sql`
5. Paste it into the SQL Editor
6. Click **Run**

## Step 2: Add Environment Variables

Add to your `.env.local` file:

```env
# OpenAI API Key for embeddings
OPENAI_API_KEY=sk-your-openai-api-key

# Supabase (should already exist)
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

## Step 3: Install Dependencies

```bash
npm install @ai-sdk/openai
```

## Step 4: Test It Out

Start your development server:

```bash
npm run dev
```

Then try these prompts in your chat:

1. **Add knowledge**: "Remember that I love chocolate ice cream"
2. **Query knowledge**: "What ice cream do I like?"

## Verify Setup

### Check Tables Were Created

In Supabase Dashboard > Table Editor, you should see:

- `resources` table
- `embeddings` table

### Check pgvector Extension

In Supabase Dashboard > Database > Extensions:

- `vector` extension should be enabled

### Check Function Was Created

In Supabase Dashboard > Database > Functions:

- `match_embeddings` function should exist

## Common Issues

### Issue: "relation 'resources' does not exist"

**Solution**: Run the migration again

### Issue: "extension 'vector' does not exist"

**Solution**: Enable pgvector extension in Supabase Dashboard > Database > Extensions

### Issue: "OpenAI API key not found"

**Solution**: Add `OPENAI_API_KEY` to your `.env.local` file and restart the dev server

## Next Steps

After setup is complete, read `docs/RAG_IMPLEMENTATION.md` for:

- Detailed architecture explanation
- Customization options
- Advanced usage examples
