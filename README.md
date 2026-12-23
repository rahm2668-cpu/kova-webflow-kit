# KOVA — AI Treasury Interactive Webflow Kit

- **Live Demo (GitHub Pages):** https://rahm2668-cpu.github.io/kova-webflow-kit/
- **Live Webflow Staging (`*.webflow.io`):** https://kova-treasury.webflow.io/ ([Style Guide](https://kova-treasury.webflow.io/style-guide) · [CMS Case Study](https://kova-treasury.webflow.io/customer-stories/meridian-logistics))
- **Webflow Read-Only Link:** https://preview.webflow.com/preview/kova-treasury?utm_medium=preview_link&utm_source=dashboard&utm_content=kova-treasury&preview=f6b8902daa73f50e88d795123a0827f5&workflow=preview
- **Loom Walkthrough:** https://www.loom.com/share/ae9cd5f5a7b544e8995a7c40e8348dd2
- **Hosted Drop-in JS Kit:** https://rahm2668-cpu.github.io/kova-webflow-kit/kit/kova-kit.iife.js
- **GitHub Repository:** https://github.com/rahm2668-cpu/kova-webflow-kit

Dual-layer portfolio flagship and sellable digital product designed to demonstrate **every requirement** of a modern *Creative Developer, Webflow* role while remaining **100% free to build and host**:

1. **Native Webflow Layer (Free Starter Plan):** 2 static pages (`/` + `/style-guide`), 1 CMS Template (`/customers/[slug]`), 3 linked CMS Collections (`20/50` items), Client-First classes, Variables, and 6 Reusable Components.
2. **Design System (FigCraft + Figma):**
   - **FigCraft (Complete, 0 high-severity issues, 0 missing fonts):** [`design/kova.figcraft`](design/kova.figcraft) & experimental Figma export [`design/kova.fig`](design/kova.fig) — 3 pages, 49 Variables (3 collections), 10 Text Styles, 8 reusable Components/Sets, Style Guide (`1440px`), Home Desktop (`1440px`, 11 sections + scrollTo prototype) + Mobile (`393px`), and CMS Customer Story Desktop (`1440px`) + Mobile (`393px`).
   - **Figma Live Link (Complete 3-Page Import):** [KOVA — AI Corporate Treasury (Figma)](https://www.figma.com/design/dt4wt12e7cQRnY74RTV2DJ) — All 3 pages imported from `design/kova.fig` (`01 · Foundations & Components`, `02 · Home (Desktop & Mobile)`, `03 · CMS Template (Customer Story)`). Replaces the earlier partial MCP file (`95qtMdX4EisBgQyniX1LJA`).
3. **Modular Interactive Companion & Drop-in CDN Kit (This Repo):** Vanilla ES Modules + Vite outputting both a live companion demo (`dist/`) for Cloudflare Pages / Vercel and a single drop-in Webflow script (`dist-kit/kova-kit.iife.js`).

## Commands

```powershell
npm install          # Install dependencies
npm run dev          # Start local dev server
npm test             # Run Vitest unit tests (ROI math, analytics/A-B, form)
npm run check:seo    # Validate metadata, single <h1>, and JSON-LD across all pages
npm run check:cms    # Validate Webflow CMS CSV seed files (20/50 items + slug refs)
npm run build        # Build code-split companion app into dist/
npm run build:kit    # Build standalone Webflow IIFE bundle into dist-kit/
npm run package:product # Package buyer-ready release ZIP into release/
npm run preview      # Preview production dist/ on http://localhost:4173
```

## Project Structure

```text
.github/
  copilot-instructions.md         # Architecture guardrails for GitHub Copilot in VS Code
  workflows/ci.yml                # GitHub Actions CI (tests, SEO, CMS CSV, both builds)
public/
  robots.txt                      # Technical SEO crawler directives
  sitemap.xml                     # Route sitemap (swap domain after deploy)
  _redirects                      # Cloudflare Pages clean route rewrites
  _headers                        # Cloudflare Pages security & immutable asset headers
vercel.json                       # Vercel clean route rewrites & security/cache headers
index.html                        # Flagship landing page (Client-First DOM + JSON-LD)
style-guide.html                  # Mirrors Webflow Static Page #2 (/style-guide)
customer-story.html               # Mirrors Webflow CMS Template (/customers/[slug])
src/
  config.js                       # Runtime window.KOVA_CONFIG loader
  init.js                         # Shared progressive-enhancement bootstrapper
  main.js                         # Companion app entry (imports CSS + initKova)
  kit-entry.js                    # Standalone CDN bundle entry (window.KovaKit)
  styles/
    tokens.css                    # 1:1 mirror of Webflow Variables
    kova.css                      # Client-First responsive styles
  modules/
    analytics.js                  # GTM dataLayer + PostHog + A/B test + UTM persistence
    hero-webgl.js                 # Lazy Three.js titanium card with auto-pause & fallback
    motion.js                     # GSAP ScrollTrigger + Flip CMS filter
    rive-widget.js                # Card governance state machine (Rive-ready + DOM fallback)
    roi-calculator.js             # Pure CRO ROI calculator + form prefill
    pricing.js                    # Monthly/annual toggle + event tracking
    lead-form.js                  # 2-step form validation + Make.com webhook delivery
scripts/
  validate-seo.mjs                # Automated meta, heading, and JSON-LD checker
  validate-cms-csv.mjs            # Validates Webflow CSV seed counts & slug integrity
  package-product.mjs             # Builds clean buyer ZIP into release/
tests/                            # Vitest unit tests
docs/
  START-HERE.md                   # Buyer onboarding guide (included at ZIP root)
  job-application-kit.md          # Tailored cover note, JD proof table & interview Q&A
  cms/                            # Ready-to-import Webflow CMS CSVs (20/50 items)
  templates/                      # GTM container JSON + Airtable Leads CSV schema
  webflow-assets/                 # Standalone brand SVGs for Webflow Assets panel
  webflow-build-guide.md          # Click-by-click Webflow Free Starter guide
  automation-and-analytics-setup.md
  case-study-and-loom-script.md   # Recruiter case study, Loom script & product listing
```

## Deploy Live Companion App (Free)
- **Cloudflare Pages:** Connect this GitHub repo → Build command: `npm run build` → Output directory: `dist`.
- **Vercel:** Import repo → Vite preset auto-detected → Output directory: `dist`.

## QA Shortcuts
- Test A/B Variant B live: `/?kova_variant=variant`
- Test A/B Control live: `/?kova_variant=control`
- Test UTM attribution capture: `/?utm_source=linkedin&utm_campaign=job_application`
