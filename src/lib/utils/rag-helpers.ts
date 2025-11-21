/**
 * Helper utilities for testing and debugging RAG functionality
 * These functions can be called from your application for testing
 */

import { createClient } from "@/lib/supabase/server";
import type {
  Resource,
  Embedding,
  SimilaritySearchResult,
} from "@/lib/types/rag";

/**
 * Get all resources from the database
 */
export async function getAllResources(): Promise<Resource[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("resources")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching resources:", error);
    return [];
  }

  return data || [];
}

/**
 * Get all embeddings for a specific resource
 */
export async function getEmbeddingsForResource(
  resourceId: string
): Promise<Embedding[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("embeddings")
    .select("*")
    .eq("resource_id", resourceId);

  if (error) {
    console.error("Error fetching embeddings:", error);
    return [];
  }

  return data || [];
}

/**
 * Delete a resource and all its embeddings
 */
export async function deleteResource(resourceId: string): Promise<boolean> {
  const supabase = await createClient();
  const { error } = await supabase
    .from("resources")
    .delete()
    .eq("id", resourceId);

  if (error) {
    console.error("Error deleting resource:", error);
    return false;
  }

  return true;
}

/**
 * Get statistics about the knowledge base
 */
export async function getKnowledgeBaseStats() {
  const supabase = await createClient();

  // Count resources
  const { count: resourceCount } = await supabase
    .from("resources")
    .select("*", { count: "exact", head: true });

  // Count embeddings
  const { count: embeddingCount } = await supabase
    .from("embeddings")
    .select("*", { count: "exact", head: true });

  return {
    totalResources: resourceCount || 0,
    totalEmbeddings: embeddingCount || 0,
    avgEmbeddingsPerResource:
      resourceCount && embeddingCount
        ? (embeddingCount / resourceCount).toFixed(2)
        : 0,
  };
}

/**
 * Test the vector search functionality
 */
export async function testVectorSearch(
  query: string,
  threshold: number = 0.5
): Promise<SimilaritySearchResult[]> {
  const supabase = await createClient();

  // Note: This is a simplified version
  // In production, you'd use generateEmbedding and then call the RPC
  const { data, error } = await supabase.rpc("match_embeddings", {
    query_embedding: [], // You'd pass the actual embedding here
    match_threshold: threshold,
    match_count: 10,
  });

  if (error) {
    console.error("Error testing vector search:", error);
    return [];
  }

  return data || [];
}

/**
 * Clear all data from the knowledge base
 * WARNING: This will delete ALL resources and embeddings
 */
export async function clearKnowledgeBase(): Promise<{
  success: boolean;
  message: string;
}> {
  const supabase = await createClient();

  // Delete all resources (embeddings will cascade delete)
  const { error } = await supabase.from("resources").delete().neq("id", "");

  if (error) {
    return {
      success: false,
      message: `Error clearing knowledge base: ${error.message}`,
    };
  }

  return {
    success: true,
    message: "Knowledge base cleared successfully",
  };
}

/**
 * Get a sample of embeddings to verify they're being stored correctly
 */
export async function sampleEmbeddings(
  limit: number = 5
): Promise<Embedding[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("embeddings")
    .select("*")
    .limit(limit);

  if (error) {
    console.error("Error sampling embeddings:", error);
    return [];
  }

  return data || [];
}
