import { describe, it, expect } from 'vitest';
import { classifyMdr, getResistantClasses } from '../lib/mdr';

describe('MDR Detection', () => {
  it('should return None when fewer than 3 classes are resistant', () => {
    const results = [
      { antibioticName: 'Ampicillin', interpretation: 'R' as const },
      { antibioticName: 'Ceftriaxone', interpretation: 'R' as const },
      { antibioticName: 'Gentamicin', interpretation: 'S' as const },
      { antibioticName: 'Imipenem', interpretation: 'S' as const },
    ];
    expect(classifyMdr(results)).toBe('None');
  });

  it('should classify as MDR when >= 3 antimicrobial categories are resistant', () => {
    const results = [
      { antibioticName: 'Ampicillin', interpretation: 'R' as const },
      { antibioticName: 'Ceftriaxone', interpretation: 'R' as const },
      { antibioticName: 'Ciprofloxacin', interpretation: 'R' as const },
      { antibioticName: 'Imipenem', interpretation: 'S' as const },
      { antibioticName: 'Amikacin', interpretation: 'S' as const },
    ];
    expect(classifyMdr(results)).toBe('MDR');
  });

  it('should classify Klebsiella MDR pattern correctly', () => {
    const results = [
      { antibioticName: 'Ceftriaxone', interpretation: 'R' as const },
      { antibioticName: 'Imipenem', interpretation: 'R' as const },
      { antibioticName: 'Meropenem', interpretation: 'R' as const },
      { antibioticName: 'Ciprofloxacin', interpretation: 'R' as const },
      { antibioticName: 'Amikacin', interpretation: 'R' as const },
      { antibioticName: 'Trimethoprim-Sulfamethoxazole', interpretation: 'R' as const },
    ];
    expect(classifyMdr(results)).toBe('MDR');
    const classes = getResistantClasses(results);
    expect(classes.length).toBeGreaterThanOrEqual(3);
  });

  it('should return None for fully susceptible isolate', () => {
    const results = [
      { antibioticName: 'Ceftriaxone', interpretation: 'S' as const },
      { antibioticName: 'Ciprofloxacin', interpretation: 'S' as const },
      { antibioticName: 'Gentamicin', interpretation: 'S' as const },
      { antibioticName: 'Imipenem', interpretation: 'S' as const },
    ];
    expect(classifyMdr(results)).toBe('None');
  });

  it('should identify resistant antibiotic classes', () => {
    const results = [
      { antibioticName: 'Ceftriaxone', interpretation: 'R' as const },
      { antibioticName: 'Ciprofloxacin', interpretation: 'R' as const },
    ];
    const classes = getResistantClasses(results);
    expect(classes).toContain('Cephalosporins');
    expect(classes).toContain('Fluoroquinolones');
  });
});
