/**
 * Seed Drug Interaction Data into RAG System
 * 
 * This script populates the embeddings table with comprehensive drug interaction
 * information to enable semantic search via RAG.
 * 
 * Usage:
 *   npm run seed-interactions
 */

import { config } from 'dotenv';
import path from 'path';
config({ path: path.resolve(process.cwd(), '.env') });

import { createClient } from '@supabase/supabase-js';
import { embedMany } from 'ai';
import { nanoid } from 'nanoid';
import {
  documentEmbeddingOptions,
  getEmbeddingModel,
} from '../src/lib/ai/embedding-model';

// Initialize Supabase client
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
const supabase = createClient(supabaseUrl, supabaseKey);

// Comprehensive drug interaction knowledge base
const drugInteractionData = [
  {
    title: 'Aspirin and Ibuprofen Interaction',
    content: `Aspirin and Ibuprofen are both NSAIDs (Non-Steroidal Anti-Inflammatory Drugs). Concurrent use significantly increases the risk of gastrointestinal bleeding, ulceration, and cardiovascular events. The mechanism involves dual COX inhibition leading to increased gastric damage. Clinical recommendation: Avoid combination. Use only one NSAID at a time. If pain relief is inadequate, consult your doctor for alternative options. Monitor for signs of GI bleeding including dark stools, stomach pain, or vomiting blood.`,
    category: 'NSAIDs',
    severity: 'critical',
  },
  {
    title: 'Warfarin and Aspirin Interaction',
    content: `Warfarin is an anticoagulant and Aspirin is an NSAID with antiplatelet effects. Combined use dramatically increases bleeding risk due to additive anticoagulant effects and aspirin-induced platelet dysfunction. This is a critical interaction. Management: Use together only under close medical supervision with regular INR monitoring. Report any signs of bleeding immediately including unusual bruising, nosebleeds, blood in urine or stool. Risk factors include age over 65, history of bleeding, kidney disease.`,
    category: 'Anticoagulants',
    severity: 'critical',
  },
  {
    title: 'Lisinopril and Potassium Supplements',
    content: `Lisinopril is an ACE inhibitor that reduces potassium excretion by the kidneys. When combined with potassium supplements or potassium-sparing diuretics, this can cause hyperkalemia (dangerously high potassium levels). Symptoms of hyperkalemia include muscle weakness, irregular heartbeat, and paresthesias. Recommendation: Monitor serum potassium levels regularly. Avoid potassium-rich salt substitutes. Typical monitoring frequency is every 1-2 weeks initially, then quarterly once stable.`,
    category: 'Electrolyte Imbalance',
    severity: 'moderate',
  },
  {
    title: 'ACE Inhibitors and NSAIDs',
    content: `Lisinopril, Enalapril, and Ramipril are ACE inhibitors. NSAIDs like Ibuprofen, Naproxen, and Diclofenac may reduce the antihypertensive effect of ACE inhibitors and increase risk of kidney problems. The mechanism involves prostaglandin inhibition affecting renal blood flow. Clinical advice: Use NSAIDs sparingly and at the lowest effective dose. Monitor blood pressure and kidney function (creatinine, BUN) regularly. Alternative pain relief options include acetaminophen for mild pain.`,
    category: 'Blood Pressure',
    severity: 'moderate',
  },
  {
    title: 'Statins and Macrolide Antibiotics',
    content: `Atorvastatin, Simvastatin, and Lovastatin metabolism can be significantly inhibited by Clarithromycin and Erythromycin. This leads to dramatically increased statin blood levels, greatly raising the risk of rhabdomyolysis (severe muscle breakdown). Symptoms include severe muscle pain, weakness, dark urine, and elevated creatine kinase. Management: Temporarily stop statin during antibiotic course, or use alternative antibiotic like Azithromycin which has minimal interaction. Never exceed recommended statin dose. Evidence level: Strong.`,
    category: 'Statins',
    severity: 'critical',
  },
  {
    title: 'Statins and Grapefruit Juice',
    content: `Grapefruit and grapefruit juice contain furanocoumarins that inhibit CYP3A4 enzymes responsible for breaking down Atorvastatin, Simvastatin, and Lovastatin. This can increase statin blood levels by 3-fold or more, potentially increasing side effects including myopathy and rhabdomyolysis. The effect can last 24-72 hours. Recommendation: Avoid grapefruit and grapefruit juice completely while taking these statins. Pravastatin and Rosuvastatin are not affected and can be alternatives. One glass of grapefruit juice can affect drug levels for days.`,
    category: 'Food Interactions',
    severity: 'moderate',
  },
  {
    title: 'Metformin and Alcohol',
    content: `Metformin (Glucophage) combined with alcohol increases risk of lactic acidosis, a rare but serious condition. Alcohol also causes unpredictable blood sugar changes - it can cause both hypoglycemia and hyperglycemia. Mechanism: Alcohol inhibits gluconeogenesis and affects metformin clearance. Recommendation: Limit alcohol consumption to moderate levels (max 1 drink for women, 2 for men per day). Avoid excessive or binge drinking entirely. Monitor blood glucose more frequently if consuming alcohol. Signs of lactic acidosis include fatigue, muscle pain, difficulty breathing, dizziness.`,
    category: 'Alcohol Interactions',
    severity: 'moderate',
  },
  {
    title: 'SSRIs and Tramadol - Serotonin Syndrome Risk',
    content: `Fluoxetine, Sertraline, Paroxetine, Citalopram, and Escitalopram (SSRIs) combined with Tramadol (opioid pain medication) dramatically increases risk of serotonin syndrome. This is a potentially life-threatening condition with symptoms including confusion, agitation, rapid heart rate, high blood pressure, dilated pupils, muscle rigidity, tremor, sweating, diarrhea, and fever. Onset can be within hours. This is a critical interaction requiring immediate medical attention if symptoms develop. Management: Avoid this combination if possible. If absolutely necessary, requires very careful monitoring. Alternative pain medications include acetaminophen or non-serotonergic opioids under medical supervision.`,
    category: 'Serotonin Syndrome',
    severity: 'critical',
  },
  {
    title: 'SSRIs and NSAIDs Bleeding Risk',
    content: `Selective Serotonin Reuptake Inhibitors (Fluoxetine, Sertraline, Paroxetine, Citalopram) can impair platelet function by depleting platelet serotonin. When combined with NSAIDs (Aspirin, Ibuprofen, Naproxen), this significantly increases gastrointestinal bleeding risk by 2-4 fold. The risk is highest in first month of combined use and in elderly patients. Management: Use NSAIDs cautiously and at lowest effective dose for shortest duration. Consider gastroprotection with proton pump inhibitor (PPI) like Omeprazole. Monitor for signs of bleeding. Acetaminophen is a safer alternative for pain relief.`,
    category: 'Bleeding Risk',
    severity: 'moderate',
  },
  {
    title: 'Fluoroquinolones and Antacids',
    content: `Ciprofloxacin, Levofloxacin, and Moxifloxacin are fluoroquinolone antibiotics whose absorption is dramatically reduced by multivalent cations (minerals) including Calcium, Magnesium, Aluminum (in antacids), Iron, and Zinc supplements. The chelation in the stomach can reduce antibiotic absorption by up to 90%, making the antibiotic ineffective. Timing is critical: Take fluoroquinolones at least 2 hours before or 6 hours after supplements containing these minerals. This includes multivitamins, calcium supplements, iron supplements, and antacids like Tums or Maalox. Consider alternative times for dosing or temporary discontinuation of supplements during antibiotic course.`,
    category: 'Absorption Interference',
    severity: 'moderate',
  },
  {
    title: 'Calcium Channel Blockers and Grapefruit',
    content: `Amlodipine, Nifedipine, Diltiazem, and Verapamil are calcium channel blockers used for high blood pressure and angina. Grapefruit juice inhibits CYP3A4 enzyme, significantly increasing drug levels by 1.5-3 fold. This can cause excessive blood pressure lowering, leading to dizziness, headache, flushing, and peripheral edema (swelling). The effect persists for 24-72 hours after grapefruit consumption. Recommendation: Completely avoid grapefruit and grapefruit juice. Monitor blood pressure regularly. Report symptoms like severe dizziness or swelling. Alternative citrus fruits like oranges are safe.`,
    category: 'Food Interactions',
    severity: 'moderate',
  },
  {
    title: 'Levothyroxine and Calcium/Iron',
    content: `Levothyroxine (Synthroid) is thyroid hormone replacement. Its absorption is significantly reduced by Calcium supplements, Iron supplements, Omeprazole, Pantoprazole (PPIs), and antacids. Reduced absorption can lead to hypothyroid symptoms including fatigue, weight gain, and cold intolerance. Proper timing is essential: Take levothyroxine on empty stomach, at least 30-60 minutes before breakfast and at least 4 hours apart from calcium, iron, or antacids. Consistency in timing is crucial for stable thyroid levels. Monitor TSH levels 6-8 weeks after any dosing or timing change.`,
    category: 'Absorption Interference',
    severity: 'moderate',
  },
  {
    title: 'Benzodiazepines and Alcohol',
    content: `Alprazolam, Diazepam, Lorazepam, and Clonazepam are benzodiazepines. Combined with alcohol, both substances depress the central nervous system. This combination can cause severe sedation, respiratory depression, loss of consciousness, and potentially fatal overdose. The risk is dose-dependent and unpredictable. Even small amounts of alcohol can dangerously potentiate benzodiazepines. Absolute contraindication: NEVER combine benzodiazepines with alcohol. This combination is life-threatening and responsible for numerous emergency department visits and deaths. If alcohol dependence is present, medical supervision is required for benzodiazepine use.`,
    category: 'CNS Depression',
    severity: 'critical',
  },
  {
    title: 'Sildenafil and Nitrates',
    content: `Sildenafil (Viagra), Tadalafil (Cialis), and Vardenafil are PDE5 inhibitors for erectile dysfunction. Nitroglycerin, Isosorbide Mononitrate, and Isosorbide Dinitrate are nitrates used for angina. This combination can cause severe, potentially fatal blood pressure drop (hypotension). The mechanism involves potentiation of nitrate-induced vasodilation. This is an ABSOLUTE contraindication - never use together. The prohibition extends 24-48 hours after last ED medication dose. Inform all healthcare providers about ED medication use. In emergency situations with chest pain, you must disclose recent PDE5 inhibitor use as nitrates cannot be safely administered.`,
    category: 'Cardiovascular',
    severity: 'critical',
  },
  {
    title: 'Proton Pump Inhibitors and Clopidogrel',
    content: `Omeprazole and Esomeprazole are proton pump inhibitors (PPIs) that can significantly reduce the antiplatelet effectiveness of Clopidogrel (Plavix). The mechanism involves CYP2C19 inhibition, preventing conversion of clopidogrel to its active form. This reduces cardiovascular protection and increases risk of heart attack or stroke in patients with stents or coronary artery disease. Evidence level: Strong. Recommendation: If PPI is needed for gastric protection, prefer Pantoprazole which has minimal interaction. Monitor for cardiovascular events. Alternatives include H2-blockers like famotidine for less critical acid suppression needs.`,
    category: 'Cardiovascular',
    severity: 'moderate',
  },
  {
    title: 'MAO Inhibitors and Tyramine-Rich Foods',
    content: `Phenelzine and Tranylcypromine are MAO inhibitors used for depression. They prevent breakdown of tyramine, a naturally occurring amino acid. Consuming tyramine-rich foods while on MAOIs can cause hypertensive crisis with dangerously elevated blood pressure, potentially leading to stroke. Restricted foods include aged cheeses, cured meats, fermented foods (sauerkraut, soy sauce), draft beer, wine, overripe fruits. Symptoms of hypertensive crisis: severe headache, chest pain, rapid heartbeat, nausea, blurred vision, confusion. This is a medical emergency. Dietary restriction must be maintained for 2 weeks after stopping MAOI. Patients need detailed dietary education and written food lists.`,
    category: 'Food Interactions',
    severity: 'critical',
  },
  {
    title: 'Digoxin and Diuretics',
    content: `Digoxin is used for heart failure and atrial fibrillation. Loop diuretics (Furosemide) and thiazide diuretics (Hydrochlorothiazide) can cause electrolyte depletion, particularly potassium and magnesium. Hypokalemia (low potassium) significantly increases risk of digoxin toxicity, as digoxin and potassium compete for binding sites. Digoxin toxicity symptoms include nausea, vomiting, vision changes (yellow halos), confusion, irregular heartbeat. Management: Monitor digoxin levels, electrolytes (especially potassium and magnesium), and kidney function regularly. Potassium supplementation or potassium-sparing diuretics may be needed. Therapeutic drug monitoring is essential.`,
    category: 'Cardiovascular',
    severity: 'moderate',
  },
  {
    title: 'Lithium and NSAIDs',
    content: `Lithium is used for bipolar disorder and has a narrow therapeutic window. NSAIDs (Ibuprofen, Naproxen, Indomethacin) reduce renal lithium clearance, potentially increasing lithium levels by 30-60% and causing lithium toxicity. Symptoms of toxicity include tremor, confusion, nausea, diarrhea, muscle weakness, and in severe cases, seizures and kidney damage. Management: Avoid NSAIDs if possible; use acetaminophen for pain relief. If NSAID is necessary, monitor lithium levels weekly initially, then every 2-4 weeks. Stay well-hydrated. Aspirin and sulindac have less effect on lithium levels. Therapeutic range for lithium is narrow: 0.6-1.2 mEq/L.`,
    category: 'Drug Level Alteration',
    severity: 'moderate',
  },
  {
    title: 'Tetracycline Antibiotics and Dairy Products',
    content: `Tetracycline, Doxycycline, and Minocycline are tetracycline antibiotics. Their absorption is significantly reduced by calcium in dairy products (milk, yogurt, cheese), as well as calcium, iron, magnesium, and aluminum supplements. Calcium chelates with tetracyclines forming insoluble complexes. This can reduce antibiotic effectiveness by 50-90%. Timing: Take tetracyclines 1-2 hours before or 2-3 hours after dairy products or mineral supplements. Take with full glass of water on empty stomach when possible. Doxycycline is less affected than tetracycline but timing is still recommended. Ensure adequate antibiotic levels for effective treatment of infection.`,
    category: 'Absorption Interference',
    severity: 'moderate',
  },
  {
    title: 'Amiodarone Drug Interactions',
    content: `Amiodarone is a powerful antiarrhythmic with numerous interactions. It inhibits multiple CYP enzymes and P-glycoprotein. Key interactions: 1) Increases warfarin effect (reduce warfarin dose by 30-50%), 2) Increases digoxin levels (halve digoxin dose), 3) Prolongs QT interval - avoid other QT-prolonging drugs, 4) Increases statin levels - use lowest statin doses. Amiodarone has very long half-life (40-55 days), so interactions persist for months after discontinuation. Requires careful monitoring of INR, digoxin levels, ECG, liver function, thyroid function, and pulmonary function. Drug-drug interaction potential is very high due to multiple enzyme inhibition.`,
    category: 'Multiple Interactions',
    severity: 'critical',
  },
];

async function seedInteractions() {
  console.log('🌱 Starting drug interaction data seeding...\n');

  let successCount = 0;
  let errorCount = 0;

  for (const interaction of drugInteractionData) {
    try {
      // Create resource
      const resourceId = `drug-interaction-${nanoid()}`;
      
      const { error: resourceError } = await supabase
        .from('resources')
        .insert({
          id: resourceId,
          content: interaction.content,
          metadata: {
            title: interaction.title,
            category: interaction.category,
            severity: interaction.severity,
            type: 'drug_interaction',
          },
        });

      if (resourceError) {
        console.error(`❌ Failed to create resource for "${interaction.title}":`, resourceError.message);
        errorCount++;
        continue;
      }

      // Generate embedding
      const { embedding } = await embedMany({
        model: getEmbeddingModel(),
        values: [interaction.content],
        providerOptions: documentEmbeddingOptions,
      }).then(result => ({ embedding: result.embeddings[0] }));

      // Store embedding
      const { error: embeddingError } = await supabase
        .from('embeddings')
        .insert({
          id: `emb-${resourceId}`,
          resource_id: resourceId,
          content: interaction.content,
          embedding: embedding,
        });

      if (embeddingError) {
        console.error(`❌ Failed to create embedding for "${interaction.title}":`, embeddingError.message);
        errorCount++;
        continue;
      }

      console.log(`✅ Seeded: ${interaction.title}`);
      successCount++;

      // Rate limiting - wait a bit between API calls
      await new Promise(resolve => setTimeout(resolve, 100));
      
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      console.error(`❌ Error processing "${interaction.title}":`, message);
      errorCount++;
    }
  }

  console.log('\n📊 Seeding Summary:');
  console.log(`✅ Successfully seeded: ${successCount} interactions`);
  console.log(`❌ Failed: ${errorCount} interactions`);
  console.log(`📦 Total: ${drugInteractionData.length} interactions`);

  if (successCount === drugInteractionData.length) {
    console.log('\n🎉 All drug interactions seeded successfully!');
  } else {
    console.log('\n⚠️  Some interactions failed to seed. Check errors above.');
  }
}

// Run the seeding
seedInteractions()
  .then(() => {
    console.log('\n✨ Seeding complete!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n💥 Fatal error during seeding:', error);
    process.exit(1);
  });
