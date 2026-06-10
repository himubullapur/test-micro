export type WestgardRule =
  | '1-2s'
  | '1-3s'
  | '2-2s'
  | 'R-4s'
  | '4-1s'
  | '10x';

export interface QcDataPoint {
  observedValue: number;
  targetValue: number;
  sd: number;
  runDate: string;
}

export interface WestgardResult {
  violations: WestgardRule[];
  zScore: number;
  status: 'pass' | 'warning' | 'fail';
}

export function calculateZScore(observed: number, target: number, sd: number): number {
  if (sd === 0) return 0;
  return (observed - target) / sd;
}

export function evaluateWestgardRules(
  current: QcDataPoint,
  history: QcDataPoint[]
): WestgardResult {
  const violations: WestgardRule[] = [];
  const zScore = calculateZScore(current.observedValue, current.targetValue, current.sd);

  if (Math.abs(zScore) >= 2) violations.push('1-2s');
  if (Math.abs(zScore) >= 3) violations.push('1-3s');

  const allPoints = [...history, current];
  const zScores = allPoints.map((p) => calculateZScore(p.observedValue, p.targetValue, p.sd));

  if (zScores.length >= 2) {
    const last2 = zScores.slice(-2);
    if (last2[0] >= 2 && last2[1] >= 2) violations.push('2-2s');
    if (last2[0] <= -2 && last2[1] <= -2) violations.push('2-2s');
    if ((last2[0] >= 2 && last2[1] <= -2) || (last2[0] <= -2 && last2[1] >= 2)) {
      violations.push('R-4s');
    }
  }

  if (zScores.length >= 4) {
    const last4 = zScores.slice(-4);
    if (last4.every((z) => z >= 1)) violations.push('4-1s');
    if (last4.every((z) => z <= -1)) violations.push('4-1s');
  }

  if (zScores.length >= 10) {
    const last10 = zScores.slice(-10);
    if (last10.every((z) => z > 0) || last10.every((z) => z < 0)) violations.push('10x');
  }

  const uniqueViolations = [...new Set(violations)];
  let status: 'pass' | 'warning' | 'fail' = 'pass';

  const failRules: WestgardRule[] = ['1-3s', '2-2s', 'R-4s', '4-1s', '10x'];
  const warnRules: WestgardRule[] = ['1-2s'];

  if (uniqueViolations.some((v) => failRules.includes(v))) status = 'fail';
  else if (uniqueViolations.some((v) => warnRules.includes(v))) status = 'warning';

  return { violations: uniqueViolations, zScore, status };
}

export function calculateCV(observed: number, target: number): number {
  if (target === 0) return 0;
  return Math.abs((observed - target) / target) * 100;
}

export function getWestgardDescription(rule: WestgardRule): string {
  const descriptions: Record<WestgardRule, string> = {
    '1-2s': 'One control exceeds ±2SD (warning)',
    '1-3s': 'One control exceeds ±3SD (reject)',
    '2-2s': 'Two consecutive controls exceed same ±2SD limit',
    'R-4s': 'Range between two controls exceeds 4SD',
    '4-1s': 'Four consecutive controls exceed same ±1SD limit',
    '10x': 'Ten consecutive controls on same side of mean',
  };
  return descriptions[rule];
}

export function getQcStatusColor(status: 'pass' | 'warning' | 'fail'): string {
  const colors = {
    pass: 'text-green-700 bg-green-100',
    warning: 'text-yellow-700 bg-yellow-100',
    fail: 'text-red-700 bg-red-100',
  };
  return colors[status];
}
