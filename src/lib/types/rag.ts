/**
 * Type definitions for RAG implementation
 */

export interface Resource {
  id: string;
  content: string;
  created_at: string;
  updated_at: string;
}

export interface Embedding {
  id: string;
  resource_id: string;
  content: string;
  embedding: number[];
}

export interface SimilaritySearchResult {
  id: string;
  resource_id: string;
  content: string;
  similarity: number;
}

export interface EmbeddingResult {
  embedding: number[];
  content: string;
}
