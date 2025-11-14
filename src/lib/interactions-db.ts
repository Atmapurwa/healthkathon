// Drug Interaction Database
// This is a simplified database for demonstration. In production, this should be replaced
// with a comprehensive drug interaction database or API

export interface InteractionRule {
  drug1: string[];
  drug2: string[];
  severity: "critical" | "moderate" | "mild";
  description: string;
  recommendation: string;
  category?: string;
}

export const INTERACTION_DATABASE: InteractionRule[] = [
  // NSAIDs Interactions
  {
    drug1: ["aspirin", "asa"],
    drug2: ["ibuprofen", "naproxen", "diclofenac", "celecoxib"],
    severity: "critical",
    description:
      "Concurrent use of multiple NSAIDs significantly increases the risk of gastrointestinal bleeding, ulceration, and cardiovascular events.",
    recommendation:
      "Avoid combination. Use only one NSAID at a time. If pain relief is inadequate, consult your doctor for alternative options.",
    category: "NSAIDs",
  },
  {
    drug1: ["aspirin", "asa"],
    drug2: ["warfarin", "coumadin"],
    severity: "critical",
    description:
      "Increased risk of bleeding due to additive anticoagulant effects and aspirin-induced platelet dysfunction.",
    recommendation:
      "Use together only under close medical supervision with regular INR monitoring. Report any signs of bleeding immediately.",
    category: "Anticoagulants",
  },

  // ACE Inhibitors Interactions
  {
    drug1: ["lisinopril", "enalapril", "ramipril", "perindopril"],
    drug2: ["potassium", "potassium chloride", "k-dur"],
    severity: "moderate",
    description:
      "ACE inhibitors reduce potassium excretion, which combined with potassium supplements may cause hyperkalemia (dangerously high potassium levels).",
    recommendation:
      "Monitor serum potassium levels regularly. Avoid potassium-rich salt substitutes. Report symptoms like muscle weakness or irregular heartbeat.",
    category: "Electrolyte Imbalance",
  },
  {
    drug1: ["lisinopril", "enalapril", "ramipril", "perindopril"],
    drug2: ["ibuprofen", "naproxen", "diclofenac"],
    severity: "moderate",
    description:
      "NSAIDs may reduce the antihypertensive effect of ACE inhibitors and increase risk of kidney problems.",
    recommendation:
      "Use NSAIDs sparingly and at the lowest effective dose. Monitor blood pressure and kidney function regularly.",
    category: "Blood Pressure",
  },

  // Anticoagulants
  {
    drug1: ["warfarin", "coumadin"],
    drug2: ["amoxicillin", "azithromycin", "ciprofloxacin", "levofloxacin"],
    severity: "moderate",
    description:
      "Many antibiotics can increase warfarin effects, increasing bleeding risk by affecting vitamin K-producing gut bacteria or liver metabolism.",
    recommendation:
      "Monitor INR more frequently when starting or stopping antibiotics. Adjust warfarin dose as needed under medical supervision.",
    category: "Anticoagulants",
  },

  // Statins
  {
    drug1: ["atorvastatin", "simvastatin", "lovastatin"],
    drug2: ["clarithromycin", "erythromycin"],
    severity: "critical",
    description:
      "These antibiotics significantly increase statin blood levels, greatly raising the risk of serious muscle damage (rhabdomyolysis).",
    recommendation:
      "Temporarily stop statin during antibiotic course, or use alternative antibiotic. Never exceed recommended statin dose.",
    category: "Statins",
  },
  {
    drug1: ["atorvastatin", "simvastatin", "lovastatin", "rosuvastatin"],
    drug2: ["grapefruit", "grapefruit juice"],
    severity: "moderate",
    description:
      "Grapefruit inhibits enzymes that break down statins, potentially increasing their blood levels and side effects.",
    recommendation:
      "Avoid grapefruit and grapefruit juice while taking these statins. Consider switching to pravastatin or rosuvastatin if needed.",
    category: "Food Interactions",
  },

  // Diabetes Medications
  {
    drug1: ["metformin", "glucophage"],
    drug2: ["alcohol", "ethanol"],
    severity: "moderate",
    description:
      "Alcohol increases risk of lactic acidosis with metformin and can cause unpredictable blood sugar changes.",
    recommendation:
      "Limit alcohol consumption. Avoid excessive or binge drinking. Monitor blood sugar more frequently if consuming alcohol.",
    category: "Alcohol Interactions",
  },

  // Antidepressants - SSRIs
  {
    drug1: [
      "fluoxetine",
      "sertraline",
      "paroxetine",
      "citalopram",
      "escitalopram",
    ],
    drug2: ["tramadol", "ultram"],
    severity: "critical",
    description:
      "Increased risk of serotonin syndrome - a potentially life-threatening condition with symptoms including confusion, rapid heart rate, high blood pressure, and fever.",
    recommendation:
      "Avoid this combination if possible. If used together, requires careful monitoring. Seek immediate medical attention if symptoms develop.",
    category: "Serotonin Syndrome",
  },
  {
    drug1: ["fluoxetine", "sertraline", "paroxetine", "citalopram"],
    drug2: ["aspirin", "ibuprofen", "naproxen"],
    severity: "moderate",
    description:
      "SSRIs can impair platelet function, and when combined with NSAIDs, increase gastrointestinal bleeding risk.",
    recommendation:
      "Use NSAIDs cautiously and at lowest effective dose. Consider gastroprotection with proton pump inhibitor.",
    category: "Bleeding Risk",
  },

  // Antibiotics
  {
    drug1: ["ciprofloxacin", "levofloxacin", "moxifloxacin"],
    drug2: ["calcium", "magnesium", "aluminum", "iron", "zinc"],
    severity: "moderate",
    description:
      "Multivalent cations (minerals) bind to fluoroquinolone antibiotics in the stomach, significantly reducing their absorption and effectiveness.",
    recommendation:
      "Take fluoroquinolones at least 2 hours before or 6 hours after supplements containing these minerals.",
    category: "Absorption Interference",
  },

  // Blood Pressure Medications
  {
    drug1: ["amlodipine", "nifedipine", "diltiazem", "verapamil"],
    drug2: ["grapefruit", "grapefruit juice"],
    severity: "moderate",
    description:
      "Grapefruit can increase calcium channel blocker levels, potentially causing excessive blood pressure lowering and increased side effects.",
    recommendation:
      "Avoid grapefruit products. Monitor blood pressure. Report symptoms like dizziness, headache, or swelling.",
    category: "Food Interactions",
  },

  // Thyroid Medications
  {
    drug1: ["levothyroxine", "synthroid"],
    drug2: ["calcium", "iron", "omeprazole", "pantoprazole"],
    severity: "moderate",
    description:
      "These medications can interfere with levothyroxine absorption, potentially making thyroid treatment less effective.",
    recommendation:
      "Take levothyroxine on empty stomach, at least 30-60 minutes before breakfast and 4 hours apart from calcium, iron, or antacids.",
    category: "Absorption Interference",
  },

  // Benzodiazepines
  {
    drug1: ["alprazolam", "diazepam", "lorazepam", "clonazepam"],
    drug2: ["alcohol", "ethanol"],
    severity: "critical",
    description:
      "Both substances depress the central nervous system. Combined use can cause severe sedation, respiratory depression, and potentially fatal overdose.",
    recommendation:
      "Never combine benzodiazepines with alcohol. This combination can be life-threatening.",
    category: "CNS Depression",
  },

  // Erectile Dysfunction
  {
    drug1: ["sildenafil", "viagra", "tadalafil", "cialis"],
    drug2: ["nitroglycerin", "isosorbide", "nitrates"],
    severity: "critical",
    description:
      "This combination can cause severe, potentially fatal blood pressure drop.",
    recommendation:
      "Absolute contraindication. Never use together. Inform all healthcare providers about ED medication use.",
    category: "Cardiovascular",
  },

  // Proton Pump Inhibitors
  {
    drug1: ["omeprazole", "pantoprazole", "esomeprazole", "lansoprazole"],
    drug2: ["clopidogrel", "plavix"],
    severity: "moderate",
    description:
      "PPIs, especially omeprazole, may reduce the antiplatelet effectiveness of clopidogrel.",
    recommendation:
      "Consider using pantoprazole instead of omeprazole if PPI is needed. Monitor for cardiovascular events.",
    category: "Cardiovascular",
  },
];

/**
 * Normalize drug name for matching
 */
function normalizeDrugName(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s]/g, "");
}

/**
 * Check if two drug names match (considering common variations)
 */
function drugsMatch(drug1: string, drug2: string): boolean {
  const normalized1 = normalizeDrugName(drug1);
  const normalized2 = normalizeDrugName(drug2);

  // Exact match
  if (normalized1 === normalized2) return true;

  // One contains the other (for brand vs generic names)
  if (normalized1.includes(normalized2) || normalized2.includes(normalized1))
    return true;

  return false;
}

/**
 * Find interactions between a new drug and existing drugs
 */
export function findInteractions(
  existingDrugs: string[],
  newDrug: string
): InteractionRule[] {
  const interactions: InteractionRule[] = [];

  for (const rule of INTERACTION_DATABASE) {
    // Check if new drug matches drug1 in the rule
    const newDrugMatchesDrug1 = rule.drug1.some((d) => drugsMatch(d, newDrug));
    const newDrugMatchesDrug2 = rule.drug2.some((d) => drugsMatch(d, newDrug));

    if (newDrugMatchesDrug1) {
      // Check if any existing drug matches drug2
      for (const existingDrug of existingDrugs) {
        if (rule.drug2.some((d) => drugsMatch(d, existingDrug))) {
          interactions.push({
            ...rule,
            drug1: [newDrug],
            drug2: [existingDrug],
          });
        }
      }
    } else if (newDrugMatchesDrug2) {
      // Check if any existing drug matches drug1
      for (const existingDrug of existingDrugs) {
        if (rule.drug1.some((d) => drugsMatch(d, existingDrug))) {
          interactions.push({
            ...rule,
            drug1: [existingDrug],
            drug2: [newDrug],
          });
        }
      }
    }
  }

  // Remove duplicates
  const uniqueInteractions = interactions.filter(
    (interaction, index, self) =>
      index ===
      self.findIndex(
        (t) =>
          t.description === interaction.description &&
          t.severity === interaction.severity
      )
  );

  return uniqueInteractions;
}

/**
 * Get interaction statistics
 */
export function getInteractionStats(interactions: InteractionRule[]) {
  return {
    total: interactions.length,
    critical: interactions.filter((i) => i.severity === "critical").length,
    moderate: interactions.filter((i) => i.severity === "moderate").length,
    mild: interactions.filter((i) => i.severity === "mild").length,
  };
}
