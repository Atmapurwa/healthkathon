import { createGoogleGenerativeAI } from "@ai-sdk/google";

// Must match the vector(1536) column in the embeddings table.
export const EMBEDDING_DIMENSIONS = 1536;
export const EMBEDDING_MODEL_ID = "gemini-embedding-2";

export function getEmbeddingModel() {
  const google = createGoogleGenerativeAI({
    apiKey:
      process.env.GEMINI_API_KEY ?? process.env.GOOGLE_GENERATIVE_AI_API_KEY,
  });
  return google.embedding(EMBEDDING_MODEL_ID);
}

export const documentEmbeddingOptions = {
  google: {
    outputDimensionality: EMBEDDING_DIMENSIONS,
    taskType: "RETRIEVAL_DOCUMENT",
  },
};

export const queryEmbeddingOptions = {
  google: {
    outputDimensionality: EMBEDDING_DIMENSIONS,
    taskType: "RETRIEVAL_QUERY",
  },
};
