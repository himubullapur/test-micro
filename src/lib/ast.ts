import type { Antibiotic, AstMethod, SensitivityInterpretation } from '../types';

export interface AstInput {
  method: AstMethod;
  zoneDiameterMm?: number;
  micValue?: number;
  antibiotic: Pick<Antibiotic, 'zone_breakpoint_s' | 'zone_breakpoint_r' | 'mic_breakpoint_s' | 'mic_breakpoint_r'>;
}

export function interpretAst(input: AstInput): SensitivityInterpretation | null {
  const { method, zoneDiameterMm, micValue, antibiotic } = input;

  if (method === 'kirby_bauer' || method === 'e_test') {
    if (zoneDiameterMm == null) return null;
    const { zone_breakpoint_s: s, zone_breakpoint_r: r } = antibiotic;
    if (s == null || r == null) return null;

    if (zoneDiameterMm >= s) return 'S';
    if (zoneDiameterMm <= r) return 'R';
    return 'I';
  }

  if (method === 'mic') {
    if (micValue == null) return null;
    const { mic_breakpoint_s: s, mic_breakpoint_r: r } = antibiotic;
    if (s == null || r == null) return null;

    if (micValue <= s) return 'S';
    if (micValue >= r) return 'R';
    return 'I';
  }

  return null;
}

export function buildAntibiogram(
  results: Array<{ antibioticName: string; interpretation: SensitivityInterpretation | null }>
): Record<string, string> {
  return results.reduce<Record<string, string>>((acc, r) => {
    if (r.interpretation) acc[r.antibioticName] = r.interpretation;
    return acc;
  }, {});
}

export function formatInterpretation(interp: SensitivityInterpretation): string {
  const map: Record<SensitivityInterpretation, string> = {
    S: 'Sensitive',
    I: 'Intermediate',
    R: 'Resistant',
  };
  return map[interp];
}

export function getInterpretationColor(interp: SensitivityInterpretation): string {
  const map: Record<SensitivityInterpretation, string> = {
    S: 'text-green-700 bg-green-100',
    I: 'text-yellow-700 bg-yellow-100',
    R: 'text-red-700 bg-red-100',
  };
  return map[interp];
}
