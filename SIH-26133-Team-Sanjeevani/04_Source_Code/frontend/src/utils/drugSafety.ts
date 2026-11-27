import { Patient, Vitals, DrugInteractionWarning } from '../types';

export interface DrugMetadata {
  id: string;
  name: string;
  genericName: string;
  category: string;
  allergyGroup?: string;
  pregnancyRisk: 'Safe' | 'Caution' | 'Contraindicated';
  contraindicatedConditions?: string[];
  safeAlternatives?: string[];
}

export const ESSENTIAL_DRUGS_DB: Record<string, DrugMetadata> = {
  'Paracetamol 500mg': {
    id: 'd-pcm',
    name: 'Paracetamol 500mg',
    genericName: 'Acetaminophen',
    category: 'Analgesics / Antipyretics',
    pregnancyRisk: 'Safe',
    contraindicatedConditions: ['Severe Liver Disease', 'Hepatic Cirrhosis'],
    safeAlternatives: ['Ibuprofen 400mg (if not 3rd trimester)']
  },
  'Amoxicillin 500mg': {
    id: 'd-amox',
    name: 'Amoxicillin 500mg',
    genericName: 'Amoxicillin',
    category: 'Antibiotics (Beta-lactam)',
    allergyGroup: 'penicillin',
    pregnancyRisk: 'Safe',
    safeAlternatives: ['Azithromycin 500mg', 'Erythromycin 500mg']
  },
  'Azithromycin 500mg': {
    id: 'd-azith',
    name: 'Azithromycin 500mg',
    genericName: 'Azithromycin',
    category: 'Antibiotics (Macrolide)',
    pregnancyRisk: 'Safe',
    contraindicatedConditions: ['Severe Hepatic Impairment', 'Prolonged QT Interval'],
    safeAlternatives: ['Cefixime 200mg', 'Amoxicillin 500mg']
  },
  'Ciprofloxacin 500mg': {
    id: 'd-cipro',
    name: 'Ciprofloxacin 500mg',
    genericName: 'Ciprofloxacin',
    category: 'Antibiotics (Fluoroquinolone)',
    pregnancyRisk: 'Contraindicated',
    contraindicatedConditions: ['Pregnancy', 'Pediatric under 18', 'Myasthenia Gravis'],
    safeAlternatives: ['Cefixime 200mg', 'Amoxicillin-Clavulanate']
  },
  'Metformin 500mg': {
    id: 'd-met',
    name: 'Metformin 500mg',
    genericName: 'Metformin Hydrochloride',
    category: 'Antidiabetic (Biguanide)',
    pregnancyRisk: 'Caution',
    contraindicatedConditions: ['Severe Renal Failure (eGFR < 30)', 'Severe Dehydration', 'Heart Failure'],
    safeAlternatives: ['Insulin (Human NPH/Regular)', 'Teneligliptin 20mg']
  },
  'Amlodipine 5mg': {
    id: 'd-amlo',
    name: 'Amlodipine 5mg',
    genericName: 'Amlodipine Besylate',
    category: 'Antihypertensive (CCB)',
    pregnancyRisk: 'Caution',
    contraindicatedConditions: ['Severe Hypotension', 'Cardiogenic Shock'],
    safeAlternatives: ['Labetalol 100mg (Safe in pregnancy)', 'Methyldopa 250mg']
  },
  'Enalapril 5mg': {
    id: 'd-ena',
    name: 'Enalapril 5mg',
    genericName: 'Enalapril Maleate',
    category: 'Antihypertensive (ACE Inhibitor)',
    pregnancyRisk: 'Contraindicated',
    contraindicatedConditions: ['Pregnancy (Fetotoxicity)', 'Bilateral Renal Artery Stenosis', 'History of Angioedema'],
    safeAlternatives: ['Labetalol 100mg', 'Methyldopa 250mg', 'Amlodipine 5mg']
  },
  'Aspirin 75mg (Ecosprin)': {
    id: 'd-asp',
    name: 'Aspirin 75mg (Ecosprin)',
    genericName: 'Acetylsalicylic Acid',
    category: 'Antiplatelet / NSAID',
    allergyGroup: 'nsaid',
    pregnancyRisk: 'Caution',
    contraindicatedConditions: ['Active Peptic Ulcer', 'Bleeding Diathesis', 'Severe Thrombocytopenia'],
    safeAlternatives: ['Clopidogrel 75mg']
  },
  'Warfarin 2mg': {
    id: 'd-warf',
    name: 'Warfarin 2mg',
    genericName: 'Warfarin Sodium',
    category: 'Oral Anticoagulant',
    pregnancyRisk: 'Contraindicated',
    contraindicatedConditions: ['Pregnancy (Teratogenic)', 'Active Internal Bleeding', 'Severe Malignant Hypertension'],
    safeAlternatives: ['Low Molecular Weight Heparin (Enoxaparin)']
  },
  'Iron & Folic Acid (IFA) Tablets': {
    id: 'd-ifa',
    name: 'Iron & Folic Acid (IFA) Tablets',
    genericName: 'Ferrous Sulfate + Folic Acid',
    category: 'Maternal & Anemia Care',
    pregnancyRisk: 'Safe',
    contraindicatedConditions: ['Hemochromatosis', 'Thalassemia Major (Iron overload)']
  },
  'ORS Packets (WHO Formula)': {
    id: 'd-ors',
    name: 'ORS Packets (WHO Formula)',
    genericName: 'Oral Rehydration Salts',
    category: 'Electrolyte Rehydration',
    pregnancyRisk: 'Safe'
  },
  'Salbutamol Inhaler (100mcg)': {
    id: 'd-salb',
    name: 'Salbutamol Inhaler (100mcg)',
    genericName: 'Salbutamol / Albuterol',
    category: 'Respiratory (Beta-2 Agonist)',
    pregnancyRisk: 'Safe',
    contraindicatedConditions: ['Severe Tachyarrhythmia']
  },
  'Propranolol 40mg': {
    id: 'd-prop',
    name: 'Propranolol 40mg',
    genericName: 'Propranolol',
    category: 'Antihypertensive (Non-selective Beta-blocker)',
    pregnancyRisk: 'Caution',
    contraindicatedConditions: ['Bronchial Asthma', 'COPD', 'Bradycardia < 50 bpm'],
    safeAlternatives: ['Amlodipine 5mg', 'Metoprolol Succinate']
  },
  'Spironolactone 25mg': {
    id: 'd-spiro',
    name: 'Spironolactone 25mg',
    genericName: 'Spironolactone',
    category: 'Potassium-Sparing Diuretic',
    pregnancyRisk: 'Caution',
    contraindicatedConditions: ['Severe Hyperkalemia (K > 5.0)', 'Acute Renal Insufficiency']
  }
};

interface InteractionRule {
  drugA: string;
  drugB: string;
  severity: 'critical' | 'moderate' | 'info';
  title: string;
  description: string;
  recommendation: string;
}

const DRUG_INTERACTIONS: InteractionRule[] = [
  {
    drugA: 'Aspirin',
    drugB: 'Warfarin',
    severity: 'critical',
    title: 'Severe Bleeding Hazard (Antiplatelet + Anticoagulant Synergism)',
    description: 'Combining Aspirin and Warfarin dramatically escalates major hemorrhage and gastrointestinal bleeding by inhibiting both platelet aggregation and vitamin K-dependent clotting cascade.',
    recommendation: 'Avoid combination unless specifically protocolized by a cardiologist. Monitor INR closely or use monotherapy with gastroprotection (PPI).'
  },
  {
    drugA: 'Enalapril',
    drugB: 'Spironolactone',
    severity: 'critical',
    title: 'Severe Hyperkalemia Risk (Cardiac Arrhythmia Warning)',
    description: 'ACE inhibitor (Enalapril) combined with potassium-sparing diuretic (Spironolactone) causes severe retention of serum potassium (K+ > 6.0 mEq/L), precipitating fatal cardiac arrhythmias.',
    recommendation: 'Check baseline serum electrolytes. If essential for heart failure, reduce doses and mandate weekly potassium monitoring.'
  },
  {
    drugA: 'Ciprofloxacin',
    drugB: 'Iron & Folic Acid',
    severity: 'moderate',
    title: 'Chelation Complexation (Reduced Antibiotic Absorption)',
    description: 'Divalent and trivalent iron cations in Iron & Folic Acid bind to Ciprofloxacin, forming insoluble chelate complexes and decreasing antibiotic absorption by up to 70%.',
    recommendation: 'Space administration: Take Ciprofloxacin at least 2 hours before or 4 hours after taking Iron tablets.'
  },
  {
    drugA: 'Propranolol',
    drugB: 'Salbutamol',
    severity: 'critical',
    title: 'Pharmacological Antagonism & Bronchospasm',
    description: 'Non-selective beta-blocker (Propranolol) directly blocks Beta-2 receptors in the lungs, cancelling out Salbutamol bronchodilation and triggering severe asthmatic bronchospasm.',
    recommendation: 'Do NOT prescribe Propranolol to patients with asthma/COPD on Salbutamol. Switch to cardioselective beta-1 blocker or calcium channel blocker (Amlodipine).'
  },
  {
    drugA: 'Metformin',
    drugB: 'Enalapril',
    severity: 'moderate',
    title: 'Renal Hemodynamic Caution',
    description: 'Concomitant administration during acute dehydrating illness can accelerate renal impairment and elevate risk of Metformin-associated lactic acidosis.',
    recommendation: 'Ensure adequate hydration. Suspend Metformin temporarily if patient exhibits severe diarrhea, vomiting, or acute kidney injury.'
  }
];

export function checkDrugSafety(
  prescribedMeds: string[],
  patient?: Patient | null,
  vitals?: Vitals,
  isPregnantOverride?: boolean
): DrugInteractionWarning[] {
  const warnings: DrugInteractionWarning[] = [];
  if (!prescribedMeds || prescribedMeds.length === 0) return warnings;

  const normalizedPrescriptions = prescribedMeds.map(m => m.trim().toLowerCase());

  // 1. Check Allergies
  if (patient && patient.allergies && patient.allergies.length > 0) {
    const patientAllergies = patient.allergies.map(a => a.toLowerCase().trim()).filter(a => a !== 'none');

    normalizedPrescriptions.forEach(med => {
      // Check Penicillin allergy
      if (patientAllergies.some(a => a.includes('penicillin') || a.includes('beta-lactam'))) {
        if (med.includes('amoxicillin') || med.includes('ampicillin') || med.includes('augmentin') || med.includes('penicillin')) {
          warnings.push({
            type: 'allergy',
            severity: 'critical',
            title: `CRITICAL ALLERGY ALERT: Penicillin Anaphylaxis Risk`,
            description: `Patient ${patient.name} has a recorded allergy to Penicillin. Prescribing ${med} carries a severe danger of allergic reaction, hives, or fatal anaphylactic shock.`,
            recommendation: 'Discontinue immediately. Prescribe safe non-beta-lactam alternative: Azithromycin 500mg, Erythromycin, or Ciprofloxacin.',
            interactingItems: [med, 'Documented Allergy: Penicillin']
          });
        }
      }

      // Check NSAID / Aspirin allergy
      if (patientAllergies.some(a => a.includes('nsaid') || a.includes('aspirin'))) {
        if (med.includes('aspirin') || med.includes('ibuprofen') || med.includes('diclofenac')) {
          warnings.push({
            type: 'allergy',
            severity: 'critical',
            title: `ALLERGY WARNING: NSAID Hypersensitivity`,
            description: `Patient ${patient.name} has recorded hypersensitivity to NSAIDs/Aspirin. Prescribing ${med} can induce severe bronchospasm or angioedema.`,
            recommendation: 'Use Paracetamol (Acetaminophen) for analgesia and antipyresis.',
            interactingItems: [med, 'Documented Allergy: NSAID']
          });
        }
      }

      // Check Sulfa allergy
      if (patientAllergies.some(a => a.includes('sulfa') || a.includes('sulfonamide'))) {
        if (med.includes('cotrimoxazole') || med.includes('bactrim') || med.includes('sulfamethoxazole')) {
          warnings.push({
            type: 'allergy',
            severity: 'critical',
            title: `ALLERGY WARNING: Sulfonamide Hypersensitivity`,
            description: `Patient has documented allergy to Sulfa drugs. Severe cutaneous adverse reaction (Stevens-Johnson syndrome) risk.`,
            recommendation: 'Use alternative non-sulfonamide antibiotic according to sensitivity.',
            interactingItems: [med, 'Documented Allergy: Sulfa']
          });
        }
      }
    });
  }

  // 2. Check Drug-Drug Interactions
  for (let i = 0; i < normalizedPrescriptions.length; i++) {
    for (let j = i + 1; j < normalizedPrescriptions.length; j++) {
      const medA = normalizedPrescriptions[i];
      const medB = normalizedPrescriptions[j];

      DRUG_INTERACTIONS.forEach(rule => {
        const matchForward = medA.includes(rule.drugA.toLowerCase()) && medB.includes(rule.drugB.toLowerCase());
        const matchBackward = medB.includes(rule.drugA.toLowerCase()) && medA.includes(rule.drugB.toLowerCase());

        if (matchForward || matchBackward) {
          warnings.push({
            type: 'drug-drug',
            severity: rule.severity,
            title: rule.title,
            description: rule.description,
            recommendation: rule.recommendation,
            interactingItems: [rule.drugA, rule.drugB]
          });
        }
      });
    }
  }

  // 3. Check Pregnancy Contraindications
  const isPregnant = isPregnantOverride ||
    (patient?.chronicConditions && patient.chronicConditions.some(c => c.toLowerCase().includes('pregnant') || c.toLowerCase().includes('anc') || c.toLowerCase().includes('gestational'))) ||
    false;

  if (isPregnant) {
    normalizedPrescriptions.forEach(med => {
      // ACE inhibitors (Enalapril)
      if (med.includes('enalapril') || med.includes('ramipril') || med.includes('losartan') || med.includes('telmisartan')) {
        warnings.push({
          type: 'pregnancy',
          severity: 'critical',
          title: `TERATOGENIC DANGER: ACE-Inhibitor Contraindicated in Pregnancy`,
          description: `ACE inhibitors like ${med} cause severe fetopathy, renal dysgenesis, oligohydramnios, and neonatal skull hypoplasia.`,
          recommendation: 'IMMEDIATELY switch to guideline-recommended pregnancy antihypertensives: Labetalol (100mg PO BID) or Alpha-methyldopa.',
          interactingItems: [med, 'Condition: Pregnancy / ANC']
        });
      }

      // Fluoroquinolones (Ciprofloxacin)
      if (med.includes('ciprofloxacin') || med.includes('levofloxacin') || med.includes('norfloxacin')) {
        warnings.push({
          type: 'pregnancy',
          severity: 'moderate',
          title: `PREGNANCY CAUTION: Fluoroquinolone Arthropathy Risk`,
          description: `Fluoroquinolones may cause cartilage erosion and arthropathy in developing fetal weight-bearing joints.`,
          recommendation: 'Substitute with pregnancy-safe antibiotics: Amoxicillin or Cephalosporins (Cefixime/Ceftriaxone).',
          interactingItems: [med, 'Condition: Pregnancy']
        });
      }

      // Warfarin
      if (med.includes('warfarin')) {
        warnings.push({
          type: 'pregnancy',
          severity: 'critical',
          title: `TERATOGENIC DANGER: Fetal Warfarin Syndrome`,
          description: `Warfarin crosses the placenta causing chondrodysplasia punctata, microcephaly, and fetal hemorrhage.`,
          recommendation: 'Replace immediately with therapeutic Low Molecular Weight Heparin (Enoxaparin).',
          interactingItems: [med, 'Condition: Pregnancy']
        });
      }
    });
  }

  // 4. Check Chronic Condition Conflicts
  if (patient && patient.chronicConditions) {
    const conditions = patient.chronicConditions.map(c => c.toLowerCase());

    normalizedPrescriptions.forEach(med => {
      // Asthma + Beta blocker
      if (conditions.some(c => c.includes('asthma') || c.includes('copd'))) {
        if (med.includes('propranolol') || med.includes('atenolol')) {
          warnings.push({
            type: 'chronic-condition',
            severity: 'critical',
            title: `CONTRAINDICATION: Beta-Blocker in Asthmatic Patient`,
            description: `Patient has diagnosed Asthma/Respiratory illness. Prescribing ${med} triggers acute bronchospasm.`,
            recommendation: 'Use Calcium Channel Blockers (Amlodipine) or ARBs instead.',
            interactingItems: [med, 'Condition: Asthma']
          });
        }
      }

      // Diabetes + Metformin renal vigilance
      if (conditions.some(c => c.includes('diabetes'))) {
        if (vitals && vitals.bloodSugar && vitals.bloodSugar < 70 && (med.includes('glimepiride') || med.includes('insulin'))) {
          warnings.push({
            type: 'chronic-condition',
            severity: 'critical',
            title: `HYPOGLYCEMIA ALERT: Blood Sugar ${vitals.bloodSugar} mg/dL`,
            description: `Patient's recorded blood sugar is dangerously low (${vitals.bloodSugar} mg/dL). Prescribing insulin or sulfonylurea may trigger coma.`,
            recommendation: 'Administer oral glucose / IV 25% Dextrose before any insulin regimen.',
            interactingItems: [med, `Blood Sugar: ${vitals.bloodSugar} mg/dL`]
          });
        }
      }
    });
  }

  // 5. Vitals-driven Safety Check
  if (vitals) {
    if (vitals.bpSystolic && vitals.bpSystolic < 90) {
      normalizedPrescriptions.forEach(med => {
        if (med.includes('amlodipine') || med.includes('enalapril') || med.includes('telmisartan') || med.includes('propranolol')) {
          warnings.push({
            type: 'chronic-condition',
            severity: 'critical',
            title: `HEMODYNAMIC DANGER: Severe Hypotension (BP ${vitals.bpSystolic}/${vitals.bpDiastolic || '?'} mmHg)`,
            description: `Patient already presents with profound hypotension. Administering antihypertensives (${med}) precipitates shock.`,
            recommendation: 'Withhold antihypertensives. Administer IV Normal Saline bolus and investigate for sepsis or hypovolemia.',
            interactingItems: [med, `Systolic BP: ${vitals.bpSystolic} mmHg`]
          });
        }
      });
    }
  }

  return warnings;
}
