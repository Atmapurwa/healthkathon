/**
 * Script to process PDFs and seed them into the knowledge base
 * Run: npm run seed:pdf
 */

// Load environment variables first
import { config } from "dotenv";
import path from "path";
// config({ path: path.resolve(process.cwd(), ".env.local") });
config({ path: path.resolve(process.cwd(), ".env") });

import fs from "fs";
import { PDFParse } from "pdf-parse";
import { createClient } from "@supabase/supabase-js";
import { embedMany } from "ai";
import { nanoid } from "nanoid";
import {
  documentEmbeddingOptions,
  getEmbeddingModel,
} from "../src/lib/ai/embedding-model";

// Initialize Supabase client
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
const supabase = createClient(supabaseUrl, supabaseKey);

// Improved chunking function
function chunkText(text: string, maxLength: number = 1000): string[] {
  // Clean the text first
  const cleanedText = text.replace(/\s+/g, " ").replace(/\n+/g, "\n").trim();

  const sentences = cleanedText.split(/[.!?]+\s+/);
  const chunks: string[] = [];
  let currentChunk = "";

  for (const sentence of sentences) {
    if (
      (currentChunk + sentence).length > maxLength &&
      currentChunk.length > 0
    ) {
      chunks.push(currentChunk.trim());
      currentChunk = sentence;
    } else {
      currentChunk += (currentChunk ? ". " : "") + sentence;
    }
  }

  if (currentChunk.length > 0) {
    chunks.push(currentChunk.trim());
  }

  return chunks.filter((chunk) => chunk.length > 50); // Filter out very short chunks
}

async function processPDF(pdfPath: string) {
  console.log(`\n📄 Processing: ${path.basename(pdfPath)}`);

  // Read PDF file
  const dataBuffer = fs.readFileSync(pdfPath);

  // Extract text from PDF using pdf-parse v2 API
  const parser = new PDFParse({ data: dataBuffer });
  const textResult = await parser.getText();
  const infoResult = await parser.getInfo();
  await parser.destroy();

  console.log(`   Pages: ${infoResult.total}`);
  console.log(`   Text length: ${textResult.text.length} characters`);

  // Create resource record
  const resourceId = nanoid();
  const fileName = path.basename(pdfPath);

  const { error: resourceError } = await supabase.from("resources").insert({
    id: resourceId,
    content: textResult.text,
    metadata: {
      fileName,
      numPages: infoResult.total,
      title: infoResult.info?.Title || fileName,
      author: infoResult.info?.Author,
      source: "static-pdf",
      processedAt: new Date().toISOString(),
    },
  });

  if (resourceError) {
    console.error("❌ Error creating resource:", resourceError);
    throw resourceError;
  }

  console.log(`✅ Resource created: ${resourceId}`);

  // Chunk the text
  const chunks = chunkText(textResult.text);
  console.log(`   Chunks created: ${chunks.length}`);

  // Generate embeddings for chunks in batches
  const batchSize = 100;
  let processedChunks = 0;

  for (let i = 0; i < chunks.length; i += batchSize) {
    const batch = chunks.slice(i, i + batchSize);

    console.log(
      `   Generating embeddings for batch ${Math.floor(i / batchSize) + 1}...`
    );

    const { embeddings } = await embedMany({
      model: getEmbeddingModel(),
      values: batch,
      providerOptions: documentEmbeddingOptions,
    });

    // Prepare embeddings for insertion
    const embeddingsData = embeddings.map((embedding, idx) => ({
      id: nanoid(),
      resource_id: resourceId,
      content: batch[idx],
      embedding: embedding,
    }));

    // Insert embeddings
    const { error: embeddingError } = await supabase
      .from("embeddings")
      .insert(embeddingsData);

    if (embeddingError) {
      console.error("❌ Error inserting embeddings:", embeddingError);
      throw embeddingError;
    }

    processedChunks += batch.length;
    console.log(`   Progress: ${processedChunks}/${chunks.length} chunks`);
  }

  console.log(`✅ Completed: ${fileName}`);
  return {
    resourceId,
    fileName,
    numPages: infoResult.total,
    chunksCreated: chunks.length,
  };
}

async function main() {
  console.log("🚀 Starting PDF seeding process...\n");

  // Check environment variables
  if (!supabaseUrl || !supabaseKey) {
    console.error("❌ Missing Supabase environment variables");
    console.error("   Make sure .env.local contains:");
    console.error("   - NEXT_PUBLIC_SUPABASE_URL");
    console.error("   - NEXT_PUBLIC_SUPABASE_ANON_KEY");
    process.exit(1);
  }

  if (!process.env.OPENAI_API_KEY) {
    console.error("❌ Missing OPENAI_API_KEY environment variable");
    console.error("   Make sure .env.local contains:");
    console.error("   - OPENAI_API_KEY");
    process.exit(1);
  }

  // Path to your PDFs
  const pdfDirectory = path.join(process.cwd(), "public", "docs");

  // Create directory if it doesn't exist
  if (!fs.existsSync(pdfDirectory)) {
    console.log(`📁 Creating directory: ${pdfDirectory}`);
    fs.mkdirSync(pdfDirectory, { recursive: true });
    console.log(
      "\n⚠️  Please add your PDF files to public/docs/ and run this script again."
    );
    process.exit(0);
  }

  // Get all PDF files
  const files = fs
    .readdirSync(pdfDirectory)
    .filter((file) => file.endsWith(".pdf"));

  if (files.length === 0) {
    console.log("⚠️  No PDF files found in public/docs/");
    console.log("   Please add your PDF files and run this script again.");
    process.exit(0);
  }

  console.log(`Found ${files.length} PDF file(s):\n`);
  files.forEach((file, idx) => {
    console.log(`   ${idx + 1}. ${file}`);
  });

  // Process each PDF
  const results = [];
  for (const file of files) {
    const pdfPath = path.join(pdfDirectory, file);
    try {
      const result = await processPDF(pdfPath);
      results.push(result);
    } catch (error) {
      console.error(`❌ Failed to process ${file}:`, error);
    }
  }

  // Summary
  console.log("\n📊 Summary:");
  console.log(`   Total PDFs processed: ${results.length}/${files.length}`);
  console.log(
    `   Total chunks created: ${results.reduce(
      (sum, r) => sum + r.chunksCreated,
      0
    )}`
  );
  console.log("\n✨ Seeding complete!");
}

main().catch(console.error);
