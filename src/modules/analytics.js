/**
 * Unified analytics, UTM attribution persistence, and PostHog A/B test helper.
 * Mirrors every event cleanly to `window.dataLayer` (GTM -> GA4) and `window.posthog`.
 */

const UTM_STORAGE_KEY = 'kova_utm_params_v1';
const UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'];

export const HERO_VARIANTS = Object.freeze({
  control: {
    headline: 'Stop leaving idle treasury cash in zero-yield checking',
    subcopy:
      'KOVA sweeps surplus operating balances into US Treasury funds automatically, trims multi-currency FX spreads, and enforces live card limits across every department.',
    cta: 'Book treasury review',
  },
  variant: {
    headline: 'Turn surplus operating cash into 4.85% automated yield',
    subcopy:
      'Connect your banks and ERP in under 15 minutes. Keep payroll liquid while KOVA earns daily Treasury yield and locks lower FX spreads automatically.',
    cta: 'Calculate & book review',
  },
});

export function parseUtmParams(search = '', referrer = '') {
  const params = new URLSearchParams(search || '');
  const result = {};

  for (const key of UTM_KEYS) {
    const value = params.get(key);
    if (value && value.trim()) {
      result[key] = value.trim();
    }
  }

  if (referrer && referrer.trim()) {
    result.referrer = referrer.trim();
  }

  return result;
}

export function getStoredUtmParams(storage) {
  const targetStorage = storage ?? (typeof window !== 'undefined' ? window.sessionStorage : null);
  if (!targetStorage) return {};

  try {
    const raw = targetStorage.getItem(UTM_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function persistUtmParams(search = '', referrer = '', storage) {
  const targetStorage = storage ?? (typeof window !== 'undefined' ? window.sessionStorage : null);
  const incoming = parseUtmParams(search, referrer);
  const existing = getStoredUtmParams(targetStorage);
  const merged = { ...existing, ...incoming };

  if (targetStorage && Object.keys(merged).length > 0) {
    try {
      targetStorage.setItem(UTM_STORAGE_KEY, JSON.stringify(merged));
    } catch {
      // Ignore storage quota/privacy mode failures.
    }
  }

  return merged;
}

export function resolveHeroVariant({
  search = '',
  posthog = null,
  flagKey = 'hero-value-prop-v1',
} = {}) {
  const params = new URLSearchParams(search || '');
  const override = params.get('kova_variant');
  if (override === 'variant' || override === 'control') {
    return override;
  }

  if (posthog && typeof posthog.getFeatureFlag === 'function') {
    try {
      const flag = posthog.getFeatureFlag(flagKey);
      if (flag === 'variant' || flag === 'control') {
        return flag;
      }
    } catch {
      // Fall back safely to control if feature flag call throws.
    }
  }

  return 'control';
}

export function applyHeroExperiment(root, variantKey = 'control') {
  if (!root) return variantKey;
  const hero = root.querySelector('[data-kova-ab="hero"]');
  if (!hero) return variantKey;

  const content = HERO_VARIANTS[variantKey] || HERO_VARIANTS.control;
  const headline = hero.querySelector('[data-kova-ab-headline]');
  const subcopy = hero.querySelector('[data-kova-ab-subcopy]');
  const cta = hero.querySelector('[data-kova-ab-cta]');

  if (headline) headline.textContent = content.headline;
  if (subcopy) subcopy.textContent = content.subcopy;
  if (cta) cta.textContent = content.cta;

  hero.setAttribute('data-kova-ab-variant', variantKey);
  return variantKey;
}

export function trackEvent(eventName, properties = {}, env = {}) {
  const safeWindow = env.window ?? (typeof window !== 'undefined' ? window : null);
  const debug = Boolean(env.debug);
  const payload = {
    event: eventName,
    timestamp: new Date().toISOString(),
    ...properties,
  };

  if (safeWindow) {
    safeWindow.dataLayer = Array.isArray(safeWindow.dataLayer) ? safeWindow.dataLayer : [];
    safeWindow.dataLayer.push(payload);

    if (safeWindow.posthog && typeof safeWindow.posthog.capture === 'function') {
      safeWindow.posthog.capture(eventName, properties);
    }
  }

  if (debug && typeof console !== 'undefined' && typeof console.info === 'function') {
    console.info('[KOVA analytics]', eventName, payload);
  }

  return payload;
}

export function hydrateUtmInputs(root, utmParams = {}) {
  if (!root) return;
  const fields = root.querySelectorAll('[data-utm-field]');
  fields.forEach((input) => {
    const key = input.getAttribute('data-utm-field');
    if (key && utmParams[key]) {
      input.value = utmParams[key];
    }
  });
}

export function initAnalytics(config = {}, root = document) {
  const search = typeof window !== 'undefined' ? window.location.search : '';
  const referrer = typeof document !== 'undefined' ? document.referrer : '';
  const posthog = typeof window !== 'undefined' ? window.posthog : null;

  const utmParams = persistUtmParams(search, referrer);
  const variant = resolveHeroVariant({
    search,
    posthog,
    flagKey: config.abFlagKey,
  });

  applyHeroExperiment(root, variant);
  hydrateUtmInputs(root, utmParams);

  const onTrack = (eventName, properties = {}) =>
    trackEvent(
      eventName,
      {
        ab_variant: variant,
        ...utmParams,
        ...properties,
      },
      { debug: config.debug }
    );

  // Declarative click tracking for [data-kova-track]
  root.addEventListener('click', (event) => {
    const target = event.target instanceof Element ? event.target.closest('[data-kova-track]') : null;
    if (!target) return;
    const eventName = target.getAttribute('data-kova-track');
    if (!eventName) return;
    onTrack(eventName, {
      label: (target.textContent || '').trim().slice(0, 80),
      href: target.getAttribute('href') || undefined,
    });
  });

  onTrack('experiment_exposure', {
    flag_key: config.abFlagKey || 'hero-value-prop-v1',
    variant,
  });

  return {
    utmParams,
    variant,
    onTrack,
  };
}
