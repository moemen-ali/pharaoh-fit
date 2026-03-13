# Pharaoh Fit — E-Commerce Application Design Spec

**Date:** 2026-03-12
**Version:** 1.0
**Status:** Approved for Implementation

---

## Overview

Pharaoh Fit is a bold Egyptian high-protein snack brand targeting active adults aged 25–45 in Cairo, Alexandria, and beyond. This document specifies the complete architecture for their e-commerce web application: a bilingual (Arabic/English) headless storefront built on Next.js 14, Sanity CMS, and deployed on Netlify.

**Brand positioning:** Minimal · Bold · Luxury — Obsidian Gold design system.
**Core proposition:** 20g+ protein, under 150 calories per serving, Nile-sourced ingredients, EGP 25–45 pricing.

---

## 1. Technical Stack

| Layer | Technology | Rationale |
|---|---|---|
| Framework | Next.js 14 (App Router) | ISR, i18n routing, image optimization, best-in-class Sanity integration |
| CMS | Sanity (free tier) | Generous limits, locale object support, live preview, webhook rebuild |
| Styling | Tailwind CSS | CSS logical properties for RTL, tree-shaking, design token alignment |
| i18n | next-intl | Most mature bilingual/RTL solution in the Next.js ecosystem |
| Forms | React Hook Form + Zod | Validation, RTL-aware, accessible error states |
| Order backend | Next.js Route Handler → Google Sheets API v4 | Server-side only, credentials never exposed to client |
| Hosting | Netlify | Client preference; Next.js plugin is production-grade |
| CMS Studio | Embedded Sanity Studio at /studio | Password-protected via Netlify Edge Function |
| Fonts | next/font (Playfair Display + Amiri + Inter + JetBrains Mono) | Zero layout shift, subset: latin + arabic |
| Images | next/image | Auto WebP/AVIF, srcset, blur placeholder |

---

## 2. Site Map

```
/ (redirect → /en or /ar based on Accept-Language)
├── /en
│   ├── /                    Homepage
│   ├── /shop                Product catalog
│   │   └── /[slug]          Product detail page
│   ├── /order               Order form → Google Sheets
│   ├── /about               Brand story + team
│   ├── /nutrition           Macro hub + comparison table
│   ├── /where-to-find       Jumia, gym partners, pop-ups
│   ├── /blog                Article listing
│   │   └── /[slug]          Article detail
│   └── /contact             Contact + B2B inquiry
├── /ar                      (mirrors /en/* with RTL content)
└── /studio                  Sanity Studio (Netlify Edge auth guard)
```

**i18n strategy:** Locale-prefix routing via next-intl. Language toggle persists via cookie. `html[dir]` attribute swapped globally. All CSS uses logical properties (`padding-inline-start`, `margin-block-end`).

---

## 3. User Flows

### Flow 1 — Discovery to Order (Primary conversion)
Instagram ad (UTM tracked) → `/` Hero CTA → `/shop` browse grid → `/shop/[slug]` read lore + macros → `/order` fill form → Confirmation screen + WhatsApp deep link CTA.

### Flow 2 — Nutrition Researcher (SEO organic)
Google search "high protein snacks Egypt" → `/nutrition` macro hub → comparison table → `/shop/[slug]` deep dive → `/order` converts.

### Flow 3 — Arabic Returning Customer (Retention)
Direct visit → language toggle EN→AR → full RTL site at `/ar/*` → `/ar/shop/[slug]` → `/ar/order` RTL form → reorder complete.

---

## 4. Data Models (Sanity Schemas)

### Category
```typescript
{
  name: { en: string, ar: string }
  slug: string                    // e.g., "muscle", "weight-loss"
  goalTag: 'pre-workout' | 'weight-loss' | 'muscle' | 'energy'
  // Note: Product.category drives the FilterBar chips.
  // Product.tags[] is a secondary multi-select for additional attributes.
}
```

### Product
```typescript
{
  slug: string                    // Single Latin slug — used in both /en/* and /ar/* routes
                                  // e.g., "pharaoh-power-bar" → /en/shop/pharaoh-power-bar AND /ar/shop/pharaoh-power-bar
                                  // No separate Arabic slug — Arabic content is served from locale, not URL
  name: { en: string, ar: string }
  tagline: { en: string, ar: string }
  description: { en: PortableText, ar: PortableText }
  pharaohLore: { en: PortableText, ar: PortableText }
  images: SanityImage[]
  price: number                   // EGP
  category: Reference<Category>
  nutrition: Reference<NutritionFacts>
  tags: ('pre-workout' | 'weight-loss' | 'muscle')[]
  available: boolean
  featured: boolean               // shows on homepage
  seo: SEOMeta
}
```

### NutritionFacts
```typescript
{
  servingSize: string             // "45g / 1 bar"
  calories: number
  protein: number                 // grams
  carbs: number
  fat: number
  fiber: number
  sugar: number
  sodium: number                  // mg
  ingredients: { en: string, ar: string }
  allergens: ('gluten' | 'nuts' | 'dairy' | 'soy')[]
  certifications: string[]        // "Halal", "No Preservatives"
}
```

### BlogPost
```typescript
{
  slug: string
  title: { en: string, ar: string }
  body: { en: PortableText, ar: PortableText }
  coverImage: SanityImage
  publishedAt: datetime
  author: {
    name: { en: string, ar: string }
    bio?: { en: string, ar: string }
    photo?: SanityImage
  }
  relatedProducts: Reference<Product>[]
  seo: SEOMeta
}
```

### GymPartner
```typescript
{
  name: string
  city: 'Cairo' | 'Alexandria' | 'Other'
  address: { en: string, ar: string }
  mapUrl: string                  // Google Maps link
  logo: SanityImage
}
```

### PopUpEvent
```typescript
{
  title: { en: string, ar: string }
  date: datetime
  endDate?: datetime
  location: { en: string, ar: string }
  city: 'Cairo' | 'Alexandria' | 'Other'
  active: boolean                 // hide past events
}
```

### SEOMeta (embedded object)
```typescript
{
  metaTitle: { en: string, ar: string }
  metaDescription: { en: string, ar: string }
  ogImage: SanityImage
}
```

---

## 5. API Requirements

### POST /api/contact (Route Handler)
- **Method:** POST
- **Auth:** Google Service Account (same as `/api/order`) — server-side only
- **Input:** `{ name: string, email: string, phone?: string, type: 'general' | 'b2b' | 'press' | 'other', company?: string, message: string, locale: 'en' | 'ar' }`
- **Action:** Appends row to "Contact" tab in the same Google Sheet as orders
- **Columns:** Timestamp | Name | Email | Phone | Type | Company | Message | Locale
- **Response:** `{ success: true }` or `{ error: string }`
- **Rate limiting:** 3 req/min per IP via Netlify Edge middleware

### Sanity GROQ Queries (build-time, read-only)
| Query | Used by |
|---|---|
| `getAllProducts(locale)` | `/shop`, homepage featured grid |
| `getProductBySlug(slug, locale)` | `/shop/[slug]` |
| `getAllBlogPosts(locale)` | `/blog` |
| `getBlogPostBySlug(slug, locale)` | `/blog/[slug]` |
| `getAllGymPartners()` | `/where-to-find` |
| `getAllPopUpEvents()` | `/where-to-find` (active events only, sorted by date) |
| `getNutritionComparison()` | `/nutrition` |

All queries called at build time with ISR. Sanity CDN handles caching.

**ISR revalidation periods:**
| Content type | `revalidate` | Rationale |
|---|---|---|
| Products | `3600` (1 hour) | Availability and price can change |
| Blog posts | `86400` (24 hours) | Infrequent updates |
| Gym partners | `86400` (24 hours) | Rarely changes |
| Pop-up events | `3600` (1 hour) | Time-sensitive |
| Homepage | `3600` (1 hour) | Inherits product/event freshness |

Additionally, Sanity webhook triggers an on-demand `revalidateTag` per document type on every publish, overriding the time-based interval immediately.

### POST /api/order (Route Handler)
- **Method:** POST
- **Auth:** Google Service Account via env var — server-side only, never exposed to client
- **Input:** `{ name: string, phone: string, city: string, products: Array<{ productId: string, name: string, qty: number }>, notes: string, locale: 'en' | 'ar' }`
- **Action:** Appends row to Google Sheet via Sheets API v4
- **Columns:** Timestamp | Name | Phone | City | Products | Notes | Locale | Source
- **Products serialization:** Multi-product orders serialized as comma-delimited string in the Products column, e.g. `"Pharaoh Power Bar x2, Fit Clusters x1"`
- **Response:** `{ success: true }` or `{ error: string }`
- **Rate limiting:** 5 req/min per IP via Netlify Edge middleware

### Netlify Edge Functions
| Function | Purpose |
|---|---|
| Locale detection | Auto-redirect `/` → `/en` or `/ar` based on `Accept-Language` |
| Rate limiter | Protect `POST /api/order` |
| Studio auth guard | Password-protect `/studio` route |

### Sanity → Netlify Webhook
Sanity document publish event triggers Netlify build hook URL. `next/cache` revalidateTag per content type. Stale-while-revalidate fallback during rebuild.

---

## 6. Component Inventory (36 components)

### Layout (5)
- `RootLayout` — HTML shell, dir="rtl/ltr", font loading, theme vars
- `Navbar` — Logo, nav links, LangToggle, mobile hamburger, Order CTA
- `Footer` — Links, socials, brand tagline, bilingual columns
- `PageWrapper` — Max-width container, padding, RTL-aware
- `MobileMenu` — Slide-in drawer, full-screen overlay

### Navigation (4)
- `NavLink` — Active state, locale-aware href, hover underline
- `LangToggle` — EN ↔ AR switcher, persists via cookie, updates dir attr
- `Breadcrumb` — RTL-safe separators, Schema.org JSON-LD baked in
- `BackToTop` — Floating button, appears after 400px scroll

### Product (8)
- `ProductCard` — Image, name, price (EGP), macro badge, hover CTA
- `ProductGrid` — Responsive 3-col grid, filter/sort controls
- `ProductHero` — Full-bleed image, name, tagline, pharaoh badge
- `ProductGallery` — Thumbnail strip + main image, touch swipe
- `NutritionLabel` — FDA-style facts panel, bilingual, animated fill bars
- `MacroBadge` — Protein / Cal / Fat pills — color-coded
- `PharaohLoreBlock` — Full-width editorial section, gold accent, radial glow
- `RelatedProducts` — Horizontal scroll row of ProductCards

### Shop (4)
- `FilterBar` — Goal filter chips: All / Muscle / Weight Loss / Energy
- `SortDropdown` — Price / Protein / Calories — bilingual labels
- `EmptyState` — No results illustration + reset CTA
- `ProductCount` — "Showing 3 products" — locale-aware plurals

### Order Form (5)
- `OrderForm` — Parent form, validation via Zod, submit handler, RTL layout
- `ProductSelector` — Checkbox list with qty steppers
- `FormField` — Input/select with label, error state, RTL-aware
- `SubmitButton` — Loading spinner, disabled state, success flash
- `OrderConfirmation` — Success screen, order summary, WhatsApp deep link

### Nutrition (1)
- `MacroCalculator` — Stateful widget: weight input + goal selector → daily protein target → product recommendation. Client-side only.

### UI Primitives (9)
- `Button` — Primary / Secondary / Ghost variants, sm/md/lg sizes
- `Badge` — Tag pill — gold/dark/success/error, bilingual text
- `SectionHeader` — Heading + subtitle + gold divider line
- `PharaohPattern` — SVG geometric border divider
- `ImageOptimized` — next/image wrapper with aspect ratio + blur placeholder
- `RichText` — Renders Sanity portable text, RTL-aware prose
- `LoadingSkeleton` — Shimmer placeholders for product/blog cards
- `Toast` — Success/error notifications, RTL position-aware (4s auto-dismiss)
- `SEOHead` — next/head wrapper: title, desc, OG, hreflang tags

---

## 7. Page Templates

### Homepage (`/[locale]`)
**Sections (top to bottom):**
1. Navbar
2. Hero — full viewport, Playfair Display headline, CTA button, product background image
3. Macro Trust Bar — "20g+ Protein · Under 150 Cal · Halal · Nile-Sourced" chips
4. Featured Products — 3-column ProductCard grid (featured: true from Sanity)
5. Brand Story Strip — short editorial + CTA to /about
6. Where to Find — Jumia logo, gym partner logos, pop-up event dates
7. Footer

### Product Catalog (`/[locale]/shop`)
- FilterBar (goal chips) + SortDropdown
- ProductCount
- ProductGrid — 3-col (desktop), 2-col (tablet), 1-col (mobile)
- EmptyState if no results

### Product Detail (`/[locale]/shop/[slug]`)
- Breadcrumb
- **Above fold (2-col split):** ProductGallery (left) + name/price/macros/CTA/NutritionLabel (right)
- PharaohLoreBlock — full-width editorial
- Ingredients + Allergens section
- RelatedProducts horizontal scroll

### Order Page (`/[locale]/order`)
- Centered single-column layout, max-width 480px
- "Place Your Order" heading + WhatsApp confirmation note
- OrderForm: name, phone (WhatsApp), city, ProductSelector, notes
- SubmitButton → OrderConfirmation

### Nutrition Hub (`/[locale]/nutrition`)
- SectionHeader
- Full comparison table (all products × all macros)
- `MacroCalculator` widget:
  - **Inputs:** body weight (kg toggle/lbs), goal selector (Muscle Gain / Weight Loss / Maintenance)
  - **Formula:** `dailyProtein = weight_kg × multiplier` where multiplier = 2.2g (muscle) / 1.6g (weight loss) / 1.2g (maintenance)
  - **Output:** Daily protein target in grams + "You'd need X servings/day" message
  - **Product recommendation:** maps target to the product with highest protein per EGP value
  - **Implementation:** Client-side only — pure calculation, no server round-trip
  - **Component:** `MacroCalculator` (in Nutrition group, Section 6)

### Blog Listing (`/[locale]/blog`)
- SectionHeader "The Pharaoh Files"
- 2-col card grid per article: category label · cover image · title · author name · date

### Blog Article (`/[locale]/blog/[slug]`)
- Article hero image
- Title + author name + author photo (small) + date (displayed as metadata row)
- Bilingual body via RichText
- RelatedProducts inline CTA

### Contact Page (`/[locale]/contact`)
- SectionHeader "Get in Touch"
- Two-column layout: contact info (left) + form (right)
- **Form fields:** Name, Email, Phone (optional), Type selector (General / B2B Partnership / Press / Other), Message
- **Submission:** POST to `/api/contact` → appends to separate Google Sheet tab "Contact"
- **B2B fields:** When Type = "B2B Partnership", an additional Company Name field appears
- **Confirmation:** Inline success message, no page redirect

---

## 8. Design System

**Theme:** Obsidian Gold — Minimal · Bold · Luxury

### Color Palette
| Token | Value | Usage |
|---|---|---|
| `--color-bg` | `#0C0C0E` | Page background |
| `--color-surface-1` | `#141418` | Navbar, footer |
| `--color-surface-2` | `#1A1A1F` | Cards, panels |
| `--color-surface-3` | `#242429` | Inputs, chips |
| `--color-border` | `#2E2E36` | All borders |
| `--color-text-primary` | `#F5F0E8` | Main body text |
| `--color-text-secondary` | `#A09A8E` | Supporting text |
| `--color-text-muted` | `#5C5750` | Placeholders |
| `--color-primary` | `#C9A84C` | Gold — CTAs, accents |
| `--color-primary-light` | `#E8C96E` | Hover states |
| `--color-primary-dark` | `#A0812A` | Active/pressed |
| `--color-success` | `#4A7C59` | Confirmations |
| `--color-error` | `#8B3A3A` | Form errors |

### Typography
| Level | Font (EN) | Font (AR) | Size | Weight |
|---|---|---|---|---|
| Display XL | Playfair Display | Amiri | clamp(48px, 7vw, 72px) | 700 |
| Display | Playfair Display | Amiri | clamp(36px, 5vw, 56px) | 700 |
| H1 | Playfair Display | Amiri | clamp(28px, 4vw, 40px) | 600 |
| H2 | Inter | Inter | clamp(22px, 3vw, 32px) | 600 |
| H3 | Inter | Inter | 24px | 600 |
| H4 | Inter | Inter | 20px | 600 |
| Body L | Inter | Inter | 18px | 300 |
| Body | Inter | Inter | 16px | 400 |
| Caption | Inter | Inter | 11px | 600 / tracking ultra |
| Mono / Data | JetBrains Mono | JetBrains Mono | 12–14px | 400/500 |

**Arabic font note:** Playfair Display has no Arabic glyphs. `font-family` for display headings is `'Playfair Display', 'Amiri', serif`. In RTL mode (`html[dir="rtl"]`), override display headings to `font-family: 'Amiri', serif` via Tailwind's `rtl:` variant.

**JetBrains Mono usage:** Nutrition values in `NutritionLabel` and `MacroCalculator` output (protein targets, calorie counts). Gives a "data readout" aesthetic — precise and scientific.

### Spacing — 8px Base Grid
4 · 8 · 12 · 16 · 20 · 24 · 32 · 40 · 48 · 64 · 80 · 96 · 128 · 160px

### Animation
| Token | Value | Usage |
|---|---|---|
| `--ease-standard` | cubic-bezier(0.25, 0.1, 0.25, 1.0) | Most UI transitions |
| `--ease-spring` | cubic-bezier(0.34, 1.56, 0.64, 1.0) | Card hover, macro bars |
| `--ease-out` | cubic-bezier(0.0, 0.0, 0.2, 1.0) | Elements entering |
| `--duration-fast` | 150ms | Hover states |
| `--duration-normal` | 300ms | Menus, cards |
| `--duration-slow` | 500ms | Page transitions |

**Principle:** Motion should feel deliberate and regal — not snappy. `prefers-reduced-motion` fully respected.

### Exported Files
- `design-system/tokens.json` — W3C Design Tokens format
- `design-system/globals.css` — CSS custom properties + utility classes

---

## 9. Performance Budgets

| Metric | Target | Google Threshold |
|---|---|---|
| LCP | < 2.0s | Good: < 2.5s |
| INP | < 100ms | Good: < 200ms |
| CLS | < 0.05 | Good: < 0.1 |
| TTFB | < 200ms | Good: < 800ms |
| FCP | < 1.2s | Good: < 1.8s |
| JS initial bundle | < 80 kB | — |
| JS total | < 200 kB | — |
| CSS | < 15 kB | — |
| Images (per product) | < 120 kB | — |
| Fonts | < 40 kB | — |

**Strategy:**
- Pages pre-built at deploy time (ISR), served from Netlify CDN edge
- `next/image` auto WebP/AVIF with blur placeholder
- `next/font` with latin+arabic subset, zero layout shift
- No UI component library — all custom, no dead code
- Dynamic imports for OrderForm and Sanity Studio
- **Egyptian mobile baseline:** 3G design — hero image < 40 kB, blur placeholder immediate

---

## 10. SEO Structure

### URL Patterns
```
/en/                               → Homepage (EN)
/ar/                               → Homepage (AR)
/en/shop/pharaoh-power-bar         → Product (EN slug)
/ar/shop/pharaoh-power-bar         → Product (same Latin slug, Arabic content)
/en/blog/high-protein-snacks-egypt → Blog post
/en/nutrition                      → Nutrition hub
/en/order                          → Order page
```

### Meta Templates

**Homepage:**
- Title: `"Pharaoh Fit — High Protein Egyptian Snacks | 20g Protein Under 150 Cal"`
- Description: `"Fuel like a pharaoh. High-protein, low-calorie snacks made from Nile-sourced ingredients. Shop Power Bars, Clusters & Protein Bites. Delivered in Cairo & Alexandria."`

**Product page:**
- Title: `"[Product Name] — [Protein]g Protein, [Cal] Cal | Pharaoh Fit"`
- Description: `"[Tagline]. [Protein]g protein, [Cal] calories per serving. Made with [key ingredient]. Order online — EGP [price]. Delivered in Egypt."`

**Blog post:**
- Title: `"[Article Title] | Pharaoh Fit Blog"`
- Description: First 155 chars of article body

### Structured Data (JSON-LD)
| Page | Schemas |
|---|---|
| Homepage | `Organization`, `WebSite` (SearchAction), `BreadcrumbList` |
| Product | `Product` (name, price, offers), `NutritionInformation`, `BreadcrumbList` |
| Blog post | `Article`, `Person` (author), `BreadcrumbList` |
| Nutrition hub | `FAQPage`, `ItemList` |

### hreflang
Every page includes:
```html
<link rel="alternate" hreflang="en" href="https://pharaohfit.com/en/..." />
<link rel="alternate" hreflang="ar" href="https://pharaohfit.com/ar/..." />
<link rel="alternate" hreflang="x-default" href="https://pharaohfit.com/en/..." />
```

### Target Keywords
- Primary (EN): "high protein snacks egypt", "protein bar cairo", "low calorie snacks egypt", "gym snacks egypt", "halal protein bar"
- Primary (AR): "سناكس بروتين مصر", "وجبات خفيفة بروتين", "بروتين بار القاهرة"
- Long-tail: "protein snacks alexandria", "20g protein bar egypt", "healthy snacks for gym egypt"

Arabic routes indexed separately by Google — effectively doubles organic search surface area.

---

## 11. Accessibility Requirements (WCAG AA)

| Check | Implementation |
|---|---|
| Contrast: text on BG | 12.6:1 — AAA |
| Contrast: gold on BG | 7.2:1 — AA Large |
| Contrast: text on surface | 4.8:1 — AA |
| Contrast: black on gold (CTAs) | 9.1:1 — AAA |
| Focus rings | 2px gold outline, 3px offset |
| Skip-to-content link | Hidden, visible on focus |
| Alt text | All images via Sanity alt field (required) |
| RTL | `dir="rtl"` on `<html>`, `lang="ar"` on AR blocks |
| Form labels | All inputs via `htmlFor` association |
| Error messages | `aria-live="polite"` region |
| Reduced motion | All animations disabled via `prefers-reduced-motion` |
| Touch targets | Minimum 44×44px on all interactive elements |
| Keyboard navigation | Full tab order on order form and nav |

---

## Implementation Notes

1. **Sanity locale strategy:** All text fields use `{ en: string, ar: string }` — single document per product, no duplicate documents per language. Queries accept `locale` param and return the correct string.

2. **RTL implementation:** CSS logical properties used throughout (`padding-inline`, `margin-block`, `inset-inline-start`). No directional overrides per locale — works automatically.

3. **Order flow security:** Google Service Account credentials stored in Netlify environment variables only. The `POST /api/order` route handler runs server-side. The client never sees credentials.

4. **CMS rebuild:** Sanity webhook fires on document publish → Netlify build hook → full ISR rebuild. Average rebuild time for this site size: ~45 seconds. Stale content shown during rebuild (acceptable for a snack brand).

5. **Sanity Studio:** Deployed at `/studio` as an embedded Next.js route. Protected by HTTP Basic Auth enforced in a Netlify Edge Function: the function reads the `Authorization` header, decodes Base64 credentials, and compares against `STUDIO_USER` and `STUDIO_PASSWORD` env vars. On failure, responds with `401` and `WWW-Authenticate: Basic realm="Studio"`. The browser's native Basic Auth dialog prompts on first visit; the browser caches credentials for the session. Credentials are delivered to editors out-of-band (e.g., via 1Password shared vault). Not indexed by search engines (`robots: noindex, nofollow` meta tag on the studio route).
