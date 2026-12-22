/**
 * Runtime configuration for KOVA.
 * On paid Webflow sites, set `window.KOVA_CONFIG` before loading kova-kit.iife.js.
 */

export const DEFAULT_CONFIG = Object.freeze({
  gtmId: '',
  posthogKey: '',
  posthogHost: 'https://us.i.posthog.com',
  makeWebhookUrl: '',
  riveSrc: '',
  abFlagKey: 'hero-value-prop-v1',
  debug: false,
});

export function getKovaConfig(overrides = {}) {
  const globalConfig =
    typeof window !== 'undefined' && window.KOVA_CONFIG && typeof window.KOVA_CONFIG === 'object'
      ? window.KOVA_CONFIG
      : {};

  return {
    ...DEFAULT_CONFIG,
    ...globalConfig,
    ...overrides,
  };
}
