/**
 * 2-step conversion-optimized Demo Request form with accessible validation,
 * ROI calculator attachment, UTM forwarding, and Make.com webhook delivery.
 */

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateStepOne({ email = '', companySize = '' } = {}) {
  const errors = {};
  const trimmedEmail = String(email).trim();

  if (!trimmedEmail) {
    errors.email = 'Enter your work email to continue.';
  } else if (!EMAIL_PATTERN.test(trimmedEmail)) {
    errors.email = 'Enter a valid email address (for example, finance@company.com).';
  }

  if (!String(companySize).trim()) {
    errors.companySize = 'Select your company headcount range.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function validateStepTwo({ fullName = '', role = '' } = {}) {
  const errors = {};

  if (!String(fullName).trim()) {
    errors.fullName = 'Enter your full name.';
  }

  if (!String(role).trim()) {
    errors.role = 'Enter your role or title.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function inferLeadTier(companySize, roiSnapshot) {
  if (roiSnapshot?.leadTier === 'Enterprise') return 'Enterprise';
  if (companySize === '50-249' || companySize === '250+') return 'Enterprise';
  return 'SMB';
}

export function buildLeadPayload({
  formData = {},
  roiSnapshot = null,
  utmParams = {},
  variant = 'control',
  pageUrl = '',
} = {}) {
  const leadTier = inferLeadTier(formData.companySize, roiSnapshot);

  return {
    submitted_at: new Date().toISOString(),
    source: 'kova-webflow-kit',
    ab_variant: variant,
    page_url: pageUrl,
    lead_tier: leadTier,
    contact: {
      email: String(formData.email || '').trim().toLowerCase(),
      full_name: String(formData.fullName || '').trim(),
      role: String(formData.role || '').trim(),
      company_size: String(formData.companySize || '').trim(),
    },
    roi_estimate: roiSnapshot
      ? {
          idle_cash_usd: roiSnapshot.idleCash,
          monthly_fx_usd: roiSnapshot.monthlyFx,
          team_size: roiSnapshot.teamSize,
          annual_yield_gain_usd: roiSnapshot.yieldGain,
          annual_fx_savings_usd: roiSnapshot.fxSavings,
          total_annual_benefit_usd: roiSnapshot.totalAnnualBenefit,
        }
      : null,
    attribution: {
      utm_source: utmParams.utm_source || '',
      utm_medium: utmParams.utm_medium || '',
      utm_campaign: utmParams.utm_campaign || '',
      utm_content: utmParams.utm_content || '',
      utm_term: utmParams.utm_term || '',
      referrer: utmParams.referrer || '',
    },
  };
}

export async function submitLeadPayload(payload, { webhookUrl = '', fetchImpl } = {}) {
  const trimmedUrl = String(webhookUrl || '').trim();
  if (!trimmedUrl) {
    return {
      ok: true,
      mode: 'demo',
      payload,
    };
  }

  const doFetch = fetchImpl ?? (typeof fetch === 'function' ? fetch : null);
  if (!doFetch) {
    throw new Error('Fetch API is unavailable in this environment.');
  }

  const response = await doFetch(trimmedUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new Error(`Webhook returned HTTP ${response.status}.`);
  }

  return {
    ok: true,
    mode: 'webhook',
    status: response.status,
    payload,
  };
}

export function initLeadForm({
  root = document,
  config = {},
  utmParams = {},
  variant = 'control',
  onTrack = () => {},
} = {}) {
  const card = root.querySelector('[data-kova-form]');
  if (!card) return null;

  const form = card.querySelector('[data-form-element]');
  const stepOne = card.querySelector('[data-form-step="1"]');
  const stepTwo = card.querySelector('[data-form-step="2"]');
  const stepLabel = card.querySelector('[data-form-step-label]');
  const routeLabel = card.querySelector('[data-form-route-label]');
  const roiChip = card.querySelector('[data-form-roi-chip]');
  const nextBtn = card.querySelector('[data-form-next]');
  const backBtn = card.querySelector('[data-form-back]');
  const submitBtn = card.querySelector('[data-form-submit]');
  const successBox = card.querySelector('[data-form-success]');
  const successCopy = card.querySelector('[data-form-success-copy]');
  const payloadPreview = card.querySelector('[data-form-payload-preview]');
  const resetBtn = card.querySelector('[data-form-reset]');

  const emailInput = form?.querySelector('[name="email"]');
  const sizeInput = form?.querySelector('[name="companySize"]');
  const nameInput = form?.querySelector('[name="fullName"]');
  const roleInput = form?.querySelector('[name="role"]');

  let attachedRoi = null;

  function setError(fieldName, message = '') {
    const errorEl = card.querySelector(`[data-error-for="${fieldName}"]`);
    if (errorEl) errorEl.textContent = message;
    const input = form?.querySelector(`[name="${fieldName}"]`);
    if (input) input.setAttribute('aria-invalid', message ? 'true' : 'false');
  }

  function clearAllErrors() {
    ['email', 'companySize', 'fullName', 'role', 'submit'].forEach((name) => setError(name, ''));
  }

  function showStep(stepNumber) {
    const isStepOne = stepNumber === 1;
    if (stepOne) stepOne.hidden = !isStepOne;
    if (stepTwo) stepTwo.hidden = isStepOne;
    if (stepLabel) stepLabel.textContent = `Step ${stepNumber} of 2`;
  }

  function updateRouteIndicator() {
    if (!routeLabel) return;
    const tier = inferLeadTier(sizeInput?.value || '', attachedRoi);
    routeLabel.textContent = tier === 'Enterprise' ? 'Enterprise routing' : 'SMB routing';
  }

  window.addEventListener('kova:roi-apply', (event) => {
    attachedRoi = event.detail || null;
    if (roiChip && attachedRoi) {
      roiChip.hidden = false;
      roiChip.textContent = `Attached estimate: ${attachedRoi.formatted.totalAnnualBenefit}/yr (${attachedRoi.leadTier} track)`;
    }
    if (sizeInput && !sizeInput.value && attachedRoi?.teamSize) {
      sizeInput.value =
        attachedRoi.teamSize >= 250 ? '250+' : attachedRoi.teamSize >= 50 ? '50-249' : '1-49';
    }
    updateRouteIndicator();
  });

  if (sizeInput) {
    sizeInput.addEventListener('change', updateRouteIndicator);
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      clearAllErrors();
      const result = validateStepOne({
        email: emailInput?.value,
        companySize: sizeInput?.value,
      });

      if (!result.valid) {
        Object.entries(result.errors).forEach(([field, msg]) => setError(field, msg));
        return;
      }

      updateRouteIndicator();
      onTrack('form_step_completed', {
        step: 1,
        company_size: sizeInput?.value || '',
      });
      showStep(2);
      if (nameInput) nameInput.focus();
    });
  }

  if (backBtn) {
    backBtn.addEventListener('click', () => {
      clearAllErrors();
      showStep(1);
    });
  }

  if (form) {
    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      clearAllErrors();

      const stepTwoResult = validateStepTwo({
        fullName: nameInput?.value,
        role: roleInput?.value,
      });
      if (!stepTwoResult.valid) {
        Object.entries(stepTwoResult.errors).forEach(([field, msg]) => setError(field, msg));
        return;
      }

      const payload = buildLeadPayload({
        formData: {
          email: emailInput?.value,
          companySize: sizeInput?.value,
          fullName: nameInput?.value,
          role: roleInput?.value,
        },
        roiSnapshot: attachedRoi,
        utmParams,
        variant,
        pageUrl: typeof window !== 'undefined' ? window.location.href : '',
      });

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Sending request...';
      }

      try {
        const result = await submitLeadPayload(payload, { webhookUrl: config.makeWebhookUrl });
        if (form) form.hidden = true;
        if (successBox) successBox.hidden = false;
        if (payloadPreview) payloadPreview.textContent = JSON.stringify(payload, null, 2);
        if (successCopy) {
          successCopy.textContent =
            result.mode === 'webhook'
              ? `Routed to Make.com (${payload.lead_tier} track). Watch Airtable and HubSpot for the new record.`
              : `Captured in demo mode (${payload.lead_tier} track). Add window.KOVA_CONFIG.makeWebhookUrl to send live webhooks to Make.com.`;
        }
        onTrack('lead_form_submitted', {
          lead_tier: payload.lead_tier,
          has_roi_estimate: Boolean(payload.roi_estimate),
          delivery_mode: result.mode,
        });
      } catch (error) {
        setError(
          'submit',
          error instanceof Error
            ? `Could not deliver your request: ${error.message}`
            : 'Could not deliver your request. Try again shortly.'
        );
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = 'Request treasury review';
        }
      }
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      if (form) {
        form.reset();
        form.hidden = false;
      }
      if (successBox) successBox.hidden = true;
      clearAllErrors();
      showStep(1);
    });
  }

  return { showStep };
}
