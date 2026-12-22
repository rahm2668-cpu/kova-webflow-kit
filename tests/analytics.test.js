import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  applyHeroExperiment,
  getStoredUtmParams,
  parseUtmParams,
  persistUtmParams,
  resolveHeroVariant,
  trackEvent,
} from '../src/modules/analytics.js';

function createMemoryStorage() {
  const store = new Map();
  return {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v)),
    clear: () => store.clear(),
  };
}

describe('analytics module', () => {
  beforeEach(() => {
    window.dataLayer = [];
    delete window.posthog;
  });

  it('parses and persists UTM attribution parameters cleanly', () => {
    const storage = createMemoryStorage();
    const parsed = parseUtmParams(
      '?utm_source=linkedin&utm_medium=paid&utm_campaign=q4_launch&ignored=1',
      'https://linkedin.com'
    );
    expect(parsed).toEqual({
      utm_source: 'linkedin',
      utm_medium: 'paid',
      utm_campaign: 'q4_launch',
      referrer: 'https://linkedin.com',
    });

    persistUtmParams('?utm_source=linkedin&utm_campaign=q4_launch', 'https://linkedin.com', storage);
    const merged = persistUtmParams('?utm_content=hero_v2', '', storage);
    expect(merged.utm_source).toBe('linkedin');
    expect(merged.utm_content).toBe('hero_v2');
    expect(getStoredUtmParams(storage)).toEqual(merged);
  });

  it('resolves hero variant using QA override before PostHog flag', () => {
    const posthog = { getFeatureFlag: vi.fn(() => 'control') };

    expect(
      resolveHeroVariant({ search: '?kova_variant=variant', posthog, flagKey: 'hero-value-prop-v1' })
    ).toBe('variant');
    expect(posthog.getFeatureFlag).not.toHaveBeenCalled();

    expect(resolveHeroVariant({ search: '', posthog, flagKey: 'hero-value-prop-v1' })).toBe(
      'control'
    );
    expect(posthog.getFeatureFlag).toHaveBeenCalledWith('hero-value-prop-v1');

    posthog.getFeatureFlag.mockReturnValue('variant');
    expect(resolveHeroVariant({ search: '', posthog, flagKey: 'hero-value-prop-v1' })).toBe(
      'variant'
    );

    expect(resolveHeroVariant({ search: '', posthog: null })).toBe('control');
  });

  it('applies hero experiment copy to DOM cleanly', () => {
    document.body.innerHTML = `
      <section data-kova-ab="hero">
        <h1 data-kova-ab-headline>Old</h1>
        <p data-kova-ab-subcopy>Old sub</p>
        <a data-kova-ab-cta>Old cta</a>
      </section>
    `;

    applyHeroExperiment(document, 'variant');
    const hero = document.querySelector('[data-kova-ab="hero"]');
    expect(hero.getAttribute('data-kova-ab-variant')).toBe('variant');
    expect(document.querySelector('[data-kova-ab-headline]').textContent).toContain('4.85%');
    expect(document.querySelector('[data-kova-ab-cta]').textContent).toBe('Calculate & book review');
  });

  it('mirrors events to both dataLayer and PostHog', () => {
    const capture = vi.fn();
    const fakeWindow = { dataLayer: [], posthog: { capture } };

    trackEvent('pricing_billing_toggle', { billing_cycle: 'annual' }, { window: fakeWindow });

    expect(fakeWindow.dataLayer).toHaveLength(1);
    expect(fakeWindow.dataLayer[0].event).toBe('pricing_billing_toggle');
    expect(fakeWindow.dataLayer[0].billing_cycle).toBe('annual');
    expect(capture).toHaveBeenCalledWith('pricing_billing_toggle', { billing_cycle: 'annual' });
  });
});
