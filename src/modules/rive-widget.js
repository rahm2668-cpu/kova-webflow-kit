/**
 * Interactive Card Governance widget:
 * - Immediate accessible DOM/SVG state-machine fallback.
 * - Optional dynamic `@rive-app/canvas` upgrade when `riveSrc` / `data-rive-src` is supplied.
 */

import { formatUsd } from './roi-calculator.js';

export function initRiveWidget({ root = document, riveSrc = '', onTrack = () => {} } = {}) {
  const widget = root.querySelector('[data-kova-rive]');
  if (!widget) return null;

  const viewport = widget.querySelector('[data-rive-viewport]');
  const canvas = widget.querySelector('[data-rive-canvas]');
  const cardSim = widget.querySelector('[data-card-sim]');
  const statusPill = widget.querySelector('[data-card-status-pill]');
  const limitDisplay = widget.querySelector('[data-card-limit-display]');
  const hedgeDisplay = widget.querySelector('[data-card-hedge-display]');
  const statusLog = widget.querySelector('[data-card-status-log]');

  const freezeBtn = widget.querySelector('[data-control-freeze]');
  const limitInput = widget.querySelector('[data-control-limit]');
  const limitValue = widget.querySelector('[data-control-limit-value]');
  const hedgeBtn = widget.querySelector('[data-control-hedge]');

  const state = {
    frozen: false,
    limit: Number(limitInput?.value || 75000),
    fxHedge: true,
  };

  let riveInputs = {};

  function syncRiveInputs() {
    if (riveInputs.isFrozen) riveInputs.isFrozen.value = state.frozen;
    if (riveInputs.spendLimit) riveInputs.spendLimit.value = state.limit;
    if (riveInputs.fxHedge) riveInputs.fxHedge.value = state.fxHedge;
  }

  function render() {
    if (cardSim) cardSim.classList.toggle('is-frozen', state.frozen);
    if (statusPill) statusPill.textContent = state.frozen ? 'Frozen' : 'Active';
    if (limitDisplay) limitDisplay.textContent = formatUsd(state.limit);
    if (limitValue) limitValue.textContent = formatUsd(state.limit);
    if (hedgeDisplay) hedgeDisplay.textContent = state.fxHedge ? 'Enabled' : 'Manual';

    if (freezeBtn) freezeBtn.setAttribute('aria-pressed', String(state.frozen));
    if (hedgeBtn) hedgeBtn.setAttribute('aria-pressed', String(state.fxHedge));

    if (statusLog) {
      statusLog.textContent = `Policy updated: card ${state.frozen ? 'frozen' : 'active'}, ${formatUsd(state.limit)} limit, FX auto-hedge ${state.fxHedge ? 'enabled' : 'manual'}.`;
    }

    syncRiveInputs();
  }

  if (freezeBtn) {
    freezeBtn.addEventListener('click', () => {
      state.frozen = !state.frozen;
      render();
      onTrack('card_control_changed', { control: 'freeze', value: state.frozen });
    });
  }

  if (limitInput) {
    limitInput.addEventListener('input', () => {
      state.limit = Number(limitInput.value);
      render();
    });
    limitInput.addEventListener('change', () => {
      onTrack('card_control_changed', { control: 'spend_limit', value: state.limit });
    });
  }

  if (hedgeBtn) {
    hedgeBtn.addEventListener('click', () => {
      state.fxHedge = !state.fxHedge;
      render();
      onTrack('card_control_changed', { control: 'fx_hedge', value: state.fxHedge });
    });
  }

  render();

  const resolvedRiveSrc = riveSrc || widget.getAttribute('data-rive-src') || '';
  if (resolvedRiveSrc && canvas && viewport) {
    import('@rive-app/canvas')
      .then(({ Rive }) => {
        const instance = new Rive({
          src: resolvedRiveSrc,
          canvas,
          stateMachines: 'CardGovernance',
          autoplay: true,
          onLoad: () => {
            viewport.classList.add('has-rive');
            const inputs = instance.stateMachineInputs('CardGovernance') || [];
            riveInputs = Object.fromEntries(inputs.map((inp) => [inp.name, inp]));
            syncRiveInputs();
          },
          onLoadError: () => {
            viewport.classList.remove('has-rive');
          },
        });
      })
      .catch(() => {
        viewport.classList.remove('has-rive');
      });
  }

  return { state };
}
