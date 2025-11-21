"use server";

import { createClient } from "@/lib/supabase/server";
import { generateEmbeddings } from "@/lib/ai/embedding";
import { nanoid } from "nanoid";

export interface NewResourceParams {
  content: string;
}

export const createResource = async (input: NewResourceParams) => {
  try {
    const { content } = input;

    if (!content || content.trim().length === 0) {
      return "Content cannot be empty.";
    }

    const supabase = await createClient();

    // Create resource
    const resourceId = nanoid();
    const { data: resource, error: resourceError } = await supabase
      .from("resources")
      .insert({
        id: resourceId,
        content,
      })
      .select()
      .single();

    if (resourceError) {
      console.error("Error creating resource:", resourceError);
      return "Error creating resource. Please try again.";
    }

    // Generate embeddings
    const embeddings = await generateEmbeddings(content);

    // Insert embeddings
    const embeddingsData = embeddings.map((embedding) => ({
      id: nanoid(),
      resource_id: resourceId,
      content: embedding.content,
      embedding: embedding.embedding,
    }));

    const { error: embeddingsError } = await supabase
      .from("embeddings")
      .insert(embeddingsData);

    if (embeddingsError) {
      console.error("Error creating embeddings:", embeddingsError);
      // Clean up resource if embeddings fail
      await supabase.from("resources").delete().eq("id", resourceId);
      return "Error creating embeddings. Please try again.";
    }

    return "Resource successfully created and embedded.";
  } catch (error) {
    console.error("Unexpected error:", error);
    return error instanceof Error && error.message.length > 0
      ? error.message
      : "Error, please try again.";
  }
};
