// Drug Interaction Types

export type InteractionSeverity = "critical" | "moderate" | "mild";
export type InteractionCategory =
  | "NSAIDs"
  | "Anticoagulants"
  | "Electrolyte Imbalance"
  | "Blood Pressure"
  | "Statins"
  | "Food Interactions"
  | "Alcohol Interactions"
  | "Serotonin Syndrome"
  | "Bleeding Risk"
  | "Absorption Interference"
  | "CNS Depression"
  | "Cardiovascular"
  | "Other";

export interface DrugInteraction {
  id: string;
  drug1: string;
  drug2: string;
  severity: InteractionSeverity;
  category: InteractionCategory;
  description: string;
  recommendation: string;
  mechanism?: string; // How the interaction occurs
  effects?: string[]; // List of potential effects
  monitoring?: string; // What to monitor if taking together
  alternatives?: string[]; // Alternative medications if applicable
  source?: string; // Medical reference or source
  confidence?: number; // 0-1 confidence score from RAG
}

export interface InteractionCheckRequest {
  drugName: string;
  dosage?: string;
  userId?: string;
}

export interface InteractionCheckResult {
  drugName: string;
  userMedications: Array<{
    id: string;
    name: string;
    dosage: string;
  }>;
  interactions: DrugInteraction[];
  stats: {
    total: number;
    critical: number;
    moderate: number;
    mild: number;
  };
  safeToUse: boolean;
  warnings: string[];
  recommendations: string[];
}

export interface InteractionSearchQuery {
  query: string;
  medications: string[];
  threshold?: number;
}

export interface DrugInteractionKnowledge {
  drug1_name: string;
  drug1_aliases: string[]; // Common names, brand names
  drug2_name: string;
  drug2_aliases: string[];
  interaction_type: InteractionCategory;
  severity: InteractionSeverity;
  clinical_significance: string;
  mechanism_of_action: string;
  patient_management: string;
  monitoring_parameters: string[];
  risk_factors: string[];
  time_to_onset: string;
  evidence_level: "strong" | "moderate" | "weak";
  references: string[];
}
