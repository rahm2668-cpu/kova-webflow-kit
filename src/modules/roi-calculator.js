/**
 * Pure, testable CRO ROI & FX Savings calculator engine + DOM binder.
 */

export const TREASURY_ASSUMPTIONS = Object.freeze({
  kovaYieldRate: 0.0485,
  baselineCheckingRate: 0.0045,
  fxSpreadSavingsRate: 0.0065,
  enterpriseHeadcountThreshold: 50,
  enterpriseCashThreshold: 5_000_000,
});

const usdFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
});

export function formatUsd(amount) {
  return usdFormatter.format(Number.isFinite(amount) ? amount : 0);
}

function clampNumber(value, min, max, fallback) {
  const num = Number(value);
  if (!Number.isFinite(num)) return fallback;
  return Math.min(max, Math.max(min, num));
}

export function calculateTreasuryRoi({ idleCash = 0, monthlyFx = 0, teamSize = 1 } = {}) {
  const safeIdleCash = clampNumber(idleCash, 0, 500_000_000, 0);
  const safeMonthlyFx = clampNumber(monthlyFx, 0, 100_000_000, 0);
  const safeTeamSize = Math.round(clampNumber(teamSize, 1, 50_000, 1));

  const netYieldDelta =
    TREASURY_ASSUMPTIONS.kovaYieldRate - TREASURY_ASSUMPTIONS.baselineCheckingRate;
  const yieldGain = Math.round(safeIdleCash * netYieldDelta);
  const fxSavings = Math.round(safeMonthlyFx * 12 * TREASURY_ASSUMPTIONS.fxSpreadSavingsRate);
  const totalAnnualBenefit = yieldGain + fxSavings;

  const leadTier =
    safeTeamSize >= TREASURY_ASSUMPTIONS.enterpriseHeadcountThreshold ||
    safeIdleCash >= TREASURY_ASSUMPTIONS.enterpriseCashThreshold
      ? 'Enterprise'
      : 'SMB';

  return {
    idleCash: safeIdleCash,
    monthlyFx: safeMonthlyFx,
    teamSize: safeTeamSize,
    yieldGain,
    fxSavings,
    totalAnnualBenefit,
    leadTier,
    formatted: {
      idleCash: formatUsd(safeIdleCash),
      monthlyFx: formatUsd(safeMonthlyFx),
      yieldGain: formatUsd(yieldGain),
      fxSavings: formatUsd(fxSavings),
      totalAnnualBenefit: formatUsd(totalAnnualBenefit),
    },
  };
}

export function initRoiCalculator({ root = document, onTrack = () => {} } = {}) {
  const container = root.querySelector('[data-kova-calculator]');
  if (!container) return null;

  const idleCashInput = container.querySelector('[data-calc-input="idleCash"]');
  const monthlyFxInput = container.querySelector('[data-calc-input="monthlyFx"]');
  const teamSizeInput = container.querySelector('[data-calc-input="teamSize"]');

  const idleCashDisplay = container.querySelector('[data-calc-display="idleCash"]');
  const monthlyFxDisplay = container.querySelector('[data-calc-display="monthlyFx"]');
  const teamSizeDisplay = container.querySelector('[data-calc-display="teamSize"]');

  const totalOutput = container.querySelector('[data-calc-output="total"]');
  const yieldOutput = container.querySelector('[data-calc-output="yield"]');
  const fxOutput = container.querySelector('[data-calc-output="fx"]');
  const tierOutput = container.querySelector('[data-calc-output="tier"]');
  const applyButton = container.querySelector('[data-calc-apply]');

  let debounceTimer = null;
  let latestSnapshot = null;

  function render() {
    latestSnapshot = calculateTreasuryRoi({
      idleCash: idleCashInput?.value ?? 2_500_000,
      monthlyFx: monthlyFxInput?.value ?? 250_000,
      teamSize: teamSizeInput?.value ?? 45,
    });

    if (idleCashDisplay) idleCashDisplay.textContent = latestSnapshot.formatted.idleCash;
    if (monthlyFxDisplay) monthlyFxDisplay.textContent = latestSnapshot.formatted.monthlyFx;
    if (teamSizeDisplay) teamSizeDisplay.textContent = `${latestSnapshot.teamSize} people`;

    if (totalOutput) totalOutput.textContent = latestSnapshot.formatted.totalAnnualBenefit;
    if (yieldOutput) yieldOutput.textContent = latestSnapshot.formatted.yieldGain;
    if (fxOutput) fxOutput.textContent = latestSnapshot.formatted.fxSavings;
    if (tierOutput) tierOutput.textContent = latestSnapshot.leadTier;

    return latestSnapshot;
  }

  function handleInput() {
    const snapshot = render();
    if (debounceTimer) window.clearTimeout(debounceTimer);
    debounceTimer = window.setTimeout(() => {
      onTrack('calculator_interacted', {
        idle_cash: snapshot.idleCash,
        monthly_fx: snapshot.monthlyFx,
        team_size: snapshot.teamSize,
        estimated_annual_benefit: snapshot.totalAnnualBenefit,
        lead_tier: snapshot.leadTier,
      });
    }, 350);
  }

  [idleCashInput, monthlyFxInput, teamSizeInput].forEach((input) => {
    if (input) input.addEventListener('input', handleInput);
  });

  if (applyButton) {
    applyButton.addEventListener('click', () => {
      const snapshot = render();
      window.dispatchEvent(
        new CustomEvent('kova:roi-apply', {
          detail: snapshot,
        })
      );
      const demoForm = document.getElementById('demo-form');
      if (demoForm) {
        demoForm.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  }

  render();
  return { getSnapshot: () => latestSnapshot };
}
