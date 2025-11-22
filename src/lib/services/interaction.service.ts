import { createClient } from "@/lib/supabase/server";
import { findRelevantContent } from "@/lib/ai/embedding";
import {
  findInteractions,
  getInteractionStats,
  type InteractionRule,
} from "@/lib/interactions-db";
import type {
  DrugInteraction,
  InteractionCheckResult,
  InteractionSeverity,
  InteractionCategory,
} from "@/lib/types/interaction.types";
import type { Medication } from "@/lib/types/database.types";

// Simplified medication type for interaction checking
type MedicationBasic = Pick<
  Medication,
  "id" | "name" | "dosage" | "dosage_unit"
>;

/**
 * Service for checking drug interactions using both RAG and local database
 */
export class InteractionService {
  /**
   * Check interactions for a specific drug against user's medications
   * Uses both RAG (for comprehensive medical knowledge) and local database (for quick checks)
   */
  static async checkInteractions(
    drugName: string,
    userId?: string
  ): Promise<InteractionCheckResult> {
    const supabase = await createClient();

    // Get user's current medications
    let userMedications: MedicationBasic[] = [];
    if (userId) {
      const { data } = await supabase
        .from("medications")
        .select("id, name, dosage, dosage_unit")
        .eq("user_id", userId);
      userMedications = data || [];
    } else {
      // If no userId, try to get from auth
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (user) {
        const { data } = await supabase
          .from("medications")
          .select("id, name, dosage, dosage_unit")
          .eq("user_id", user.id);
        userMedications = data || [];
      }
    }

    if (userMedications.length === 0) {
      return {
        drugName,
        userMedications: [],
        interactions: [],
        stats: { total: 0, critical: 0, moderate: 0, mild: 0 },
        safeToUse: true,
        warnings: [
          "No current medications found. Unable to check interactions.",
        ],
        recommendations: [
          "Add your current medications to enable interaction checking.",
        ],
      };
    }

    // Step 1: Quick check using local database
    const medicationNames = userMedications.map((m) => m.name);
    const localInteractions = findInteractions(medicationNames, drugName);

    // Step 2: Enhanced check using RAG for detailed information
    const ragInteractions = await this.checkInteractionsWithRAG(
      drugName,
      medicationNames
    );

    // Step 3: Merge and deduplicate results
    const allInteractions = this.mergeInteractions(
      localInteractions,
      ragInteractions,
      userMedications
    );

    // Step 4: Calculate stats and safety assessment
    const stats = this.calculateStats(allInteractions);
    const safeToUse = stats.critical === 0;
    const warnings = this.generateWarnings(allInteractions, stats);
    const recommendations = this.generateRecommendations(
      allInteractions,
      stats
    );

    return {
      drugName,
      userMedications: userMedications.map((m) => ({
        id: m.id,
        name: m.name,
        dosage: `${m.dosage || ""} ${m.dosage_unit || ""}`.trim(),
      })),
      interactions: allInteractions,
      stats,
      safeToUse,
      warnings,
      recommendations,
    };
  }

  /**
   * Check interactions using RAG (Vector similarity search)
   */
  private static async checkInteractionsWithRAG(
    newDrug: string,
    existingDrugs: string[]
  ): Promise<DrugInteraction[]> {
    const interactions: DrugInteraction[] = [];

    // Search for interactions for each pair
    for (const existingDrug of existingDrugs) {
      // Create search query
      const query = `drug interaction between ${newDrug} and ${existingDrug} side effects contraindications warnings`;

      try {
        const relevantContent = await findRelevantContent(query);

        // Parse RAG results and extract interaction information
        for (const result of relevantContent) {
          const interaction = this.parseRAGContentToInteraction(
            result.content,
            newDrug,
            existingDrug,
            result.similarity
          );
          if (interaction) {
            interactions.push(interaction);
          }
        }
      } catch (error) {
        console.error("RAG search error:", error);
        // Continue even if RAG fails - we have local database as fallback
      }
    }

    return interactions;
  }

  /**
   * Parse RAG content into structured interaction
   */
  private static parseRAGContentToInteraction(
    content: string,
    drug1: string,
    drug2: string,
    similarity: number
  ): DrugInteraction | null {
    // This is a simplified parser. In production, you'd want more sophisticated NLP
    const lowerContent = content.toLowerCase();

    // Check if content is relevant
    if (
      !lowerContent.includes(drug1.toLowerCase()) ||
      !lowerContent.includes(drug2.toLowerCase())
    ) {
      return null;
    }

    // Extract severity
    let severity: InteractionSeverity = "mild";
    if (
      lowerContent.includes("critical") ||
      lowerContent.includes("severe") ||
      lowerContent.includes("contraindicated") ||
      lowerContent.includes("avoid")
    ) {
      severity = "critical";
    } else if (
      lowerContent.includes("moderate") ||
      lowerContent.includes("caution")
    ) {
      severity = "moderate";
    }

    // Extract category
    let category: InteractionCategory = "Other";
    if (lowerContent.includes("nsaid")) category = "NSAIDs";
    else if (
      lowerContent.includes("anticoagulant") ||
      lowerContent.includes("warfarin")
    )
      category = "Anticoagulants";
    else if (
      lowerContent.includes("blood pressure") ||
      lowerContent.includes("hypertension")
    )
      category = "Blood Pressure";
    else if (lowerContent.includes("bleeding")) category = "Bleeding Risk";
    else if (lowerContent.includes("serotonin"))
      category = "Serotonin Syndrome";

    return {
      id: `rag-${drug1}-${drug2}-${Date.now()}`,
      drug1,
      drug2,
      severity,
      category,
      description: content.substring(0, 300), // First 300 chars
      recommendation: this.extractRecommendation(content),
      confidence: similarity,
      source: "RAG Knowledge Base",
    };
  }

  /**
   * Extract recommendation from content
   */
  private static extractRecommendation(content: string): string {
    // Look for recommendation patterns
    const patterns = [
      /recommend(?:ation)?:?\s*(.+?)(?:\.|$)/i,
      /should\s+(.+?)(?:\.|$)/i,
      /advise[d]?\s+to\s+(.+?)(?:\.|$)/i,
      /monitor\s+(.+?)(?:\.|$)/i,
    ];

    for (const pattern of patterns) {
      const match = content.match(pattern);
      if (match && match[1]) {
        return match[1].trim();
      }
    }

    return "Consult your healthcare provider before combining these medications.";
  }

  /**
   * Merge interactions from local DB and RAG, removing duplicates
   */
  private static mergeInteractions(
    localInteractions: InteractionRule[],
    ragInteractions: DrugInteraction[],
    userMedications: MedicationBasic[]
  ): DrugInteraction[] {
    const merged: DrugInteraction[] = [];
    const seen = new Set<string>();

    // Add local database interactions (higher priority)
    for (const local of localInteractions) {
      const key = `${local.drug1[0]}-${local.drug2[0]}`.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        merged.push({
          id: `local-${local.drug1[0]}-${local.drug2[0]}`,
          drug1: local.drug1[0],
          drug2: local.drug2[0],
          severity: local.severity,
          category: (local.category as InteractionCategory) || "Other",
          description: local.description,
          recommendation: local.recommendation,
          source: "Local Database",
          confidence: 1.0,
        });
      }
    }

    // Add RAG interactions that aren't duplicates
    for (const rag of ragInteractions) {
      const key = `${rag.drug1}-${rag.drug2}`.toLowerCase();
      const reverseKey = `${rag.drug2}-${rag.drug1}`.toLowerCase();

      if (!seen.has(key) && !seen.has(reverseKey)) {
        seen.add(key);
        merged.push(rag);
      }
    }

    return merged;
  }

  /**
   * Calculate interaction statistics
   */
  private static calculateStats(interactions: DrugInteraction[]) {
    return {
      total: interactions.length,
      critical: interactions.filter((i) => i.severity === "critical").length,
      moderate: interactions.filter((i) => i.severity === "moderate").length,
      mild: interactions.filter((i) => i.severity === "mild").length,
    };
  }

  /**
   * Generate warnings based on interactions
   */
  private static generateWarnings(
    interactions: DrugInteraction[],
    stats: { critical: number; moderate: number; mild: number }
  ): string[] {
    const warnings: string[] = [];

    if (stats.critical > 0) {
      warnings.push(
        `⚠️ CRITICAL: ${stats.critical} critical interaction(s) detected. This combination may be dangerous.`
      );
      warnings.push(
        "DO NOT take this medication without consulting your doctor immediately."
      );
    }

    if (stats.moderate > 0) {
      warnings.push(
        `⚠️ ${stats.moderate} moderate interaction(s) found. Caution is advised.`
      );
    }

    if (stats.mild > 0) {
      warnings.push(
        `ℹ️ ${stats.mild} mild interaction(s) detected. Monitor for side effects.`
      );
    }

    if (interactions.length === 0) {
      warnings.push("✅ No known interactions found in our database.");
      warnings.push(
        "However, always inform your healthcare provider about all medications you take."
      );
    }

    return warnings;
  }

  /**
   * Generate recommendations based on interactions
   */
  private static generateRecommendations(
    interactions: DrugInteraction[],
    stats: { critical: number; moderate: number; mild: number }
  ): string[] {
    const recommendations: string[] = [];

    if (stats.critical > 0) {
      recommendations.push(
        "Consult your doctor or pharmacist BEFORE taking this medication."
      );
      recommendations.push(
        "Discuss alternative medications or treatment options."
      );
      recommendations.push(
        "Do not stop or change your current medications without medical advice."
      );
    } else if (stats.moderate > 0) {
      recommendations.push(
        "Inform your healthcare provider about this potential interaction."
      );
      recommendations.push(
        "Your doctor may need to adjust dosages or timing of medications."
      );
      recommendations.push("Monitor for any unusual symptoms or side effects.");
    } else if (stats.mild > 0) {
      recommendations.push(
        "Take medications at different times if possible (e.g., 2-4 hours apart)."
      );
      recommendations.push(
        "Monitor how you feel and report any concerns to your doctor."
      );
    } else {
      recommendations.push(
        "This medication appears safe to use with your current medications."
      );
      recommendations.push(
        "Always take medications as prescribed by your healthcare provider."
      );
      recommendations.push(
        "Keep your medication list updated in the app for accurate interaction checking."
      );
    }

    // Add general recommendations
    recommendations.push(
      "Store all medications properly and check expiration dates regularly."
    );

    return recommendations;
  }

  /**
   * Get interaction history for a user
   */
  static async getInteractionHistory(userId: string) {
    const supabase = await createClient();

    // This could be stored in a separate table for audit purposes
    // For now, we'll return the current state
    const { data: medications } = await supabase
      .from("medications")
      .select("*")
      .eq("user_id", userId);

    return medications || [];
  }

  /**
   * Check if two specific drugs interact
   */
  static async checkDrugPair(
    drug1: string,
    drug2: string
  ): Promise<DrugInteraction[]> {
    // Check local database
    const localInteractions = findInteractions([drug1], drug2);

    // Check RAG
    const ragInteractions = await this.checkInteractionsWithRAG(drug2, [drug1]);

    return this.mergeInteractions(localInteractions, ragInteractions, []);
  }
}
