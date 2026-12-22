# KOVA Webflow Kit — GitHub Copilot Instructions

## Project Goal
This repository powers the interactive layer of **KOVA** (AI Corporate Treasury & Autonomous Finance Platform), built as a **Dual-Layer Architecture**:
1. Native **Webflow Free Starter** site (`/` Home, `/style-guide`, `/customers/[slug]` CMS Template) using Client-First naming, Variables, Components, and 3 linked CMS Collections.
2. **Modular Companion App & Drop-in CDN Kit** (`src/modules/` → `dist/` and `dist-kit/kova-kit.iife.js`) that attaches progressive enhancement to Webflow DOM via `data-kova-*` attributes.

## Hard Architectural Rules
- **Never bind JavaScript to visual CSS classes.** Always select elements via `data-kova-*` attributes (e.g., `[data-kova-calculator]`, `[data-kova-form]`, `[data-kova-filter-btn]`, `[data-kova-webgl="hero"]`).
- **Keep Client-First class naming parity with Webflow.** Use `page-wrapper`, `main-wrapper`, `padding-global`, `container-large`, `container-medium`, `padding-section-medium`, `padding-section-large`, `nav_component`, `footer_component`, `button`, `button.is-secondary`.
- **Protect Core Web Vitals (LCP / INP / CLS):**
  - Heavy libraries (`three`, `gsap`, `@rive-app/canvas`) must **always** be loaded via dynamic `import()` after first paint or when entering viewport.
  - Keep an immediate crisp static SVG/DOM fallback inside `[data-kova-webgl="hero"]` and `[data-kova-rive]`.
  - Pause WebGL `requestAnimationFrame` loops using `IntersectionObserver` AND `document.visibilitychange`.
  - Always respect `(prefers-reduced-motion: reduce)`.
- **Analytics Contract:**
  - All tracking events must use `snake_case` (e.g., `hero_cta_click`, `pricing_billing_toggle`, `integration_filtered`, `calculator_interacted`, `form_step_completed`, `lead_form_submitted`).
  - Route every event through `trackEvent()` in `src/modules/analytics.js`, which mirrors payloads to both `window.dataLayer` (GTM/GA4) and `window.posthog.capture`.
- **Visual Design Guardrails:**
  - Daylight Swiss/institutional palette defined in `src/styles/tokens.css` (`#f7f8f7` canvas, `#0f172a` slate ink, `#1b4dff` cobalt primary, `#0e7c66` yield emerald, `#0f1419` recessed dark anodized hardware stage).
  - No neon purple gradients, no all-caps tracked eyebrows above every section, no single-word italic/gradient headline gimmicks, and no `→` appended to every CTA button.
  - Use `JetBrains Mono` strictly for numeric/tabular readouts (`font-variant-numeric: tabular-nums`).
- **Testing & Purity:**
  - Export pure logic functions (math, validation, payload assembly, UTM parsing) separately from DOM listeners so they remain cleanly unit-tested in `tests/*.test.js` using Vitest + `jsdom`.
  - Never import WebGL canvas APIs directly into unit tests.
