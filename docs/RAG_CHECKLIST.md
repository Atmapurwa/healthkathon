# RAG Implementation Checklist

Use this checklist to ensure your RAG system is properly set up.

## ✅ Pre-Setup

- [ ] Supabase project is created and accessible
- [ ] OpenAI account with API key and credits
- [ ] Node.js and npm/pnpm installed

## ✅ Installation

- [x] `@ai-sdk/openai` package installed
- [x] `ai` package installed (already in project)
- [x] `zod` package installed (already in project)
- [x] `nanoid` package installed (already in project)

## ✅ Database Setup

- [ ] pgvector extension enabled in Supabase
- [ ] Migration file executed (`20241121000000_create_embeddings_tables.sql`)
- [ ] `resources` table exists
- [ ] `embeddings` table exists
- [ ] `match_embeddings` function exists
- [ ] Vector index created on embeddings table

### How to Verify:

1. Go to Supabase Dashboard → Database → Extensions
2. Check that `vector` is enabled
3. Go to Table Editor and verify tables exist
4. Go to Database → Functions and verify `match_embeddings` exists

## ✅ Environment Variables

- [ ] `OPENAI_API_KEY` added to `.env.local`
- [ ] `NEXT_PUBLIC_SUPABASE_URL` exists
- [ ] `NEXT_PUBLIC_SUPABASE_ANON_KEY` exists

### Verify:

```bash
# Check if variables are set (will show 'undefined' if missing)
# In your Next.js app, create a test endpoint or log them
```

## ✅ Code Files

- [x] `src/lib/ai/embedding.ts` created
- [x] `src/lib/actions/resources.ts` created
- [x] `src/lib/types/rag.ts` created
- [x] `src/lib/utils/rag-helpers.ts` created
- [x] `src/app/api/chat/route.ts` updated with RAG tools

## ✅ Testing

### Test 1: Database Connection

- [ ] Start dev server without errors
- [ ] No Supabase connection errors in console

### Test 2: Add Knowledge

Try this in the chat:

- [ ] Input: "My name is John"
- [ ] Model should call `addResource` tool
- [ ] Check `resources` table - new row added
- [ ] Check `embeddings` table - new embedding(s) added

### Test 3: Query Knowledge

- [ ] Input: "What's my name?"
- [ ] Model should call `getInformation` tool
- [ ] Model should respond with "John" or similar

### Test 4: Unknown Information

- [ ] Input: "What's my favorite movie?" (without adding this info first)
- [ ] Model should respond: "Sorry, I don't know."

### Test 5: Multiple Facts

- [ ] Add: "I live in New York"
- [ ] Add: "I work at Google"
- [ ] Query: "Where do I live?"
- [ ] Query: "Where do I work?"
- [ ] Both should return correct information

## ✅ Verification Commands

### Check Resources

```typescript
import { getAllResources } from "@/lib/utils/rag-helpers";

const resources = await getAllResources();
console.log("Total resources:", resources.length);
```

### Check Stats

```typescript
import { getKnowledgeBaseStats } from "@/lib/utils/rag-helpers";

const stats = await getKnowledgeBaseStats();
console.log("Knowledge base stats:", stats);
```

### Sample Embeddings

```typescript
import { sampleEmbeddings } from "@/lib/utils/rag-helpers";

const sample = await sampleEmbeddings(3);
console.log("Sample embeddings:", sample);
```

## ✅ Common Issues Checklist

- [ ] ❌ "relation 'resources' does not exist"

  - ✅ Solution: Run the migration

- [ ] ❌ "extension 'vector' does not exist"

  - ✅ Solution: Enable pgvector in Supabase Extensions

- [ ] ❌ "OpenAI API key not found"

  - ✅ Solution: Add to `.env.local` and restart server

- [ ] ❌ "function match_embeddings does not exist"

  - ✅ Solution: Re-run migration or manually create function

- [ ] ❌ No results from similarity search

  - ✅ Solution: Lower the similarity threshold (0.5 → 0.3)

- [ ] ❌ Model not calling tools
  - ✅ Solution: Check system prompt is correctly set

## ✅ Performance Checks

- [ ] Vector index exists (run: `\d embeddings` in psql or check in Supabase)
- [ ] Queries return in < 1 second
- [ ] Embeddings are being stored (dimension = 1536)

## 🎉 Success Criteria

Your RAG system is working when:

1. ✅ You can add arbitrary information via chat
2. ✅ You can query that information later
3. ✅ Model responds "I don't know" for information not in knowledge base
4. ✅ No errors in console during operation
5. ✅ Data is persisting in Supabase tables

## 📚 Next Steps After Setup

1. Customize chunking strategy for your use case
2. Adjust similarity threshold based on testing
3. Add user-specific knowledge bases (add user_id column)
4. Implement knowledge base management UI
5. Add monitoring and analytics
6. Consider using different embedding models for cost optimization

## 🆘 Need Help?

If something isn't working:

1. Check the console for error messages
2. Verify all environment variables are set
3. Check Supabase logs in Dashboard
4. Review `docs/RAG_IMPLEMENTATION.md` for detailed info
5. Test individual functions using `rag-helpers.ts` utilities

---

**Last Updated**: November 21, 2024
**Status**: Ready for Testing
