# KOVA Webflow Build Guide (Free Starter Plan)

This guide translates the companion app in `c:\PROJECT\Webflow` into a **100% native Webflow Free Starter build** using **Client-First naming, Variables, Reusable Components, and 3 linked CMS Collections**.

> **Why this matters for hiring managers:** Do **not** skip building natively in Webflow. Recruiters will open your **Webflow Read-Only Link** to inspect class naming, Variable usage, Component Properties, and CMS relationships.

---

## 1. Free Starter Plan Budget
- **Static Pages used:** `2 / 2`
  1. `/` (Home — Flagship launch page)
  2. `/style-guide` (Variables, Typography, Spacing, Components showcase)
- **CMS Template Pages:** `/customers/[slug]` (included free, does not count toward static pages)
- **CMS Items used:** `20 / 50`
  - `Integration Categories`: 4 items
  - `Integrations`: 12 items
  - `Customer Stories`: 4 items
- **Custom Code:** Locked on Starter plan. Keep your live interactive JS engine deployed on Cloudflare Pages / Vercel (free), OR attach `dist-kit/kova-kit.iife.js` once a buyer/employer connects a paid Webflow Site plan.

---

## 2. Fonts, Assets & Figma Reference

### Site Settings → Fonts (Google Fonts)
- `Plus Jakarta Sans`: weights `400`, `500`, `600`, `700`
- `JetBrains Mono`: weights `500`, `600`

### Assets Panel Uploads
Upload both standalone SVGs directly from `docs/webflow-assets/`:
- `docs/webflow-assets/kova-logo-mark.svg` (28×28 brand mark for Navbar & Footer)
- `docs/webflow-assets/kova-titanium-card.svg` (420×264 hero titanium corporate card)

### Figma Design Reference vs. Plugin Paste (Important)
- Reference file: https://www.figma.com/design/dt4wt12e7cQRnY74RTV2DJ (`01 · Foundations & Components`, `02 · Home`, `03 · CMS Template`)
- **Do not blindly paste frames with the Figma-to-Webflow plugin** for a Read-Only Link portfolio review. Raw plugin imports generate messy auto-numbered classes (`div-block-47`, `flex-block-12`) that immediately signal junior Webflow hygiene to hiring managers. Build sections natively using the Client-First classes below and treat Figma as your visual spec.

---

## 3. Webflow Variables Setup (1:1 with `src/styles/tokens.css`)
Open **Variables** panel in Webflow Designer and create these exact tokens:

| Group | Variable Name | Value |
| :--- | :--- | :--- |
| Color | `canvas` | `#f7f8f7` |
| Color | `surface` | `#ffffff` |
| Color | `surface-subtle` | `#eff2f4` |
| Color | `stage-dark` | `#0f1419` |
| Color | `stage-elevated` | `#171e26` |
| Color | `ink` | `#0f172a` |
| Color | `ink-secondary` | `#475569` |
| Color | `ink-muted` | `#64748b` |
| Color | `border` | `#e2e6e9` |
| Color | `primary` | `#1b4dff` |
| Color | `primary-hover` | `#143dd4` |
| Color | `yield` | `#0e7c66` |
| Color | `danger` | `#b42318` |
| Font | `font-sans` | `Plus Jakarta Sans` |
| Font | `font-mono` | `JetBrains Mono` |
| Radius | `radius-md` | `0.625rem` |
| Radius | `radius-lg` | `1rem` |
| Radius | `radius-xl` | `1.25rem` |

---

## 4. Client-First Class Structure
Mirror these exact core layout classes on every section:
```text
page-wrapper
├── nav_component (Component)
├── main-wrapper
│   └── section_[name]
│       └── padding-global
│           └── container-large (or container-medium)
│               └── padding-section-large
└── footer_component (Component)
```

Combo classes to create:
- `button` (primary cobalt `#1b4dff`)
- `button` + `is-secondary` (white surface + hairline border)
- `button` + `is-dark` (slate ink `#0f172a`)
- `button` + `is-small` (compact padding for navbar)
- `pricing_card` + `is-featured` (cobalt border highlight)

---

## 5. Three Linked CMS Collections (20 / 50 Items)

### Collection 1: `Integration Categories` (4 items)
Fields:
- `Name` (Plain text, required)
- `Slug` (Auto-generated)

Seed items:
1. `ERP & Accounting` (`erp`)
2. `Banking & Liquidity` (`banking`)
3. `Spend & Cards` (`spend`)
4. `Ops & Webhooks` (`ops`)

### Collection 2: `Integrations` (12 items)
Fields:
- `Name` (Plain text, required)
- `Monogram` (Plain text — 2 chars, e.g. `NS`)
- `Short Description` (Plain text)
- `Category` (**Reference** → `Integration Categories`, required)
- `Featured` (Switch)

Seed items:
- ERP: `NetSuite (NS)`, `Xero (XR)`, `QuickBooks Online (QB)`, `Sage Intacct (SI)`
- Banking: `J.P. Morgan Access (JP)`, `Mercury (MC)`, `Wise Business (WB)`, `Stripe Treasury (ST)`
- Spend: `Slack Approvals (SL)`, `Okta SSO (OK)`
- Ops: `HubSpot CRM (HS)`, `Make & Webhooks (MK)`

### Collection 3: `Customer Stories` (4 items)
Fields:
- `Company Name` (Plain text, required — bind to Name or dedicated field)
- `Headline` (Plain text, required — no trailing period)
- `Impact Metric` (Plain text, e.g. `+$412,000 / year`)
- `KPI 1 Label` / `KPI 1 Value` (Plain text)
- `KPI 2 Label` / `KPI 2 Value` (Plain text)
- `KPI 3 Label` / `KPI 3 Value` (Plain text)
- `Quote` (Plain text)
- `Spokesperson` (Plain text)
- `Role` (Plain text)
- `Challenge` (Rich text)
- `Solution` (Rich text)
- `Integrations Used` (**Multi-Reference** → `Integrations`)
- `SEO Title` (Plain text)
- `SEO Description` (Plain text)
- `OG Image` (Image — optional; upload later before launch)

Bind `Customer Stories Template` page SEO fields dynamically to `SEO Title`, `SEO Description`, and `OG Image`.

### Ready-to-Import CSV Seed Order (20 Items in ~3 Minutes)
Validate locally anytime with `npm run check:cms`. **Create all three collections and their Reference / Multi-Reference fields BEFORE importing CSVs**, then import strictly in this order so slugs resolve automatically:

1. **`docs/cms/01-integration-categories.csv` → `Integration Categories` (4 items)**
   - Map `Name` → Name, `Slug` → Slug.
2. **`docs/cms/02-integrations.csv` → `Integrations` (12 items)**
   - Map `Name` → Name, `Slug` → Slug, `Monogram` → Monogram, `Short Description` → Short Description, `Category` → **Reference (`Integration Categories`, matched by Slug)**, `Featured` → Featured switch.
3. **`docs/cms/03-customer-stories.csv` → `Customer Stories` (4 items)**
   - Map `Company Name` → Name, `Slug` → Slug, `Headline`, `Impact Metric`, `KPI 1–3` labels/values, `Quote`, `Spokesperson`, `Role`, `Challenge` & `Solution` (Rich text HTML `<p>...</p>`), `Integrations Used` → **Multi-Reference (`Integrations`, semicolon-separated slugs)**, `SEO Title`, `SEO Description`.

> If Webflow skips Multi-Reference matching on CSV import in your workspace, verify each of the 4 Customer Stories manually (takes ~30 seconds total: 4 chips per story).

---

## 6. Six Reusable Components (with Component Properties)
1. **`Navbar`** — Property: `CTA Label`, `CTA Link`
2. **`Button`** — Properties: `Label`, `Link`, `Style Variant` (visibility toggles or slot)
3. **`Section Header`** — Properties: `Heading`, `Subcopy`
4. **`Pricing Card`** — Properties: `Plan Name`, `Description`, `Monthly Price`, `Annual Price`, `CTA Label`
5. **`CTA Banner`** — Properties: `Heading`, `Primary Button Label`
6. **`Footer`** — Links to `/`, `/style-guide`, and `#demo-form`

---

## 7. Native Motion on Free Starter
- **Native Webflow Interactions (IX2):** Pricing card hover lift, mobile menu drawer, FAQ accordion expand/collapse.
- **Native Lottie Element:** Drag a lightweight JSON indicator next to the Treasury APY badge or Step 02 sweep illustration.
- **Native Spline Element (optional):** Embed a low-poly rotating metallic card scene inside the dark anodized hero stage if showcasing pure Webflow-native 3D.

---

## 8. `data-kova-*` Attribute Contract (For Paid Webflow / Buyers)
When attaching `dist-kit/kova-kit.iife.js` to a Webflow site with Custom Code enabled, add these custom attributes in **Element Settings → Custom Attributes**:

| Section / Element | Attribute | Value |
| :--- | :--- | :--- |
| Hero `<section>` | `data-kova-ab` | `hero` |
| Hero `<h1>` | `data-kova-ab-headline` | *(empty)* |
| Hero subcopy `<p>` | `data-kova-ab-subcopy` | *(empty)* |
| Hero CTA button | `data-kova-ab-cta` | *(empty)* |
| Hero 3D stage `<div>` | `data-kova-webgl` | `hero` |
| Scroll story `<section>` | `data-kova-scroll-story` | *(empty)* |
| Integrations wrapper | `data-kova-filter-group` | *(empty)* |
| Filter button | `data-kova-filter-btn` | `all` / `erp` / `banking` / `spend` / `ops` |
| CMS Collection Item | `data-kova-filter-item` | *(empty)* + `data-category` = Category slug |
| ROI Calculator box | `data-kova-calculator` | *(empty)* |
| Pricing section | `data-kova-pricing` | *(empty)* |
| Lead Form card | `data-kova-form` | *(empty)* |
| Tracked button/link | `data-kova-track` | `snake_case_event_name` |

Drop-in snippet for Webflow Site Settings → Footer Code (paid plans only):
```html
<script>
  window.KOVA_CONFIG = {
    makeWebhookUrl: 'https://hook.eu2.make.com/YOUR_WEBHOOK_ID',
    abFlagKey: 'hero-value-prop-v1',
    debug: false
  };
</script>
<script defer src="https://cdn.jsdelivr.net/gh/YOUR_USER/kova-webflow-kit@v1.0.0/dist-kit/kova-kit.iife.js"></script>
```

---

## 9. Recruiter Read-Only Link QA Checklist
Run through all 8 checks before sending your Webflow Read-Only Link with your CV:
1. **Static pages `2 / 2`:** `/` (Home) and `/style-guide` both published and accessible from the navbar/footer.
2. **CMS relationships live:** `Customer Stories Template` (`/customers/meridian-logistics`) renders dynamic KPIs, Rich Text Challenge/Solution, and linked `Integrations Used` tags.
3. **Dynamic SEO bound:** Page Settings on `Customer Stories Template` pulls `SEO Title` and `SEO Description` directly from CMS fields (not hardcoded text).
4. **Clean Client-First classes:** Zero `div-block-XX` / orphan classes; run Style Manager → **Clean up unused classes** before sharing.
5. **Variables bound:** Colors, font families, and radii use Webflow Variables (visible in Designer when selecting H1, primary button, and section backgrounds).
6. **6 Reusable Components:** Navbar, Button, Section Header, Pricing Card, CTA Banner, and Footer have clean Component Properties wired.
7. **Responsive & Accessibility:** Check Desktop (`1440px`), Tablet (`768px`), Mobile Landscape, and Mobile Portrait (`390px`) — no horizontal overflow, single `<h1>` per page, `alt` text on logo/card assets.
8. **Read-Only Link enabled & tested:** Share → Read-only link toggled **On**; open in an incognito window to verify it loads without login.
