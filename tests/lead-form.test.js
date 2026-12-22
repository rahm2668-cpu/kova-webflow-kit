import { describe, expect, it, vi } from 'vitest';
import {
  buildLeadPayload,
  submitLeadPayload,
  validateStepOne,
  validateStepTwo,
} from '../src/modules/lead-form.js';

describe('lead form validation and payload assembly', () => {
  it('validates step 1 email and company size', () => {
    expect(validateStepOne({ email: '', companySize: '' }).valid).toBe(false);
    expect(validateStepOne({ email: 'not-an-email', companySize: '1-49' }).errors.email).toBeTruthy();
    expect(validateStepOne({ email: 'cfo@company.com', companySize: '50-249' })).toEqual({
      valid: true,
      errors: {},
    });
  });

  it('validates step 2 full name and role', () => {
    expect(validateStepTwo({ fullName: '', role: '' }).valid).toBe(false);
    expect(validateStepTwo({ fullName: 'Nadia Rahma', role: 'VP Finance' })).toEqual({
      valid: true,
      errors: {},
    });
  });

  it('builds structured Make.com payload with ROI snapshot and UTMs', () => {
    const payload = buildLeadPayload({
      formData: {
        email: 'CFO@Meridian.com ',
        companySize: '50-249',
        fullName: 'Nadia Rahma',
        role: 'VP Finance',
      },
      roiSnapshot: {
        idleCash: 8_400_000,
        monthlyFx: 500_000,
        teamSize: 120,
        yieldGain: 369_600,
        fxSavings: 39_000,
        totalAnnualBenefit: 408_600,
        leadTier: 'Enterprise',
      },
      utmParams: {
        utm_source: 'google',
        utm_medium: 'cpc',
        utm_campaign: 'treasury_demo',
      },
      variant: 'variant',
      pageUrl: 'https://kova-treasury.example/',
    });

    expect(payload.lead_tier).toBe('Enterprise');
    expect(payload.ab_variant).toBe('variant');
    expect(payload.contact.email).toBe('cfo@meridian.com');
    expect(payload.roi_estimate.total_annual_benefit_usd).toBe(408_600);
    expect(payload.attribution.utm_source).toBe('google');
  });

  it('supports demo mode without webhook URL and handles webhook responses/errors', async () => {
    const sample = { lead_tier: 'SMB' };

    const demoResult = await submitLeadPayload(sample, { webhookUrl: '' });
    expect(demoResult.mode).toBe('demo');
    expect(demoResult.ok).toBe(true);

    const okFetch = vi.fn(async () => ({ ok: true, status: 200 }));
    const liveResult = await submitLeadPayload(sample, {
      webhookUrl: 'https://hook.make.example/abc',
      fetchImpl: okFetch,
    });
    expect(liveResult.mode).toBe('webhook');
    expect(okFetch).toHaveBeenCalledTimes(1);

    const failFetch = vi.fn(async () => ({ ok: false, status: 500 }));
    await expect(
      submitLeadPayload(sample, {
        webhookUrl: 'https://hook.make.example/abc',
        fetchImpl: failFetch,
      })
    ).rejects.toThrow('HTTP 500');
  });
});
