import { describe, it, expect } from 'vitest';
import { interpretAst, buildAntibiogram } from '../lib/ast';

const ceftriaxone = {
  zone_breakpoint_s: 23,
  zone_breakpoint_r: 14,
  mic_breakpoint_s: 1,
  mic_breakpoint_r: 4,
};

describe('AST Interpretation', () => {
  describe('Kirby-Bauer (zone diameter)', () => {
    it('should interpret as Sensitive when zone >= breakpoint S', () => {
      expect(interpretAst({ method: 'kirby_bauer', zoneDiameterMm: 25, antibiotic: ceftriaxone })).toBe('S');
      expect(interpretAst({ method: 'kirby_bauer', zoneDiameterMm: 23, antibiotic: ceftriaxone })).toBe('S');
    });

    it('should interpret as Resistant when zone <= breakpoint R', () => {
      expect(interpretAst({ method: 'kirby_bauer', zoneDiameterMm: 10, antibiotic: ceftriaxone })).toBe('R');
      expect(interpretAst({ method: 'kirby_bauer', zoneDiameterMm: 14, antibiotic: ceftriaxone })).toBe('R');
    });

    it('should interpret as Intermediate when zone is between breakpoints', () => {
      expect(interpretAst({ method: 'kirby_bauer', zoneDiameterMm: 18, antibiotic: ceftriaxone })).toBe('I');
      expect(interpretAst({ method: 'kirby_bauer', zoneDiameterMm: 20, antibiotic: ceftriaxone })).toBe('I');
    });

    it('should return null when zone diameter is missing', () => {
      expect(interpretAst({ method: 'kirby_bauer', antibiotic: ceftriaxone })).toBeNull();
    });
  });

  describe('MIC values', () => {
    it('should interpret as Sensitive when MIC <= breakpoint S', () => {
      expect(interpretAst({ method: 'mic', micValue: 0.5, antibiotic: ceftriaxone })).toBe('S');
      expect(interpretAst({ method: 'mic', micValue: 1, antibiotic: ceftriaxone })).toBe('S');
    });

    it('should interpret as Resistant when MIC >= breakpoint R', () => {
      expect(interpretAst({ method: 'mic', micValue: 8, antibiotic: ceftriaxone })).toBe('R');
      expect(interpretAst({ method: 'mic', micValue: 4, antibiotic: ceftriaxone })).toBe('R');
    });

    it('should interpret as Intermediate when MIC is between breakpoints', () => {
      expect(interpretAst({ method: 'mic', micValue: 2, antibiotic: ceftriaxone })).toBe('I');
    });
  });

  describe('buildAntibiogram', () => {
    it('should build antibiogram from results', () => {
      const results = [
        { antibioticName: 'Ceftriaxone', interpretation: 'S' as const },
        { antibioticName: 'Ciprofloxacin', interpretation: 'R' as const },
        { antibioticName: 'Gentamicin', interpretation: 'S' as const },
      ];
      const abg = buildAntibiogram(results);
      expect(abg).toEqual({
        Ceftriaxone: 'S',
        Ciprofloxacin: 'R',
        Gentamicin: 'S',
      });
    });

    it('should skip results without interpretation', () => {
      const results = [
        { antibioticName: 'Ceftriaxone', interpretation: 'S' as const },
        { antibioticName: 'Imipenem', interpretation: null },
      ];
      const abg = buildAntibiogram(results);
      expect(Object.keys(abg)).toHaveLength(1);
    });
  });
});
