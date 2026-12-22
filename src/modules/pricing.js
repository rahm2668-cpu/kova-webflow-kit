/**
 * Pricing Monthly/Annual toggle module with dual analytics tracking.
 */

export function initPricing({ root = document, onTrack = () => {} } = {}) {
  const section = root.querySelector('[data-kova-pricing]');
  if (!section) return null;

  const buttons = Array.from(section.querySelectorAll('[data-pricing-toggle]'));
  const prices = Array.from(section.querySelectorAll('[data-price-monthly][data-price-annual]'));

  function setBillingCycle(cycle, shouldTrack = true) {
    const normalized = cycle === 'annual' ? 'annual' : 'monthly';

    buttons.forEach((btn) => {
      const isActive = btn.getAttribute('data-pricing-toggle') === normalized;
      btn.classList.toggle('is-active', isActive);
      btn.setAttribute('aria-pressed', String(isActive));
    });

    prices.forEach((el) => {
      const nextValue =
        normalized === 'annual'
          ? el.getAttribute('data-price-annual')
          : el.getAttribute('data-price-monthly');
      if (nextValue) el.textContent = nextValue;
    });

    if (shouldTrack) {
      onTrack('pricing_billing_toggle', { billing_cycle: normalized });
    }
  }

  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      setBillingCycle(btn.getAttribute('data-pricing-toggle'), true);
    });
  });

  setBillingCycle('monthly', false);
  return { setBillingCycle };
}
