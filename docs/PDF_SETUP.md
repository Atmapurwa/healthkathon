# PDF-Based RAG Setup Guide

## Overview
Your PDF files are provided by the developer and automatically processed into the knowledge base. Users only query the information - **no file uploads needed**.

## Setup Steps

### 1. Install Required Packages

```bash
npm install pdf-parse tsx @supabase/supabase-js
npm install --save-dev @types/pdf-parse
```

### 2. Add Your PDF Files

Place your PDF files in the `public/docs/` folder:

```
public/
  docs/
    medical-guide.pdf
    health-information.pdf
    treatment-protocols.pdf
    ... (your PDF files)
```

### 3. Run the Seeding Script

```bash
npm run seed:pdf
```

This script will:
- ✅ Read all PDFs from `public/docs/`
- ✅ Extract text from each PDF
- ✅ Split text into chunks
- ✅ Generate embeddings for each chunk
- ✅ Store everything in Supabase

### 4. Start Your App

```bash
npm run dev
```

Users can now ask questions and the AI will search through your PDF content!

## How It Works

1. **Developer puts PDFs** in `public/docs/`
2. **Run seeding script** once (or when PDFs change)
3. **Users ask questions** in the chat
4. **AI searches** the embedded PDF content
5. **AI responds** with relevant information

## Example Usage

**User:** "What are the symptoms of diabetes?"
**AI:** *Searches PDF embeddings → Finds relevant content → Responds with information from your medical PDFs*

## Updating the Knowledge Base

When you add/update PDFs:

1. Add new PDFs to `public/docs/`
2. (Optional) Clear old data:
   ```sql
   DELETE FROM embeddings;
   DELETE FROM resources;
   ```
3. Run: `npm run seed:pdf`

## No File Uploads

The medibot page has been simplified - no upload button needed. Users just chat with the pre-loaded knowledge base!

## Folder Structure

```
healthkathon/
├── public/
│   └── docs/              # Put your PDFs here
│       ├── .gitkeep
│       └── your-pdf.pdf
├── scripts/
│   └── seed-pdf.ts        # Seeding script
└── package.json           # Added seed:pdf script
```

## Benefits

- ✅ **Simple for users** - Just chat, no uploads
- ✅ **Controlled content** - You decide what information is available
- ✅ **One-time setup** - Seed once, query many times
- ✅ **Fast queries** - Pre-computed embeddings
- ✅ **Easy updates** - Just re-run the script
