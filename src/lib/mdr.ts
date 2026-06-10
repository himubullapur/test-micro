import type { SensitivityInterpretation } from '../types';

export type MdrClassification = 'None' | 'MDR' | 'XDR' | 'PDR';

export interface MdrAntibioticClass {
  name: string;
  antibiotics: string[];
  isMdrComponent: boolean;
}

export const MDR_ANTIBIOTIC_CLASSES: MdrAntibioticClass[] = [
  { name: 'Aminoglycosides', antibiotics: ['Amikacin', 'Gentamicin', 'Tobramycin'], isMdrComponent: true },
  { name: 'Carbapenems', antibiotics: ['Imipenem', 'Meropenem', 'Ertapenem', 'Doripenem'], isMdrComponent: true },
  { name: 'Fluoroquinolones', antibiotics: ['Ciprofloxacin', 'Levofloxacin', 'Moxifloxacin'], isMdrComponent: true },
  { name: 'Folate pathway inhibitors', antibiotics: ['Trimethoprim-Sulfamethoxazole'], isMdrComponent: true },
  { name: 'Cephalosporins', antibiotics: ['Ceftriaxone', 'Ceftazidime', 'Cefepime', 'Cefotaxime'], isMdrComponent: true },
  { name: 'Penicillins', antibiotics: ['Ampicillin', 'Amoxicillin-Clavulanate', 'Piperacillin-Tazobactam'], isMdrComponent: true },
  { name: 'Polymyxins', antibiotics: ['Colistin', 'Polymyxin B'], isMdrComponent: true },
  { name: 'Tigecycline', antibiotics: ['Tigecycline'], isMdrComponent: true },
];

export interface SensitivityEntry {
  antibioticName: string;
  interpretation: SensitivityInterpretation;
}

export function getResistantClasses(results: SensitivityEntry[]): string[] {
  const resistantAntibiotics = new Set(
    results.filter((r) => r.interpretation === 'R').map((r) => r.antibioticName)
  );

  return MDR_ANTIBIOTIC_CLASSES.filter((cls) =>
    cls.isMdrComponent && cls.antibiotics.some((ab) => resistantAntibiotics.has(ab))
  ).map((cls) => cls.name);
}

export function classifyMdr(results: SensitivityEntry[]): MdrClassification {
  const resistantClasses = getResistantClasses(results);
  const mdrComponentClasses = MDR_ANTIBIOTIC_CLASSES.filter((c) => c.isMdrComponent);

  const resistantMdrCount = mdrComponentClasses.filter((cls) =>
    resistantClasses.includes(cls.name)
  ).length;

  if (resistantMdrCount === 0) return 'None';
  if (resistantMdrCount >= 3) {
    const allMdrResistant = mdrComponentClasses.every((cls) =>
      resistantClasses.includes(cls.name)
    );
    if (allMdrResistant) return 'PDR';

    const nonCarbapenemClasses = mdrComponentClasses.filter((c) => c.name !== 'Carbapenems');
    const allNonCarbapenemResistant = nonCarbapenemClasses.every((cls) =>
      resistantClasses.includes(cls.name)
    );
    if (allNonCarbapenemResistant) return 'XDR';

    return 'MDR';
  }

  return 'None';
}

export function getMdrDescription(classification: MdrClassification): string {
  const descriptions: Record<MdrClassification, string> = {
    None: 'No multidrug resistance detected',
    MDR: 'Multidrug-resistant: non-susceptible to ≥1 agent in ≥3 antimicrobial categories',
    XDR: 'Extensively drug-resistant: non-susceptible to all but ≤2 categories',
    PDR: 'Pan drug-resistant: non-susceptible to all antimicrobial agents tested',
  };
  return descriptions[classification];
}

export function getMdrColor(classification: MdrClassification): string {
  const colors: Record<MdrClassification, string> = {
    None: 'text-green-700 bg-green-100',
    MDR: 'text-orange-700 bg-orange-100',
    XDR: 'text-red-700 bg-red-100',
    PDR: 'text-purple-700 bg-purple-100',
  };
  return colors[classification];
}
