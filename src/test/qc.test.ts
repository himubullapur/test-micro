import { describe, it, expect } from 'vitest';
import { evaluateWestgardRules, calculateZScore, calculateCV } from '../lib/qc';

describe('QC Westgard Rules', () => {
  const basePoint = { observedValue: 25, targetValue: 25, sd: 1.5, runDate: '2026-06-10' };

  describe('calculateZScore', () => {
    it('should calculate correct z-score', () => {
      expect(calculateZScore(25, 25, 1.5)).toBeCloseTo(0);
      expect(calculateZScore(28, 25, 1.5)).toBeCloseTo(2);
      expect(calculateZScore(20.5, 25, 1.5)).toBeCloseTo(-3);
    });

    it('should return 0 when SD is 0', () => {
      expect(calculateZScore(25, 25, 0)).toBe(0);
    });
  });

  describe('1-3s rule', () => {
    it('should flag 1-3s when value exceeds 3SD', () => {
      const current = { ...basePoint, observedValue: 20 };
      const result = evaluateWestgardRules(current, []);
      expect(result.violations).toContain('1-3s');
      expect(result.status).toBe('fail');
    });

    it('should pass when value is within 2SD', () => {
      const current = { ...basePoint, observedValue: 26 };
      const result = evaluateWestgardRules(current, []);
      expect(result.violations).not.toContain('1-3s');
      expect(result.status).toBe('pass');
    });
  });

  describe('1-2s rule', () => {
    it('should flag 1-2s warning when value exceeds 2SD but not 3SD', () => {
      const current = { ...basePoint, observedValue: 28.1 };
      const result = evaluateWestgardRules(current, []);
      expect(result.violations).toContain('1-2s');
      expect(result.violations).not.toContain('1-3s');
      expect(result.status).toBe('warning');
    });
  });

  describe('2-2s rule', () => {
    it('should flag 2-2s with two consecutive values exceeding 2SD same side', () => {
      const history = [
        { observedValue: 28, targetValue: 25, sd: 1.5, runDate: '2026-06-09' },
      ];
      const current = { ...basePoint, observedValue: 28.5 };
      const result = evaluateWestgardRules(current, history);
      expect(result.violations).toContain('2-2s');
      expect(result.status).toBe('fail');
    });
  });

  describe('R-4s rule', () => {
    it('should flag R-4s when range between consecutive values exceeds 4SD', () => {
      const history = [
        { observedValue: 31, targetValue: 25, sd: 1.5, runDate: '2026-06-09' },
      ];
      const current = { ...basePoint, observedValue: 19 };
      const result = evaluateWestgardRules(current, history);
      expect(result.violations).toContain('R-4s');
    });
  });

  describe('10x rule', () => {
    it('should flag 10x when 10 consecutive values on same side of mean', () => {
      const history = Array.from({ length: 9 }, (_, i) => ({
        observedValue: 25.5 + i * 0.1,
        targetValue: 25,
        sd: 1.5,
        runDate: `2026-06-0${i + 1}`,
      }));
      const current = { ...basePoint, observedValue: 26.5 };
      const result = evaluateWestgardRules(current, history);
      expect(result.violations).toContain('10x');
      expect(result.status).toBe('fail');
    });
  });

  describe('calculateCV', () => {
    it('should calculate coefficient of variation', () => {
      expect(calculateCV(26, 25)).toBeCloseTo(4);
      expect(calculateCV(25, 25)).toBe(0);
    });
  });
});
