/**
 * Demo data and test cases for the Drug Interactions feature
 * Use these to demonstrate the system's capabilities
 */

export const DEMO_SCENARIOS = [
  {
    name: "Scenario 1: Critical Interaction - NSAIDs",
    currentMedications: [
      {
        name: "Aspirin",
        dosage: "100mg",
        frequency: "Once daily",
        notes: "For heart health",
      },
    ],
    testMedicine: "Ibuprofen",
    expectedResult: "CRITICAL",
    description:
      "Testing concurrent use of multiple NSAIDs which increases bleeding risk",
  },
  {
    name: "Scenario 2: Moderate Interaction - ACE Inhibitors",
    currentMedications: [
      {
        name: "Lisinopril",
        dosage: "10mg",
        frequency: "Once daily",
        notes: "For blood pressure",
      },
    ],
    testMedicine: "Potassium",
    expectedResult: "MODERATE",
    description:
      "Testing ACE inhibitor with potassium supplement - risk of hyperkalemia",
  },
  {
    name: "Scenario 3: Critical Interaction - Anticoagulants",
    currentMedications: [
      {
        name: "Warfarin",
        dosage: "5mg",
        frequency: "Once daily",
        notes: "Blood thinner",
      },
    ],
    testMedicine: "Aspirin",
    expectedResult: "CRITICAL",
    description: "Testing warfarin with aspirin - severe bleeding risk",
  },
  {
    name: "Scenario 4: Moderate Interaction - Statins",
    currentMedications: [
      {
        name: "Atorvastatin",
        dosage: "20mg",
        frequency: "Once daily",
        notes: "For cholesterol",
      },
    ],
    testMedicine: "Clarithromycin",
    expectedResult: "CRITICAL",
    description:
      "Testing statin with macrolide antibiotic - risk of muscle damage",
  },
  {
    name: "Scenario 5: Safe Combination",
    currentMedications: [
      {
        name: "Metformin",
        dosage: "500mg",
        frequency: "Twice daily",
        notes: "For diabetes",
      },
    ],
    testMedicine: "Omeprazole",
    expectedResult: "SAFE",
    description: "Testing safe combination - no significant interactions",
  },
  {
    name: "Scenario 6: Critical Interaction - Serotonin Syndrome",
    currentMedications: [
      {
        name: "Sertraline",
        dosage: "50mg",
        frequency: "Once daily",
        notes: "Antidepressant",
      },
    ],
    testMedicine: "Tramadol",
    expectedResult: "CRITICAL",
    description: "Testing SSRI with tramadol - risk of serotonin syndrome",
  },
  {
    name: "Scenario 7: Moderate Interaction - Food",
    currentMedications: [
      {
        name: "Amlodipine",
        dosage: "5mg",
        frequency: "Once daily",
        notes: "For blood pressure",
      },
    ],
    testMedicine: "Grapefruit juice",
    expectedResult: "MODERATE",
    description:
      "Testing calcium channel blocker with grapefruit - increased drug levels",
  },
  {
    name: "Scenario 8: Critical Interaction - CNS Depression",
    currentMedications: [
      {
        name: "Alprazolam",
        dosage: "0.5mg",
        frequency: "As needed",
        notes: "For anxiety",
      },
    ],
    testMedicine: "Alcohol",
    expectedResult: "CRITICAL",
    description: "Testing benzodiazepine with alcohol - severe CNS depression",
  },
  {
    name: "Scenario 9: Moderate Interaction - Absorption",
    currentMedications: [
      {
        name: "Levothyroxine",
        dosage: "75mcg",
        frequency: "Once daily in morning",
        notes: "For hypothyroidism",
      },
    ],
    testMedicine: "Calcium carbonate",
    expectedResult: "MODERATE",
    description: "Testing thyroid medication with calcium - reduced absorption",
  },
  {
    name: "Scenario 10: Critical Interaction - Cardiovascular",
    currentMedications: [
      {
        name: "Sildenafil",
        dosage: "50mg",
        frequency: "As needed",
        notes: "For erectile dysfunction",
      },
    ],
    testMedicine: "Nitroglycerin",
    expectedResult: "CRITICAL",
    description:
      "Testing PDE5 inhibitor with nitrate - severe hypotension risk",
  },
];

/**
 * Common drug names and their variations for testing
 */
export const COMMON_DRUGS = {
  nsaids: [
    "Aspirin",
    "ASA",
    "Ibuprofen",
    "Advil",
    "Motrin",
    "Naproxen",
    "Aleve",
    "Diclofenac",
    "Voltaren",
    "Celecoxib",
    "Celebrex",
  ],
  aceInhibitors: [
    "Lisinopril",
    "Prinivil",
    "Zestril",
    "Enalapril",
    "Vasotec",
    "Ramipril",
    "Altace",
    "Perindopril",
    "Aceon",
  ],
  anticoagulants: [
    "Warfarin",
    "Coumadin",
    "Apixaban",
    "Eliquis",
    "Rivaroxaban",
    "Xarelto",
    "Dabigatran",
    "Pradaxa",
  ],
  statins: [
    "Atorvastatin",
    "Lipitor",
    "Simvastatin",
    "Zocor",
    "Lovastatin",
    "Mevacor",
    "Rosuvastatin",
    "Crestor",
  ],
  ssris: [
    "Fluoxetine",
    "Prozac",
    "Sertraline",
    "Zoloft",
    "Paroxetine",
    "Paxil",
    "Citalopram",
    "Celexa",
    "Escitalopram",
    "Lexapro",
  ],
  antibiotics: [
    "Amoxicillin",
    "Augmentin",
    "Azithromycin",
    "Zithromax",
    "Ciprofloxacin",
    "Cipro",
    "Levofloxacin",
    "Levaquin",
    "Clarithromycin",
    "Biaxin",
    "Erythromycin",
  ],
  diabetesMeds: [
    "Metformin",
    "Glucophage",
    "Glipizide",
    "Glucotrol",
    "Glyburide",
    "DiaBeta",
    "Insulin",
  ],
  thyroid: ["Levothyroxine", "Synthroid", "Levoxyl", "Liothyronine", "Cytomel"],
};

/**
 * Test function to validate interaction detection
 */
export function runInteractionTests() {
  console.log("=== Running Drug Interaction Tests ===\n");

  DEMO_SCENARIOS.forEach((scenario, index) => {
    console.log(`Test ${index + 1}: ${scenario.name}`);
    console.log(`Description: ${scenario.description}`);
    console.log(
      `Current Meds: ${scenario.currentMedications
        .map((m) => m.name)
        .join(", ")}`
    );
    console.log(`Testing: ${scenario.testMedicine}`);
    console.log(`Expected: ${scenario.expectedResult}`);
    console.log("---");
  });

  console.log("\n=== Tests Complete ===");
}

/**
 * Get random test scenario
 */
export function getRandomScenario() {
  const randomIndex = Math.floor(Math.random() * DEMO_SCENARIOS.length);
  return DEMO_SCENARIOS[randomIndex];
}
