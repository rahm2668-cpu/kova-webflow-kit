import { initKova } from './init.js';

export { initKova };

if (typeof window !== 'undefined') {
  window.KovaKit = { init: initKova };
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => initKova(), { once: true });
  } else {
    initKova();
  }
}
