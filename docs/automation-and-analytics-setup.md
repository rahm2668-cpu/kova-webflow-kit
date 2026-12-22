# Analytics, A/B Testing & Automation Setup (100% Free Tiers)

All tools below offer free tiers sufficient for live demos, screenshots, and recruiter Loom walkthroughs.

---

## 1. Google Tag Manager (GTM) + GA4
> **Shortcut (recommended):** Import [`docs/templates/gtm-kova-container.json`](templates/gtm-kova-container.json) directly inside GTM (**Admin → Import Container → Merge**), then replace `G-XXXXXXXXXX` with your live GA4 Measurement ID. That creates all 7 Data Layer Variables, 8 Custom Event Triggers, and both GA4 tags in one click.

Or configure manually:
1. Create a free **GTM Web Container** and a free **GA4 Property**.
2. In GTM, create a **GA4 Configuration Tag** (`Google Tag`) firing on `All Pages`.
3. Create **Custom Event Triggers** for these exact event names pushed by `src/modules/analytics.js`:
   - `experiment_exposure`
   - `hero_cta_click`
   - `pricing_billing_toggle`
   - `integration_filtered`
   - `card_control_changed`
   - `calculator_interacted`
   - `form_step_completed`
   - `lead_form_submitted`
4. Create **Data Layer Variables**:
   - `ab_variant`
   - `billing_cycle`
   - `category`
   - `lead_tier`
   - `estimated_annual_benefit`
   - `utm_source`, `utm_campaign`
5. Attach those parameters to a single **GA4 Event Tag** triggered by any custom event above, then verify inside **GTM Tag Assistant Preview**.

---

## 2. PostHog (Events, Funnel & A/B Feature Flag)
1. Create a free PostHog project (Cloud US or EU).
2. Add the PostHog snippet to `index.html` (or GTM Custom HTML tag) so `window.posthog` is initialized.
3. Create a **Feature Flag** for the live A/B test:
   - **Key:** `hero-value-prop-v1`
   - **Variants:**
     - `control` (50%): *"Stop leaving idle treasury cash in zero-yield checking."*
     - `variant` (50%): *"Turn surplus operating cash into 4.85% automated yield."*
   - **QA Override (works anytime without waiting for random bucketing):**
     - `/?kova_variant=control`
     - `/?kova_variant=variant`
4. Build a **Conversion Funnel** inside PostHog:
   `experiment_exposure` → `calculator_interacted` → `form_step_completed` → `lead_form_submitted`
   Break down by `ab_variant` to show real CRO decision-making in your case study.

---

## 3. Make.com Automation Scenario (`Webhook → Router → Airtable + HubSpot`)

### Sample JSON Payload Produced by `src/modules/lead-form.js`
```json
{
  "submitted_at": "2026-12-22T03:15:00.000Z",
  "source": "kova-webflow-kit",
  "ab_variant": "variant",
  "page_url": "https://kova-demo.pages.dev/?utm_source=linkedin&utm_campaign=launch",
  "lead_tier": "Enterprise",
  "contact": {
    "email": "cfo@meridian.com",
    "full_name": "Nadia Rahma",
    "role": "VP Finance",
    "company_size": "50-249"
  },
  "roi_estimate": {
    "idle_cash_usd": 8400000,
    "monthly_fx_usd": 500000,
    "team_size": 120,
    "annual_yield_gain_usd": 369600,
    "annual_fx_savings_usd": 39000,
    "total_annual_benefit_usd": 408600
  },
  "attribution": {
    "utm_source": "linkedin",
    "utm_medium": "",
    "utm_campaign": "launch",
    "utm_content": "",
    "utm_term": "",
    "referrer": ""
  }
}
```

### Make.com Scenario Blueprint Steps
1. **Trigger:** `Webhooks → Custom webhook` (copy the URL into `window.KOVA_CONFIG.makeWebhookUrl`).
   *(Bonus: you can also connect your native Webflow Starter form using `Webflow → Watch Events → Form Submission`.)*
2. **Module 2 — Airtable (`Create a Record`):**
   > **Shortcut:** Import [`docs/templates/airtable-leads-schema.csv`](templates/airtable-leads-schema.csv) into a new Airtable base to generate the `Leads` table columns instantly (with 2 realistic sample rows: Enterprise + SMB), then convert `Company Size`, `Lead Tier`, and `AB Variant` to Single select.

   Table `Leads` columns:
   - `Email` (Email)
   - `Full Name` (Single line text)
   - `Role` (Single line text)
   - `Company Size` (Single select: `1-49`, `50-249`, `250+`)
   - `Lead Tier` (Single select: `SMB`, `Enterprise`)
   - `Estimated ROI USD` (Currency)
   - `AB Variant` (Single select: `control`, `variant`)
   - `UTM Source` / `UTM Campaign` (Single line text)
   - `Submitted At` (Date/time)
3. **Module 3 — Router:**
   - **Branch A (Filter: `lead_tier` equals `Enterprise`):**
     - `HubSpot CRM → Create/Update Contact`
     - `HubSpot CRM → Create a Deal` (Stage: `Qualified Lead`, Amount: `total_annual_benefit_usd`)
     - `Email / Gmail → Send personalized Enterprise briefing invite`
   - **Branch B (Filter: `lead_tier` equals `SMB`):**
     - `HubSpot CRM → Create/Update Contact`
     - `Email / Gmail → Send self-serve onboarding & pricing guide`

Save and export the scenario JSON from Make.com (`Export Blueprint`) so you can include it inside your commercial Gumroad / Lemon Squeezy kit download!
