# Technical Case Study, Loom Script & Commercial Product Listing

---

## 1. Recruiter Case Study Template (Send with CV + Read-Only Link)

**Project:** KOVA — AI Corporate Treasury Launch System (Dual-Layer Webflow + Interactive Kit)  
**Links to attach:**
- Figma Design System: https://www.figma.com/design/dt4wt12e7cQRnY74RTV2DJ
- Webflow Read-Only Link: https://preview.webflow.com/preview/kova-treasury?utm_medium=preview_link&utm_source=dashboard&utm_content=kova-treasury&preview=f6b8902daa73f50e88d795123a0827f5&workflow=preview
- Live Webflow Staging (`*.webflow.io`): https://kova-treasury.webflow.io/
- Live Interactive Companion App (GitHub Pages): https://rahm2668-cpu.github.io/kova-webflow-kit/
- GitHub Repository (Modular JS Kit): https://github.com/rahm2668-cpu/kova-webflow-kit
- Loom Walkthrough: https://www.loom.com/share/ae9cd5f5a7b544e8995a7c40e8348dd2

### Architectural Decisions Worth Highlighting
1. **Strict Separation of Concerns:** Native Webflow Designer owns structure, Client-First classes, Variables, Components, and 3 linked CMS Collections. Custom JS attaches strictly through `data-kova-*` hooks—zero hard-coded layout embeds.
2. **Performance-First Creative Development:** Three.js titanium card hero and GSAP (`ScrollTrigger` + `Flip`) load dynamically off the critical path, pause via `IntersectionObserver` + `visibilitychange`, and fall back gracefully on mobile or `prefers-reduced-motion: reduce`.
3. **Closed-Loop Growth & CRO:** Interactive ROI calculator attaches calculated yield + FX upside and UTM attribution into a 2-step form, routed automatically via Make.com to Airtable and HubSpot (`SMB` vs `Enterprise`).
4. **Live A/B Experimentation:** PostHog Feature Flag (`hero-value-prop-v1`) runs a deterministic split test mirrored to GA4 via `dataLayer`.

---

## 2. 3-Minute Loom Walkthrough Script

- **0:00–0:25 (Hook & Architecture):**
  *"Hi [Name/Team], I built KOVA—an AI corporate treasury launch site designed as a reusable Webflow system. Instead of cramming scripts into embeds, Webflow handles Client-First structure, Variables, Components, and linked CMS collections, while a modular JS kit powers 3D, GSAP, CRO, analytics, and automation via `data-*` attributes."*
- **0:25–1:05 (Webflow Designer Read-Only Link):**
  Show `/style-guide` Variables, the 6 Reusable Components, and the 3 linked CMS Collections (`Integration Categories` → `Integrations` ← `Customer Stories` multi-reference). Point out clean Client-First naming.
- **1:05–1:45 (Creative Dev + Performance Guards):**
  Switch to the live companion site. Tilt the Three.js titanium card, show the vector fallback / reduced-motion guard, scroll through the 3-step `ScrollTrigger` story, toggle Freeze Card / Spend Cap in the Card Governance widget, and filter the CMS Integrations grid with GSAP `Flip`.
- **1:45–2:25 (CRO, A/B Test & Analytics):**
  Append `?kova_variant=variant` to show the live hero A/B swap. Drag the ROI calculator slider, click **Lock in this estimate**, show how it prefills the 2-step form, and flash DevTools/GTM/PostHog events firing (`calculator_interacted`, `form_step_completed`, `lead_form_submitted`).
- **2:25–3:00 (Make.com → Airtable & HubSpot + Lighthouse):**
  Show the submitted JSON payload landing in Make.com → Airtable row + HubSpot contact/deal (mention SMB vs Enterprise routing). Close with your **Lighthouse report** showing green Performance/SEO/Accessibility scores.

---

## 3. Commercial Digital Product Listing (Lemon Squeezy / Gumroad)

**Product Title:** KOVA — Interactive Fintech Webflow Kit + Growth Automation Bundle  
**Suggested Price:** `$129` (Launch price `$99` for first 25 buyers)

**Headline:** Ship a high-converting B2B SaaS / Fintech launch site in days—not weeks.

**What's included:**
- Native Webflow Cloneable Blueprint (Client-First, Variables, 6 Components, 3 linked CMS Collections)
- Drop-in Modular JS Bundle (`kova-kit.iife.js`) + full Vite source code:
  - Lazy-loaded Three.js metallic corporate card hero (auto-pause + reduced-motion fallback)
  - GSAP `ScrollTrigger` 3-step storytelling & `Flip` CMS category filtering
  - Interactive Card Governance state-machine widget (ready for `.riv` Rive upgrade)
  - CRO ROI & FX Savings Calculator with form prefill
  - Dual GTM/GA4 + PostHog event tracking, UTM attribution & A/B test flag hook
  - Accessible 2-step lead form with Make.com JSON webhook delivery
- Technical SEO kit: JSON-LD templates (`SoftwareApplication`, `FAQPage`, `Article`) + automated validator
- Step-by-step setup guides for GTM, GA4, PostHog, and Make.com → Airtable + HubSpot routing

**Who it's for:** Webflow developers, creative studios, and fintech/SaaS founders who want agency-grade interactivity **without** sacrificing Core Web Vitals or CRM attribution.
