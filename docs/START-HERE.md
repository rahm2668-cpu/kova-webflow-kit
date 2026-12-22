# START HERE — KOVA Webflow Kit v1.0.0

Welcome! Everything inside this package is organized so you can go from design file to a production-grade, high-converting Webflow fintech / B2B SaaS launch site without cramming messy scripts into embeds.

---

## Folder Map

| Path | What's inside |
| :--- | :--- |
| `design/kova.fig` | 3-page Figma import file (Foundations, Home Desktop/Mobile, CMS Template) |
| `design/kova.figcraft` | Native editable FigCraft source file |
| `docs/webflow-assets/` | Standalone brand SVGs (`kova-logo-mark.svg`, `kova-titanium-card.svg`) |
| `docs/cms/` | 3 linked Webflow CMS CSV files (`4 + 12 + 4 = 20` items, fits Free Starter) |
| `dist-kit/kova-kit.iife.js` | Drop-in production bundle for Webflow paid plans (Custom Code) |
| `docs/templates/gtm-kova-container.json` | Importable GTM v2 Web Container (`7` variables, `8` triggers, `2` GA4 tags) |
| `docs/templates/airtable-leads-schema.csv` | 10-column Airtable `Leads` table schema + 2 sample rows |
| `src/`, `index.html`, `style-guide.html`, `customer-story.html` | Full modular Vite source code (Three.js, GSAP, Rive, ROI Calc, A/B, Form) |
| `tests/`, `scripts/` | Vitest unit tests + SEO & CMS CSV validators |

---

## 5-Step Quick Start

### Step 1 — Open the Design System
1. Open Figma Drafts and drag-and-drop `design/kova.fig` (or open `design/kova.figcraft` in FigCraft).
2. Review all 3 pages: `01 · Foundations & Components`, `02 · Home (Desktop & Mobile)`, and `03 · CMS Template (Customer Story)`.
3. Swap brand colors, typography, and placeholder copy (replace fictional customer stories & treasury yield figures with real metrics before launch).

### Step 2 — Set Up Webflow & Import All 20 CMS Items
Follow `docs/webflow-build-guide.md`:
1. In **Site Settings → Fonts**, install `Plus Jakarta Sans` (`400–700`) and `JetBrains Mono` (`400–600`).
2. Upload both SVGs from `docs/webflow-assets/` into **Assets**.
3. Create the 18 **Variables** in `Base collection` (13 Color, 2 Font Family, 3 Radius).
4. Create the 3 CMS Collections **with Reference & Multi-Reference fields first**, then import CSVs in strict order:
   - `docs/cms/01-integration-categories.csv` (`4` items)
   - `docs/cms/02-integrations.csv` (`12` items → `Category` Reference auto-resolves by Slug)
   - `docs/cms/03-customer-stories.csv` (`4` items → `Integrations Used` Multi-Reference auto-resolves)

### Step 3 — Attach the Interactive JS Engine (Paid Webflow Plans)
1. Add the `data-kova-*` attributes listed in `docs/webflow-build-guide.md` Section 8.
2. Host `dist-kit/kova-kit.iife.js` on your CDN (or build a customized copy via `npm install && npm run build:kit`).
3. Paste into **Site Settings → Custom Code → Footer Code**:
```html
<script>
  window.KOVA_CONFIG = {
    makeWebhookUrl: 'https://hook.eu2.make.com/YOUR_WEBHOOK_ID',
    abFlagKey: 'hero-value-prop-v1',
    debug: false
  };
</script>
<script defer src="https://YOUR-CDN-DOMAIN/kova-kit.iife.js"></script>
```
*(No paid Webflow plan yet? Deploy the included Vite companion app from `src/` for free on Cloudflare Pages, Vercel, or GitHub Pages.)*

### Step 4 — Connect Analytics, A/B Test & Automation
Follow `docs/automation-and-analytics-setup.md`:
1. Import `docs/templates/gtm-kova-container.json` inside **GTM → Admin → Import Container → Merge** and replace `G-XXXXXXXXXX` with your real GA4 Measurement ID.
2. In PostHog, create feature flag `hero-value-prop-v1` (`control` / `variant`). Test live using `/?kova_variant=variant`.
3. Import `docs/templates/airtable-leads-schema.csv` into Airtable, then connect a Make.com Custom Webhook → Airtable → Router (`Enterprise` vs `SMB`) → HubSpot CRM.

### Step 5 — Verify Before Publishing
Run these checks locally anytime you customize source code:
```bash
npm install
npm test
npm run check:seo
npm run check:cms
npm run build
npm run build:kit
```
Then confirm:
- Single `<h1>` per page, dynamic CMS SEO bound on `Customer Stories Template`
- No `div-block-XX` unused classes left in Webflow Style Manager
- Reduced-motion fallback tested on hero 3D card & scroll animations
- Live form submission lands in Airtable & HubSpot with UTM parameters intact

Need terms? See `LICENSE.md`.
