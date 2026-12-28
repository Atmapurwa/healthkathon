import { embed, embedMany } from "ai";
import { nanoid } from "nanoid";
import { createClient } from "@/lib/supabase/server";
import {
  documentEmbeddingOptions,
  getEmbeddingModel,
  queryEmbeddingOptions,
} from "@/lib/ai/embedding-model";
import type { EmbeddingResult, SimilaritySearchResult } from "@/lib/types/rag";

/**
 * Generate chunks from input text by splitting on periods
 */
const generateChunks = (input: string): string[] => {
  return input
    .trim()
    .split(".")
    .filter((i) => i !== "");
};

/**
 * Generate embeddings for multiple chunks of text
 */
export const generateEmbeddings = async (
  value: string,
  resourceId?: string
): Promise<EmbeddingResult[]> => {
  const chunks = generateChunks(value);
  const { embeddings } = await embedMany({
    model: getEmbeddingModel(),
    values: chunks,
    providerOptions: documentEmbeddingOptions,
  });

  // If resourceId is provided, store embeddings in database
  if (resourceId) {
    const supabase = await createClient();
    const embeddingsData = embeddings.map((e, i) => ({
      id: nanoid(),
      resource_id: resourceId,
      content: chunks[i],
      embedding: e,
    }));

    const { error } = await supabase
      .from('embeddings')
      .insert(embeddingsData);

    if (error) {
      console.error('Error storing embeddings:', error);
      throw error;
    }
  }

  return embeddings.map((e, i) => ({ content: chunks[i], embedding: e }));
};

/**
 * Generate a single embedding from input text
 */
export const generateEmbedding = async (value: string): Promise<number[]> => {
  const input = value.replaceAll("\\n", " ");
  const { embedding } = await embed({
    model: getEmbeddingModel(),
    value: input,
    providerOptions: queryEmbeddingOptions,
  });
  return embedding;
};

/**
 * Find relevant content using vector similarity search in Supabase
 */
export const findRelevantContent = async (
  userQuery: string
): Promise<SimilaritySearchResult[]> => {
  try {
    const supabase = await createClient();
    const userQueryEmbedded = await generateEmbedding(userQuery);

    // Use Supabase's RPC for vector similarity search
    const { data: similarGuides, error } = await supabase.rpc(
      "match_embeddings",
      {
        query_embedding: userQueryEmbedded,
        match_threshold: 0.5,
        match_count: 4,
      }
    );

    if (error) {
      console.error("Error finding relevant content:", error);
      throw error;
    }

    return similarGuides || [];
  } catch (error) {
    // Chat still works when embedding provider is unavailable.
    console.warn("Skipping reference knowledge lookup:", error);
    return [];
  }
};
