import { describe, expect, it } from 'vitest';
import { calculateTreasuryRoi, formatUsd } from '../src/modules/roi-calculator.js';

describe('calculateTreasuryRoi', () => {
  it('computes default benchmark math accurately', () => {
    const result = calculateTreasuryRoi({
      idleCash: 2_500_000,
      monthlyFx: 250_000,
      teamSize: 45,
    });

    // 2.5M * (4.85% - 0.45%) = 110,000
    expect(result.yieldGain).toBe(110_000);
    // 250k * 12 * 0.65% = 19,500
    expect(result.fxSavings).toBe(19_500);
    expect(result.totalAnnualBenefit).toBe(129_500);
    expect(result.leadTier).toBe('SMB');
    expect(result.formatted.totalAnnualBenefit).toBe('$129,500');
  });

  it('clamps negative and non-numeric inputs safely to zero', () => {
    const result = calculateTreasuryRoi({
      idleCash: -500_000,
      monthlyFx: Number.NaN,
      teamSize: -10,
    });

    expect(result.idleCash).toBe(0);
    expect(result.monthlyFx).toBe(0);
    expect(result.teamSize).toBe(1);
    expect(result.totalAnnualBenefit).toBe(0);
    expect(result.leadTier).toBe('SMB');
  });

  it('routes Enterprise tier when headcount >= 50 or idle cash >= $5M', () => {
    const byHeadcount = calculateTreasuryRoi({
      idleCash: 500_000,
      monthlyFx: 0,
      teamSize: 50,
    });
    expect(byHeadcount.leadTier).toBe('Enterprise');

    const byCash = calculateTreasuryRoi({
      idleCash: 5_000_000,
      monthlyFx: 0,
      teamSize: 12,
    });
    expect(byCash.leadTier).toBe('Enterprise');

    const smb = calculateTreasuryRoi({
      idleCash: 4_999_999,
      monthlyFx: 0,
      teamSize: 49,
    });
    expect(smb.leadTier).toBe('SMB');
  });

  it('formats USD without decimals', () => {
    expect(formatUsd(123456.78)).toBe('$123,457');
    expect(formatUsd(Number.NaN)).toBe('$0');
  });
});
