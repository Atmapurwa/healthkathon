# Quick Start: PDF-Based RAG

## 📋 Simple 4-Step Setup

### 1️⃣ Install Dependencies

```bash
npm install pdf-parse tsx @supabase/supabase-js
npm install --save-dev @types/pdf-parse
```

### 2️⃣ Add Your PDFs

Put your PDF files in:

```
public/docs/your-medical-guide.pdf
```

### 3️⃣ Seed the Database

```bash
npm run seed:pdf
```

### 4️⃣ Start & Use

```bash
npm run dev
```

Users can now ask questions about your PDF content!

---

## 🎯 What This Does

- ✅ Reads PDFs from `public/docs/`
- ✅ Extracts all text content
- ✅ Splits into searchable chunks
- ✅ Creates vector embeddings
- ✅ Stores in Supabase
- ✅ Users query via chat (no uploads!)

---

## 💬 Example Usage

**User:** "What are the treatment options for hypertension?"

**AI:**

1. Searches vector embeddings
2. Finds relevant PDF sections
3. Responds with information from your PDFs

---

## 🔄 Updating Content

When you change PDFs:

```bash
# Option 1: Clear old data first (in Supabase SQL Editor)
DELETE FROM embeddings;
DELETE FROM resources;

# Then re-seed
npm run seed:pdf
```

---

## 📁 File Structure

```
public/docs/           ← Put PDFs here
scripts/seed-pdf.ts    ← Seeding script
docs/PDF_SETUP.md      ← Full documentation
```

---

## ⚠️ Important Notes

- **No user uploads** - Only you (developer) provide PDFs
- **One-time seed** - Run script when PDFs change
- **Pre-computed** - Embeddings created once, queried many times
- **Cost efficient** - Only pay for seeding, not per query

---

## 🆘 Troubleshooting

**Script fails?**

- Check `OPENAI_API_KEY` in `.env.local`
- Check Supabase credentials
- Ensure PDFs are in `public/docs/`

**No results when querying?**

- Verify script ran successfully
- Check `resources` and `embeddings` tables in Supabase
- Lower similarity threshold in `embedding.ts` (0.5 → 0.3)

---

See `docs/PDF_SETUP.md` for full documentation!
