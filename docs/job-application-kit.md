# Job Application Kit — Creative Developer, Webflow

> **STOP BEFORE SENDING:** Fill in `[PASTE_WEBFLOW_READ_ONLY_LINK]`, `[PASTE_WEBFLOW_STAGING_URL]`, and `[PASTE_LOOM_URL]` first. Do **not** submit this application without a working Webflow Read-Only Link—for a *Creative Developer, Webflow* role, hiring managers inspect the Designer structure first.

---

## 1. Ready-to-Send Cover Note (English, Remote Recruiters)

**Subject:** Creative Developer, Webflow — KOVA Interactive Treasury Build (Live Demo + Read-Only Link)

Hi [Hiring Manager / Team Name],

I'm applying for the **Creative Developer, Webflow** role. Rather than sending a static portfolio list, I built **KOVA** — a dual-layer B2B fintech launch system engineered specifically around the workflow in your job description:

- **Webflow Read-Only Link (Client-First, Variables, 3 Linked CMS Collections):** https://preview.webflow.com/preview/kova-treasury?utm_medium=preview_link&utm_source=dashboard&utm_content=kova-treasury&preview=f6b8902daa73f50e88d795123a0827f5&workflow=preview
- **Webflow Staging (`*.webflow.io`):** https://kova-treasury.webflow.io/
- **Live Interactive Companion App (Three.js, GSAP, ROI Calc, A/B Test):** https://rahm2668-cpu.github.io/kova-webflow-kit/
- **Live A/B Variant B (`?kova_variant=variant`):** https://rahm2668-cpu.github.io/kova-webflow-kit/?kova_variant=variant
- **Modular JS Kit & CI Repo (GitHub Actions, Vitest, SEO/CMS Validators):** https://github.com/rahm2668-cpu/kova-webflow-kit
- **Figma 3-Page Design System:** https://www.figma.com/design/dt4wt12e7cQRnY74RTV2DJ
- **3-Minute Loom Walkthrough:** `[PASTE_LOOM_URL]`

A few deliberate engineering choices worth noting:
1. **Clean separation between Webflow and JS:** Webflow owns Client-First classes, Variables, Components, and linked CMS relationships (`Integration Categories` → `Integrations` ← `Customer Stories` multi-reference). Custom logic attaches strictly via `data-kova-*` hooks using one hosted bundle (`kova-kit.iife.js`), keeping editors unblocked.
2. **Performance-safe creative dev:** Three.js and GSAP (`ScrollTrigger` + `Flip`) load dynamically off the critical path, pause via `IntersectionObserver` + `visibilitychange`, and degrade cleanly on `prefers-reduced-motion: reduce` or low-memory devices.
3. **Closed-loop CRO & automation:** An interactive ROI calculator prefills a 2-step form, attaches UTM attribution + active A/B variant (`hero-value-prop-v1`), mirrors events to GTM/GA4 (`dataLayer`) and PostHog, and sends tier-routed JSON payloads (`SMB` vs `Enterprise`) to Make.com → Airtable & HubSpot.

Happy to walk through the Designer setup, performance budget, or automation pipeline live.

Best,
Rahmawan

---

## 2. JD-to-Proof Mapping Table

| Job Requirement | Concrete Proof in KOVA |
| :--- | :--- |
| Figma → pixel-perfect responsive Webflow | 3-page Figma system (`dt4wt12e7cQRnY74RTV2DJ`), Client-First architecture, Desktop/Mobile specs |
| Webflow CMS, Components, Variables, Forms | Native Webflow `KOVA Treasury` site: 18 Variables, 3 linked CMS collections (`20` items, Reference + Multi-Reference), `Navbar` component, 2-step accessible form |
| Interactive motion (GSAP, Three.js, Lottie/Rive/Spline) | `src/modules/hero-webgl.js` (lazy Three.js titanium card), `src/modules/motion.js` (GSAP `ScrollTrigger` + `Flip`), `src/modules/rive-widget.js` (Rive-ready state machine) |
| Analytics (GA4, GTM, PostHog) & events | `src/modules/analytics.js`, importable `docs/templates/gtm-kova-container.json` (`7` DLVs, `8` triggers, `2` GA4 tags) |
| Technical SEO & Core Web Vitals | `SoftwareApplication`, `FAQPage`, `Article`, `WebPage` JSON-LD, `robots.txt`, `sitemap.xml`, dynamic CMS SEO fields, `npm run check:seo`, async vendor code-splitting |
| CRO & A/B testing | PostHog/URL deterministic split test (`?kova_variant=variant`), ROI Calculator → 2-step form prefill chip, `pricing_billing_toggle` tracking |
| Automation (Make, Zapier, HubSpot, Airtable) | `src/modules/lead-form.js` JSON webhook payload, `docs/templates/airtable-leads-schema.csv`, Make.com `SMB` vs `Enterprise` router spec |
| Code quality, cross-browser & team communication | ESLint-clean ES Modules, `12/12` Vitest tests, GitHub Actions CI (`ci.yml`), GitHub Pages CD (`deploy-pages.yml`), clear docs & Loom script |

---

## 3. Top 6 Interview Questions & Crisp Talking Points

1. **"Why separate custom JS via `data-kova-*` attributes instead of pasting scripts into Webflow embeds?"**
   - Keeps Designer clean and version-controlled in Git with unit tests & CI. Marketing editors can edit copy/CMS items freely without risking broken inline scripts, and updates deploy once via CDN/Release instead of editing every page.
2. **"How do you prevent Three.js or GSAP from hurting Core Web Vitals (LCP/INP)?"**
   - Render an instant SVG titanium card inside the hero stage so LCP paints immediately without waiting for WebGL. Dynamically import Three.js (`vendor-three`), pause rendering when off-screen (`IntersectionObserver`) or backgrounded (`visibilitychange`), and respect `prefers-reduced-motion: reduce`.
3. **"How do you handle dynamic filtering on Webflow CMS collections smoothly?"**
   - Query CMS items via `data-kova-filter-item` + `data-category` bound to the Reference category slug, then animate layout shifts with GSAP `Flip` while keeping `aria-pressed` states accessible for keyboard/screen-reader users.
4. **"How do you avoid flicker or mismatched metrics in A/B tests with GTM/GA4 + PostHog?"**
   - Resolve variant deterministically (`?kova_variant=` override → PostHog feature flag → fallback `control`), fire `experiment_exposure` once, and attach `ab_variant` to both PostHog and GA4 `dataLayer` events so conversion funnels reconcile across tools.
5. **"How do you route high-value vs self-serve leads automatically?"**
   - The 2-step form computes `lead_tier` (`Enterprise` vs `SMB`) from company size and calculator volume, then POSTs a flat structured JSON payload (contact + ROI estimate + UTM attribution + `ab_variant`) to Make.com, which logs every row in Airtable and routes `Enterprise` leads to HubSpot Deal creation.
6. **"What Webflow limits did you design around?"**
   - Built strictly inside the Free Starter budget (`2/2` static pages, `20/50` CMS items, zero custom-code lock-in for the core site) while packaging the drop-in `kova-kit.iife.js` bundle separately so paid Workspace/Site plans or buyers can activate full interactivity immediately.
