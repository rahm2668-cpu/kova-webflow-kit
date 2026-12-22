/**
 * Shared KOVA progressive-enhancement initializer used by both the companion
 * app (`src/main.js`) and the standalone Webflow drop-in bundle (`src/kit-entry.js`).
 */

import { getKovaConfig } from './config.js';
import { initAnalytics } from './modules/analytics.js';
import { initHeroWebGL } from './modules/hero-webgl.js';
import { initMotion } from './modules/motion.js';
import { initRiveWidget } from './modules/rive-widget.js';
import { initRoiCalculator } from './modules/roi-calculator.js';
import { initPricing } from './modules/pricing.js';
import { initLeadForm } from './modules/lead-form.js';

export function initKova(overrides = {}) {
  if (typeof document === 'undefined') return null;

  const config = getKovaConfig(overrides);

  // Critical path: UTM attribution, PostHog A/B test resolution, click tracking
  const analytics = initAnalytics(config, document);
  const { onTrack, utmParams, variant } = analytics;

  // Immediate interactive controls
  const calculator = initRoiCalculator({ root: document, onTrack });
  const pricing = initPricing({ root: document, onTrack });
  const leadForm = initLeadForm({ root: document, config, utmParams, variant, onTrack });
  const riveWidget = initRiveWidget({ root: document, riveSrc: config.riveSrc, onTrack });

  // Non-blocking motion & lazy 3D WebGL stage
  const motion = initMotion({ root: document, onTrack });
  const heroWebGL = initHeroWebGL({ root: document });

  return {
    config,
    analytics,
    calculator,
    pricing,
    leadForm,
    riveWidget,
    motion,
    heroWebGL,
  };
}
