# Pharaoh Fit E-Commerce Implementation Plan

> **For agentic workers:** REQUIRED: Use superpowers:subagent-driven-development (if subagents available) or superpowers:executing-plans to implement this plan. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a bilingual (AR/EN) headless e-commerce site for Pharaoh Fit — protein snack brand — with product catalog, order form → Google Sheets, and full Obsidian Gold design system.

**Architecture:** Next.js 14 App Router with ISR, Sanity CMS for content, Netlify for hosting. All pages pre-rendered at build time. Orders submitted server-side to Google Sheets. Netlify Edge Functions handle locale detection, rate limiting, and studio auth.

**Tech Stack:** Next.js 14, Sanity, Tailwind CSS, next-intl, React Hook Form + Zod, Google Sheets API v4, Netlify Edge Functions.

**Spec:** `docs/superpowers/specs/2026-03-12-pharaoh-fit-design.md`

---

## File Map

```
pharaoh-fit/
├── next.config.ts
├── tailwind.config.ts
├── netlify.toml
├── .env.local.example
├── messages/en.json
├── messages/ar.json
├── sanity/
│   ├── sanity.config.ts
│   ├── client.ts
│   ├── schemas/index.ts
│   ├── schemas/category.ts
│   ├── schemas/product.ts
│   ├── schemas/nutritionFacts.ts
│   ├── schemas/blogPost.ts
│   ├── schemas/gymPartner.ts
│   ├── schemas/popUpEvent.ts
│   ├── schemas/seoMeta.ts
│   └── queries/index.ts
├── src/
│   ├── i18n.ts
│   ├── middleware.ts
│   ├── types/index.ts
│   ├── lib/
│   │   ├── google-sheets.ts
│   │   └── rate-limit.ts
│   ├── app/
│   │   ├── layout.tsx
│   │   ├── [locale]/layout.tsx
│   │   ├── [locale]/page.tsx
│   │   ├── [locale]/shop/page.tsx
│   │   ├── [locale]/shop/[slug]/page.tsx
│   │   ├── [locale]/order/page.tsx
│   │   ├── [locale]/nutrition/page.tsx
│   │   ├── [locale]/blog/page.tsx
│   │   ├── [locale]/blog/[slug]/page.tsx
│   │   ├── [locale]/about/page.tsx
│   │   ├── [locale]/where-to-find/page.tsx
│   │   ├── [locale]/contact/page.tsx
│   │   ├── api/order/route.ts
│   │   ├── api/contact/route.ts
│   │   ├── api/revalidate/route.ts
│   │   └── studio/[[...index]]/page.tsx
│   └── components/
│       ├── layout/Navbar.tsx
│       ├── layout/Footer.tsx
│       ├── layout/MobileMenu.tsx
│       ├── layout/PageWrapper.tsx
│       ├── navigation/LangToggle.tsx
│       ├── navigation/Breadcrumb.tsx
│       ├── navigation/BackToTop.tsx
│       ├── product/ProductCard.tsx
│       ├── product/ProductGrid.tsx
│       ├── product/ProductGallery.tsx
│       ├── product/NutritionLabel.tsx
│       ├── product/MacroBadge.tsx
│       ├── product/PharaohLoreBlock.tsx
│       ├── product/RelatedProducts.tsx
│       ├── shop/FilterBar.tsx
│       ├── shop/SortDropdown.tsx
│       ├── shop/EmptyState.tsx
│       ├── order/OrderForm.tsx
│       ├── order/ProductSelector.tsx
│       ├── order/OrderConfirmation.tsx
│       ├── nutrition/MacroCalculator.tsx
│       └── ui/{Button,Badge,SectionHeader,RichText,Toast,LoadingSkeleton,SEOHead}.tsx
├── netlify/edge-functions/
│   ├── locale-detection.ts
│   ├── rate-limiter.ts
│   └── studio-auth.ts
└── __tests__/
    ├── lib/google-sheets.test.ts
    ├── api/order.test.ts
    ├── components/MacroCalculator.test.tsx
    └── components/OrderForm.test.tsx
```

---

## Chunk 1: Project Scaffold & Configuration

### Task 1: Bootstrap Next.js project

**Files:**
- Create: `next.config.ts`
- Create: `tailwind.config.ts`
- Create: `.env.local.example`
- Create: `netlify.toml`

- [ ] **Step 1: Create Next.js app**
```bash
npx create-next-app@latest pharaoh-fit \
  --typescript --tailwind --eslint --app \
  --no-src-dir --import-alias "@/*"
cd pharaoh-fit
```

- [ ] **Step 2: Install dependencies**
```bash
npm install next-intl @sanity/client @sanity/image-url sanity \
  react-hook-form @hookform/resolvers zod \
  googleapis @google-auth/auth-library \
  @portabletext/react
```

- [ ] **Step 3: Write `next.config.ts`**
```ts
import { withNextIntl } from 'next-intl/plugin'

const nextConfig = withNextIntl('./src/i18n.ts')({
  images: {
    remotePatterns: [{ hostname: 'cdn.sanity.io' }],
  },
})

export default nextConfig
```

- [ ] **Step 4: Write `tailwind.config.ts`**
```ts
import type { Config } from 'tailwindcss'

export default {
  content: ['./src/**/*.{ts,tsx}', './app/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bg:      '#0C0C0E',
        surface: { 1: '#141418', 2: '#1A1A1F', 3: '#242429' },
        border:  '#2E2E36',
        text: {
          primary:   '#F5F0E8',
          secondary: '#A09A8E',
          muted:     '#5C5750',
          inverse:   '#0C0C0E',
        },
        gold: {
          DEFAULT: '#C9A84C',
          light:   '#E8C96E',
          dark:    '#A0812A',
          200:     '#E8C96E',
          300:     '#D4A843',
          400:     '#C9A84C',
          600:     '#A0812A',
          700:     '#7A6020',
        },
        success: '#4A7C59',
        warning: '#C9843C',
        error:   '#8B3A3A',
      },
      fontFamily: {
        display: ["'Playfair Display'", 'Georgia', 'serif'],
        body:    ["'Inter'", 'system-ui', 'sans-serif'],
        mono:    ["'JetBrains Mono'", 'monospace'],
        amiri:   ["'Amiri'", 'serif'],
      },
      spacing: {
        '18': '72px', '22': '88px',
      },
    },
  },
  plugins: [],
} satisfies Config
```

- [ ] **Step 5: Write `.env.local.example`**
```bash
# Sanity
NEXT_PUBLIC_SANITY_PROJECT_ID=
NEXT_PUBLIC_SANITY_DATASET=production
SANITY_API_TOKEN=

# Google Sheets
GOOGLE_SERVICE_ACCOUNT_EMAIL=
GOOGLE_PRIVATE_KEY=
GOOGLE_SHEET_ID=

# Netlify Studio Auth
STUDIO_USER=
STUDIO_PASSWORD=

# Sanity Webhook
SANITY_WEBHOOK_SECRET=
```

- [ ] **Step 6: Write `netlify.toml`**
```toml
[build]
  command = "npm run build"
  publish = ".next"

[[plugins]]
  package = "@netlify/plugin-nextjs"

[[edge_functions]]
  path = "/"
  function = "locale-detection"

[[edge_functions]]
  path = "/api/order"
  function = "rate-limiter"

[[edge_functions]]
  path = "/api/contact"
  function = "rate-limiter"

[[edge_functions]]
  path = "/studio/*"
  function = "studio-auth"
```

- [ ] **Step 7: Commit**
```bash
git add .
git commit -m "feat: bootstrap Next.js project with Tailwind and Netlify config"
```

---

### Task 2: i18n setup

**Files:**
- Create: `src/i18n.ts`
- Create: `src/middleware.ts`
- Create: `messages/en.json`
- Create: `messages/ar.json`

- [ ] **Step 1: Write `src/i18n.ts`**
```ts
import { getRequestConfig } from 'next-intl/server'

export default getRequestConfig(async ({ locale }) => ({
  messages: (await import(`../messages/${locale}.json`)).default,
}))
```

- [ ] **Step 2: Write `src/middleware.ts`**
```ts
import createMiddleware from 'next-intl/middleware'

export default createMiddleware({
  locales: ['en', 'ar'],
  defaultLocale: 'en',
  localePrefix: 'always',
})

export const config = {
  matcher: ['/((?!api|studio|_next|.*\\..*).*)'],
}
```

- [ ] **Step 3: Write `messages/en.json`**
```json
{
  "nav": {
    "shop": "Shop",
    "about": "About",
    "nutrition": "Nutrition",
    "blog": "Blog",
    "contact": "Contact",
    "order": "Order Now"
  },
  "shop": {
    "title": "Shop All Products",
    "filter_all": "All",
    "filter_muscle": "Muscle",
    "filter_weight_loss": "Weight Loss",
    "filter_energy": "Energy",
    "sort_protein": "Protein",
    "sort_price": "Price",
    "sort_calories": "Calories",
    "showing": "{count} products"
  },
  "order": {
    "title": "Place Your Order",
    "subtitle": "We'll confirm via WhatsApp within 24 hours",
    "name": "Full Name",
    "phone": "Phone (WhatsApp)",
    "city": "City",
    "notes": "Notes (optional)",
    "submit": "Place Order",
    "success": "Order submitted! We'll confirm via WhatsApp.",
    "error": "Something went wrong. Please try again."
  },
  "nutrition": {
    "title": "Nutrition Hub",
    "subtitle": "Compare all products. Know your macros. Fuel smart.",
    "calculator_title": "Macro Calculator",
    "weight_label": "Your weight",
    "goal_muscle": "Muscle Gain",
    "goal_loss": "Weight Loss",
    "goal_maintenance": "Maintenance",
    "result": "Daily protein target: {grams}g"
  },
  "blog": {
    "title": "The Pharaoh Files"
  },
  "contact": {
    "title": "Get in Touch",
    "type_general": "General",
    "type_b2b": "B2B Partnership",
    "type_press": "Press",
    "type_other": "Other",
    "submit": "Send Message",
    "success": "Message sent! We'll be in touch soon."
  },
  "common": {
    "view_product": "View Product",
    "order_now": "Order Now",
    "egp": "EGP",
    "protein": "Protein",
    "calories": "Calories",
    "carbs": "Carbs",
    "fat": "Fat",
    "fiber": "Fiber"
  }
}
```

- [ ] **Step 4: Write `messages/ar.json`** — mirror structure with Arabic values
```json
{
  "nav": {
    "shop": "المتجر",
    "about": "عن العلامة",
    "nutrition": "التغذية",
    "blog": "المدونة",
    "contact": "تواصل معنا",
    "order": "اطلب الآن"
  },
  "shop": {
    "title": "تسوق جميع المنتجات",
    "filter_all": "الكل",
    "filter_muscle": "بناء العضلات",
    "filter_weight_loss": "إنقاص الوزن",
    "filter_energy": "طاقة",
    "sort_protein": "بروتين",
    "sort_price": "السعر",
    "sort_calories": "سعرات",
    "showing": "{count} منتجات"
  },
  "order": {
    "title": "قدّم طلبك",
    "subtitle": "سنؤكد عبر واتساب خلال 24 ساعة",
    "name": "الاسم الكامل",
    "phone": "رقم الهاتف (واتساب)",
    "city": "المدينة",
    "notes": "ملاحظات (اختياري)",
    "submit": "إرسال الطلب",
    "success": "تم إرسال طلبك! سنتواصل عبر واتساب.",
    "error": "حدث خطأ. يرجى المحاولة مجدداً."
  },
  "nutrition": {
    "title": "مركز التغذية",
    "subtitle": "قارن جميع المنتجات. اعرف ماكروك. تغذى بذكاء.",
    "calculator_title": "حاسبة الماكرو",
    "weight_label": "وزنك",
    "goal_muscle": "بناء العضلات",
    "goal_loss": "إنقاص الوزن",
    "goal_maintenance": "الحفاظ على الوزن",
    "result": "هدف البروتين اليومي: {grams}g"
  },
  "blog": {
    "title": "ملفات الفرعون"
  },
  "contact": {
    "title": "تواصل معنا",
    "type_general": "عام",
    "type_b2b": "شراكة تجارية",
    "type_press": "صحافة",
    "type_other": "أخرى",
    "submit": "إرسال الرسالة",
    "success": "تم الإرسال! سنتواصل معك قريباً."
  },
  "common": {
    "view_product": "عرض المنتج",
    "order_now": "اطلب الآن",
    "egp": "ج.م",
    "protein": "بروتين",
    "calories": "سعرات",
    "carbs": "كربوهيدرات",
    "fat": "دهون",
    "fiber": "ألياف"
  }
}
```

- [ ] **Step 5: Commit**
```bash
git add .
git commit -m "feat: add next-intl i18n with EN/AR message files"
```

---

## Chunk 2: Sanity Schemas & Queries

### Task 3: Sanity schemas

**Files:**
- Create: `sanity/sanity.config.ts`
- Create: `sanity/client.ts`
- Create: `sanity/schemas/seoMeta.ts`
- Create: `sanity/schemas/category.ts`
- Create: `sanity/schemas/nutritionFacts.ts`
- Create: `sanity/schemas/product.ts`
- Create: `sanity/schemas/blogPost.ts`
- Create: `sanity/schemas/gymPartner.ts`
- Create: `sanity/schemas/popUpEvent.ts`
- Create: `sanity/schemas/index.ts`

- [ ] **Step 1: Write `sanity/client.ts`**
```ts
import { createClient } from '@sanity/client'
import imageUrlBuilder from '@sanity/image-url'

export const client = createClient({
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID!,
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET ?? 'production',
  apiVersion: '2024-01-01',
  useCdn: true,
})

const builder = imageUrlBuilder(client)
export const urlFor = (source: any) => builder.image(source)
```

- [ ] **Step 2: Write `sanity/schemas/seoMeta.ts`**
```ts
import { defineField, defineType } from 'sanity'

export const seoMeta = defineType({
  name: 'seoMeta',
  title: 'SEO Meta',
  type: 'object',
  fields: [
    defineField({ name: 'metaTitle', type: 'object', fields: [
      { name: 'en', type: 'string', title: 'Title (EN)' },
      { name: 'ar', type: 'string', title: 'Title (AR)' },
    ]}),
    defineField({ name: 'metaDescription', type: 'object', fields: [
      { name: 'en', type: 'string', title: 'Description (EN)' },
      { name: 'ar', type: 'string', title: 'Description (AR)' },
    ]}),
    defineField({ name: 'ogImage', type: 'image', title: 'OG Image' }),
  ],
})
```

- [ ] **Step 3: Write `sanity/schemas/category.ts`**
```ts
import { defineField, defineType } from 'sanity'

export const category = defineType({
  name: 'category',
  title: 'Category',
  type: 'document',
  fields: [
    defineField({ name: 'slug', type: 'slug', title: 'Slug', options: { source: 'goalTag' } }),
    defineField({ name: 'name', type: 'object', fields: [
      { name: 'en', type: 'string', title: 'Name (EN)' },
      { name: 'ar', type: 'string', title: 'Name (AR)' },
    ]}),
    defineField({
      name: 'goalTag', type: 'string', title: 'Goal Tag',
      options: { list: ['pre-workout', 'weight-loss', 'muscle', 'energy'] },
    }),
  ],
})
```

- [ ] **Step 4: Write `sanity/schemas/nutritionFacts.ts`**
```ts
import { defineField, defineType } from 'sanity'

export const nutritionFacts = defineType({
  name: 'nutritionFacts',
  title: 'Nutrition Facts',
  type: 'document',
  fields: [
    defineField({ name: 'servingSize', type: 'string' }),
    defineField({ name: 'calories', type: 'number' }),
    defineField({ name: 'protein', type: 'number' }),
    defineField({ name: 'carbs', type: 'number' }),
    defineField({ name: 'fat', type: 'number' }),
    defineField({ name: 'fiber', type: 'number' }),
    defineField({ name: 'sugar', type: 'number' }),
    defineField({ name: 'sodium', type: 'number' }),
    defineField({ name: 'ingredients', type: 'object', fields: [
      { name: 'en', type: 'text', title: 'Ingredients (EN)' },
      { name: 'ar', type: 'text', title: 'Ingredients (AR)' },
    ]}),
    defineField({
      name: 'allergens', type: 'array',
      of: [{ type: 'string' }],
      options: { list: ['gluten', 'nuts', 'dairy', 'soy'] },
    }),
    defineField({ name: 'certifications', type: 'array', of: [{ type: 'string' }] }),
  ],
})
```

- [ ] **Step 5: Write `sanity/schemas/product.ts`**
```ts
import { defineField, defineType } from 'sanity'

export const product = defineType({
  name: 'product',
  title: 'Product',
  type: 'document',
  fields: [
    defineField({ name: 'slug', type: 'slug', title: 'Slug', options: { source: 'name.en' }, validation: r => r.required() }),
    defineField({ name: 'name', type: 'object', fields: [
      { name: 'en', type: 'string', title: 'Name (EN)', validation: (r: any) => r.required() },
      { name: 'ar', type: 'string', title: 'Name (AR)', validation: (r: any) => r.required() },
    ]}),
    defineField({ name: 'tagline', type: 'object', fields: [
      { name: 'en', type: 'string' }, { name: 'ar', type: 'string' },
    ]}),
    defineField({ name: 'description', type: 'object', fields: [
      { name: 'en', type: 'array', of: [{ type: 'block' }] },
      { name: 'ar', type: 'array', of: [{ type: 'block' }] },
    ]}),
    defineField({ name: 'pharaohLore', type: 'object', fields: [
      { name: 'en', type: 'array', of: [{ type: 'block' }] },
      { name: 'ar', type: 'array', of: [{ type: 'block' }] },
    ]}),
    defineField({ name: 'images', type: 'array', of: [{ type: 'image', options: { hotspot: true } }] }),
    defineField({ name: 'price', type: 'number', title: 'Price (EGP)', validation: r => r.required() }),
    defineField({ name: 'category', type: 'reference', to: [{ type: 'category' }] }),
    defineField({ name: 'nutrition', type: 'reference', to: [{ type: 'nutritionFacts' }] }),
    defineField({
      name: 'tags', type: 'array', of: [{ type: 'string' }],
      options: { list: ['pre-workout', 'weight-loss', 'muscle'] },
    }),
    defineField({ name: 'available', type: 'boolean', initialValue: true }),
    defineField({ name: 'featured', type: 'boolean', initialValue: false }),
    defineField({ name: 'seo', type: 'seoMeta' }),
  ],
})
```

- [ ] **Step 6: Write `sanity/schemas/blogPost.ts`**
```ts
import { defineField, defineType } from 'sanity'

export const blogPost = defineType({
  name: 'blogPost',
  title: 'Blog Post',
  type: 'document',
  fields: [
    defineField({ name: 'slug', type: 'slug', options: { source: 'title.en' }, validation: r => r.required() }),
    defineField({ name: 'title', type: 'object', fields: [
      { name: 'en', type: 'string' }, { name: 'ar', type: 'string' },
    ]}),
    defineField({ name: 'body', type: 'object', fields: [
      { name: 'en', type: 'array', of: [{ type: 'block' }] },
      { name: 'ar', type: 'array', of: [{ type: 'block' }] },
    ]}),
    defineField({ name: 'coverImage', type: 'image', options: { hotspot: true } }),
    defineField({ name: 'publishedAt', type: 'datetime' }),
    defineField({ name: 'author', type: 'object', fields: [
      { name: 'name', type: 'object', fields: [
        { name: 'en', type: 'string' }, { name: 'ar', type: 'string' },
      ]},
      { name: 'bio', type: 'object', fields: [
        { name: 'en', type: 'text' }, { name: 'ar', type: 'text' },
      ]},
      { name: 'photo', type: 'image' },
    ]}),
    defineField({ name: 'relatedProducts', type: 'array', of: [{ type: 'reference', to: [{ type: 'product' }] }] }),
    defineField({ name: 'seo', type: 'seoMeta' }),
  ],
})
```

- [ ] **Step 7: Write remaining schemas + `schemas/index.ts`**
```ts
// sanity/schemas/gymPartner.ts
import { defineField, defineType } from 'sanity'
export const gymPartner = defineType({
  name: 'gymPartner', title: 'Gym Partner', type: 'document',
  fields: [
    defineField({ name: 'name', type: 'string' }),
    defineField({ name: 'city', type: 'string', options: { list: ['Cairo', 'Alexandria', 'Other'] } }),
    defineField({ name: 'address', type: 'object', fields: [
      { name: 'en', type: 'string' }, { name: 'ar', type: 'string' },
    ]}),
    defineField({ name: 'mapUrl', type: 'url' }),
    defineField({ name: 'logo', type: 'image' }),
  ],
})

// sanity/schemas/popUpEvent.ts
export const popUpEvent = defineType({
  name: 'popUpEvent', title: 'Pop-Up Event', type: 'document',
  fields: [
    defineField({ name: 'title', type: 'object', fields: [
      { name: 'en', type: 'string' }, { name: 'ar', type: 'string' },
    ]}),
    defineField({ name: 'date', type: 'datetime', validation: r => r.required() }),
    defineField({ name: 'endDate', type: 'datetime' }),
    defineField({ name: 'location', type: 'object', fields: [
      { name: 'en', type: 'string' }, { name: 'ar', type: 'string' },
    ]}),
    defineField({ name: 'city', type: 'string', options: { list: ['Cairo', 'Alexandria', 'Other'] } }),
    defineField({ name: 'active', type: 'boolean', initialValue: true }),
  ],
})

// sanity/schemas/index.ts
export { seoMeta } from './seoMeta'
export { category } from './category'
export { nutritionFacts } from './nutritionFacts'
export { product } from './product'
export { blogPost } from './blogPost'
export { gymPartner } from './gymPartner'
export { popUpEvent } from './popUpEvent'
```

- [ ] **Step 8: Write `sanity/sanity.config.ts`**
```ts
import { defineConfig } from 'sanity'
import { structureTool } from 'sanity/structure'
import * as schemas from './schemas'

export default defineConfig({
  name: 'pharaoh-fit',
  title: 'Pharaoh Fit',
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID!,
  dataset: 'production',
  plugins: [structureTool()],
  schema: { types: Object.values(schemas) },
})
```

- [ ] **Step 9: Commit**
```bash
git add .
git commit -m "feat: add Sanity schemas for all 7 content types"
```

---

### Task 4: GROQ queries

**Files:**
- Create: `sanity/queries/index.ts`

- [ ] **Step 1: Write all GROQ queries**
```ts
// sanity/queries/index.ts
import { client } from '../client'

type Locale = 'en' | 'ar'

const productFields = (locale: Locale) => `
  _id,
  "slug": slug.current,
  "name": name.${locale},
  "tagline": tagline.${locale},
  price,
  available,
  featured,
  "images": images[]{asset, hotspot},
  "category": category->{ "name": name.${locale}, "goalTag": goalTag },
  "nutrition": nutrition->{ calories, protein, carbs, fat, fiber, allergens, certifications },
  "seo": seo { "metaTitle": metaTitle.${locale}, "metaDescription": metaDescription.${locale}, ogImage }
`

export async function getAllProducts(locale: Locale) {
  return client.fetch(
    `*[_type == "product"] | order(_createdAt asc) { ${productFields(locale)} }`,
    {},
    { next: { revalidate: 3600, tags: ['products'] } }
  )
}

export async function getFeaturedProducts(locale: Locale) {
  return client.fetch(
    `*[_type == "product" && featured == true][0...3] { ${productFields(locale)} }`,
    {},
    { next: { revalidate: 3600, tags: ['products'] } }
  )
}

export async function getProductBySlug(slug: string, locale: Locale) {
  return client.fetch(
    `*[_type == "product" && slug.current == $slug][0] {
      ${productFields(locale)},
      "description": description.${locale},
      "pharaohLore": pharaohLore.${locale},
      "nutrition": nutrition->{ calories, protein, carbs, fat, fiber, sugar, sodium, allergens, certifications,
        "ingredients": ingredients.${locale}
      }
    }`,
    { slug },
    { next: { revalidate: 3600, tags: ['products'] } }
  )
}

export async function getAllBlogPosts(locale: Locale) {
  return client.fetch(
    `*[_type == "blogPost"] | order(publishedAt desc) {
      _id, "slug": slug.current,
      "title": title.${locale},
      coverImage, publishedAt,
      "author": author { "name": name.${locale}, photo }
    }`,
    {},
    { next: { revalidate: 86400, tags: ['blog'] } }
  )
}

export async function getBlogPostBySlug(slug: string, locale: Locale) {
  return client.fetch(
    `*[_type == "blogPost" && slug.current == $slug][0] {
      "slug": slug.current,
      "title": title.${locale},
      "body": body.${locale},
      coverImage, publishedAt,
      "author": author { "name": name.${locale}, "bio": bio.${locale}, photo },
      "relatedProducts": relatedProducts[]->{ ${productFields(locale)} },
      "seo": seo { "metaTitle": metaTitle.${locale}, "metaDescription": metaDescription.${locale}, ogImage }
    }`,
    { slug },
    { next: { revalidate: 86400, tags: ['blog'] } }
  )
}

export async function getAllGymPartners() {
  return client.fetch(
    `*[_type == "gymPartner"] | order(city asc) { _id, name, city, address, mapUrl, logo }`,
    {},
    { next: { revalidate: 86400, tags: ['partners'] } }
  )
}

export async function getAllPopUpEvents() {
  return client.fetch(
    `*[_type == "popUpEvent" && active == true] | order(date asc) { _id, title, date, endDate, location, city }`,
    {},
    { next: { revalidate: 3600, tags: ['events'] } }
  )
}

export async function getNutritionComparison() {
  return client.fetch(
    `*[_type == "product"] | order(_createdAt asc) {
      "slug": slug.current,
      "name": { en: name.en, ar: name.ar },
      price,
      "nutrition": nutrition->{ calories, protein, carbs, fat, fiber }
    }`,
    {},
    { next: { revalidate: 3600, tags: ['products'] } }
  )
}
```

- [ ] **Step 2: Commit**
```bash
git add .
git commit -m "feat: add GROQ queries with ISR revalidation tags"
```

---

## Chunk 3: TypeScript Types & Backend Lib

### Task 5: Shared types and Google Sheets lib

**Files:**
- Create: `src/types/index.ts`
- Create: `src/lib/google-sheets.ts`
- Create: `__tests__/lib/google-sheets.test.ts`

- [ ] **Step 1: Write failing test for Google Sheets lib**
```ts
// __tests__/lib/google-sheets.test.ts
import { appendOrderRow, appendContactRow } from '@/lib/google-sheets'

jest.mock('googleapis', () => ({
  google: {
    auth: { GoogleAuth: jest.fn().mockReturnValue({ getClient: jest.fn() }) },
    sheets: jest.fn().mockReturnValue({
      spreadsheets: {
        values: { append: jest.fn().mockResolvedValue({ data: {} }) },
      },
    }),
  },
}))

describe('appendOrderRow', () => {
  it('serializes multi-product orders correctly', async () => {
    const input = {
      name: 'Ahmed', phone: '+201234567890', city: 'Cairo',
      products: [
        { productId: 'abc', name: 'Power Bar', qty: 2 },
        { productId: 'def', name: 'Clusters', qty: 1 },
      ],
      notes: '', locale: 'en' as const,
    }
    await expect(appendOrderRow(input)).resolves.not.toThrow()
  })
})
```

- [ ] **Step 2: Run test — expect FAIL**
```bash
npx jest google-sheets --no-coverage
# Expected: FAIL — module not found
```

- [ ] **Step 3: Write `src/lib/google-sheets.ts`**
```ts
import { google } from 'googleapis'

function getSheets() {
  const auth = new google.auth.GoogleAuth({
    credentials: {
      client_email: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
      private_key: process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
    },
    scopes: ['https://www.googleapis.com/auth/spreadsheets'],
  })
  return google.sheets({ version: 'v4', auth })
}

const SHEET_ID = process.env.GOOGLE_SHEET_ID!

export type OrderInput = {
  name: string
  phone: string
  city: string
  products: Array<{ productId: string; name: string; qty: number }>
  notes: string
  locale: 'en' | 'ar'
}

export async function appendOrderRow(input: OrderInput) {
  const sheets = getSheets()
  const productsStr = input.products
    .map(p => `${p.name} x${p.qty}`)
    .join(', ')

  await sheets.spreadsheets.values.append({
    spreadsheetId: SHEET_ID,
    range: 'Orders!A:H',
    valueInputOption: 'USER_ENTERED',
    requestBody: {
      values: [[
        new Date().toISOString(),
        input.name,
        input.phone,
        input.city,
        productsStr,
        input.notes,
        input.locale,
        'website',
      ]],
    },
  })
}

export type ContactInput = {
  name: string
  email: string
  phone?: string
  type: 'general' | 'b2b' | 'press' | 'other'
  company?: string
  message: string
  locale: 'en' | 'ar'
}

export async function appendContactRow(input: ContactInput) {
  const sheets = getSheets()
  await sheets.spreadsheets.values.append({
    spreadsheetId: SHEET_ID,
    range: 'Contact!A:H',
    valueInputOption: 'USER_ENTERED',
    requestBody: {
      values: [[
        new Date().toISOString(),
        input.name,
        input.email,
        input.phone ?? '',
        input.type,
        input.company ?? '',
        input.message,
        input.locale,
      ]],
    },
  })
}
```

- [ ] **Step 4: Run tests — expect PASS**
```bash
npx jest google-sheets --no-coverage
# Expected: PASS
```

- [ ] **Step 5: Write `src/types/index.ts`**
```ts
export type Locale = 'en' | 'ar'

export type SanityImage = {
  asset: { _ref: string }
  hotspot?: { x: number; y: number }
  alt?: string
}

export type NutritionFacts = {
  servingSize?: string
  calories: number
  protein: number
  carbs: number
  fat: number
  fiber: number
  sugar?: number
  sodium?: number
  ingredients?: string
  allergens: string[]
  certifications: string[]
}

export type Product = {
  _id: string
  slug: string
  name: string
  tagline?: string
  description?: any[]
  pharaohLore?: any[]
  price: number
  available: boolean
  featured: boolean
  images: SanityImage[]
  category?: { name: string; goalTag: string }
  nutrition?: NutritionFacts
  seo?: { metaTitle?: string; metaDescription?: string; ogImage?: SanityImage }
}

export type BlogPost = {
  _id: string
  slug: string
  title: string
  body?: any[]
  coverImage?: SanityImage
  publishedAt?: string
  author?: { name: string; bio?: string; photo?: SanityImage }
  relatedProducts?: Product[]
  seo?: { metaTitle?: string; metaDescription?: string }
}

export type GymPartner = {
  _id: string
  name: string
  city: string
  address?: { en: string; ar: string }
  mapUrl?: string
  logo?: SanityImage
}

export type PopUpEvent = {
  _id: string
  title: { en: string; ar: string }
  date: string
  endDate?: string
  location?: { en: string; ar: string }
  city: string
}

export type NutritionRow = {
  slug: string
  name: { en: string; ar: string }
  price: number
  nutrition: Pick<NutritionFacts, 'calories' | 'protein' | 'carbs' | 'fat' | 'fiber'>
}
```

- [ ] **Step 6: Commit**
```bash
git add .
git commit -m "feat: add TypeScript types and Google Sheets lib with tests"
```

---

## Chunk 4: API Routes & Edge Functions

### Task 6: API route handlers

**Files:**
- Create: `src/app/api/order/route.ts`
- Create: `src/app/api/contact/route.ts`
- Create: `src/app/api/revalidate/route.ts`
- Create: `__tests__/api/order.test.ts`

- [ ] **Step 1: Write failing test for order route**
```ts
// __tests__/api/order.test.ts
import { POST } from '@/app/api/order/route'
import { NextRequest } from 'next/server'

jest.mock('@/lib/google-sheets', () => ({
  appendOrderRow: jest.fn().mockResolvedValue(undefined),
}))

describe('POST /api/order', () => {
  it('returns 400 when required fields missing', async () => {
    const req = new NextRequest('http://localhost/api/order', {
      method: 'POST',
      body: JSON.stringify({ name: '' }),
    })
    const res = await POST(req)
    expect(res.status).toBe(400)
  })

  it('returns 200 with valid payload', async () => {
    const req = new NextRequest('http://localhost/api/order', {
      method: 'POST',
      body: JSON.stringify({
        name: 'Ahmed', phone: '+201234567890', city: 'Cairo',
        products: [{ productId: 'x', name: 'Power Bar', qty: 1 }],
        notes: '', locale: 'en',
      }),
    })
    const res = await POST(req)
    expect(res.status).toBe(200)
  })
})
```

- [ ] **Step 2: Run test — expect FAIL**
```bash
npx jest api/order --no-coverage
```

- [ ] **Step 3: Write `src/app/api/order/route.ts`**
```ts
import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { appendOrderRow } from '@/lib/google-sheets'

const schema = z.object({
  name:     z.string().min(2),
  phone:    z.string().min(8),
  city:     z.string().min(2),
  products: z.array(z.object({
    productId: z.string(),
    name:      z.string(),
    qty:       z.number().min(1),
  })).min(1),
  notes:  z.string().optional().default(''),
  locale: z.enum(['en', 'ar']),
})

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const data = schema.parse(body)
    await appendOrderRow(data)
    return NextResponse.json({ success: true })
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: err.errors }, { status: 400 })
    }
    console.error('[order]', err)
    return NextResponse.json({ error: 'Internal error' }, { status: 500 })
  }
}
```

- [ ] **Step 4: Run tests — expect PASS**
```bash
npx jest api/order --no-coverage
```

- [ ] **Step 5: Write `src/app/api/contact/route.ts`**
```ts
import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { appendContactRow } from '@/lib/google-sheets'

const schema = z.object({
  name:    z.string().min(2),
  email:   z.string().email(),
  phone:   z.string().optional(),
  type:    z.enum(['general', 'b2b', 'press', 'other']),
  company: z.string().optional(),
  message: z.string().min(10),
  locale:  z.enum(['en', 'ar']),
})

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const data = schema.parse(body)
    await appendContactRow(data)
    return NextResponse.json({ success: true })
  } catch (err) {
    if (err instanceof z.ZodError)
      return NextResponse.json({ error: err.errors }, { status: 400 })
    return NextResponse.json({ error: 'Internal error' }, { status: 500 })
  }
}
```

- [ ] **Step 6: Write `src/app/api/revalidate/route.ts`**
```ts
import { NextRequest, NextResponse } from 'next/server'
import { revalidateTag } from 'next/cache'

const tagMap: Record<string, string> = {
  product:      'products',
  blogPost:     'blog',
  gymPartner:   'partners',
  popUpEvent:   'events',
}

export async function POST(req: NextRequest) {
  const secret = req.headers.get('x-sanity-secret')
  if (secret !== process.env.SANITY_WEBHOOK_SECRET)
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await req.json()
  const tag = tagMap[body._type]
  if (tag) revalidateTag(tag)

  return NextResponse.json({ revalidated: tag ?? 'unknown' })
}
```

- [ ] **Step 7: Write Netlify Edge Functions**
```ts
// netlify/edge-functions/locale-detection.ts
import type { Context } from '@netlify/edge-functions'

export default async function handler(req: Request, context: Context) {
  const url = new URL(req.url)
  if (url.pathname !== '/') return context.next()

  const accept = req.headers.get('accept-language') ?? ''
  const locale = accept.toLowerCase().includes('ar') ? 'ar' : 'en'
  return Response.redirect(new URL(`/${locale}`, req.url), 302)
}
```

```ts
// netlify/edge-functions/studio-auth.ts
import type { Context } from '@netlify/edge-functions'

export default async function handler(req: Request, context: Context) {
  const auth = req.headers.get('authorization') ?? ''
  if (!auth.startsWith('Basic ')) {
    return new Response('Unauthorized', {
      status: 401,
      headers: { 'WWW-Authenticate': 'Basic realm="Studio"' },
    })
  }

  const [user, password] = atob(auth.slice(6)).split(':')
  if (user !== Netlify.env.get('STUDIO_USER') || password !== Netlify.env.get('STUDIO_PASSWORD')) {
    return new Response('Forbidden', { status: 403 })
  }
  return context.next()
}
```

```ts
// netlify/edge-functions/rate-limiter.ts
import type { Context } from '@netlify/edge-functions'

const counts = new Map<string, { count: number; reset: number }>()

export default async function handler(req: Request, context: Context) {
  if (req.method !== 'POST') return context.next()

  const ip = req.headers.get('x-forwarded-for') ?? 'unknown'
  const now = Date.now()
  const window = 60_000
  const limit = req.url.includes('/contact') ? 3 : 5

  const entry = counts.get(ip)
  if (!entry || entry.reset < now) {
    counts.set(ip, { count: 1, reset: now + window })
    return context.next()
  }
  if (entry.count >= limit) {
    return new Response('Too many requests', { status: 429 })
  }
  entry.count++
  return context.next()
}
```

- [ ] **Step 8: Commit**
```bash
git add .
git commit -m "feat: add API routes for order/contact/revalidate and Netlify edge functions"
```

---

## Chunk 5: Layout & UI Primitives

### Task 7: Root and locale layouts

**Files:**
- Create: `src/app/layout.tsx`
- Create: `src/app/[locale]/layout.tsx`
- Create: `src/components/layout/Navbar.tsx`
- Create: `src/components/layout/Footer.tsx`
- Create: `src/components/layout/MobileMenu.tsx`
- Create: `src/components/layout/PageWrapper.tsx`
- Create: `src/components/navigation/LangToggle.tsx`

- [ ] **Step 1: Write `src/app/layout.tsx`**
```tsx
import type { Metadata } from 'next'
import { Playfair_Display, Inter, JetBrains_Mono } from 'next/font/google'
import '../../design-system/globals.css'

const playfair = Playfair_Display({ subsets: ['latin'], variable: '--font-display', display: 'swap' })
const inter    = Inter({ subsets: ['latin'], variable: '--font-body', display: 'swap' })
const mono     = JetBrains_Mono({ subsets: ['latin'], variable: '--font-mono', display: 'swap' })

export const metadata: Metadata = { title: 'Pharaoh Fit', description: 'High Protein Egyptian Snacks' }

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html suppressHydrationWarning>
      <body className={`${playfair.variable} ${inter.variable} ${mono.variable} bg-bg text-text-primary font-body antialiased`}>
        {children}
      </body>
    </html>
  )
}
```

- [ ] **Step 2: Write `src/app/[locale]/layout.tsx`**
```tsx
import { notFound } from 'next/navigation'
import { NextIntlClientProvider } from 'next-intl'
import { getMessages } from 'next-intl/server'
import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'

const locales = ['en', 'ar']

export function generateStaticParams() {
  return locales.map(locale => ({ locale }))
}

export default async function LocaleLayout({
  children,
  params: { locale },
}: {
  children: React.ReactNode
  params: { locale: string }
}) {
  if (!locales.includes(locale)) notFound()

  const messages = await getMessages()
  const dir = locale === 'ar' ? 'rtl' : 'ltr'

  return (
    <html lang={locale} dir={dir}>
      <body>
        <NextIntlClientProvider messages={messages}>
          <Navbar locale={locale} />
          <main>{children}</main>
          <Footer locale={locale} />
        </NextIntlClientProvider>
      </body>
    </html>
  )
}
```

- [ ] **Step 3: Write `src/components/layout/Navbar.tsx`**
```tsx
'use client'
import { useTranslations } from 'next-intl'
import Link from 'next/link'
import { useState } from 'react'
import LangToggle from '@/components/navigation/LangToggle'
import MobileMenu from './MobileMenu'

export default function Navbar({ locale }: { locale: string }) {
  const t = useTranslations('nav')
  const [open, setOpen] = useState(false)
  const links = [
    { href: `/${locale}/shop`,         label: t('shop') },
    { href: `/${locale}/nutrition`,    label: t('nutrition') },
    { href: `/${locale}/blog`,         label: t('blog') },
    { href: `/${locale}/about`,        label: t('about') },
    { href: `/${locale}/contact`,      label: t('contact') },
  ]

  return (
    <header className="sticky top-0 z-sticky bg-surface-1 border-b border-border">
      <div className="container flex items-center justify-between h-14">
        <Link href={`/${locale}`} className="font-display text-gold tracking-[0.3em] text-sm font-bold">
          PHARAOH FIT
        </Link>
        <nav className="hidden md:flex items-center gap-6">
          {links.map(l => (
            <Link key={l.href} href={l.href} className="text-[11px] tracking-[0.2em] uppercase text-text-secondary hover:text-text-primary transition-colors">
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-3">
          <LangToggle locale={locale} />
          <Link href={`/${locale}/order`} className="btn btn-primary btn-sm hidden md:inline-flex">
            {t('order')}
          </Link>
          <button onClick={() => setOpen(true)} className="md:hidden p-2 text-text-secondary" aria-label="Open menu">
            ☰
          </button>
        </div>
      </div>
      <MobileMenu open={open} onClose={() => setOpen(false)} links={links} locale={locale} />
    </header>
  )
}
```

- [ ] **Step 4: Write `src/components/navigation/LangToggle.tsx`**
```tsx
'use client'
import { usePathname, useRouter } from 'next/navigation'

export default function LangToggle({ locale }: { locale: string }) {
  const pathname = usePathname()
  const router = useRouter()

  const toggle = () => {
    const next = locale === 'en' ? 'ar' : 'en'
    const newPath = pathname.replace(`/${locale}`, `/${next}`)
    document.cookie = `NEXT_LOCALE=${next}; path=/; max-age=31536000`
    router.push(newPath)
  }

  return (
    <button onClick={toggle} className="font-mono text-[10px] text-text-muted bg-surface-3 border border-border px-2.5 py-1 rounded-full hover:text-text-primary transition-colors">
      {locale === 'en' ? 'EN / AR' : 'AR / EN'}
    </button>
  )
}
```

- [ ] **Step 5: Write remaining layout components (abbreviated)**

`MobileMenu.tsx` — slide-in `<aside>` with `fixed inset-0 z-modal`, renders same links, closes on nav.

`Footer.tsx` — dark footer with logo, nav links in two columns (EN left, AR right in RTL), social icons as SVG.

`PageWrapper.tsx` — `<div className="container py-12 md:py-20">{children}</div>`

- [ ] **Step 6: Commit**
```bash
git add .
git commit -m "feat: add root layout, locale layout, Navbar, Footer, LangToggle"
```

---

### Task 8: UI Primitive components

**Files:**
- Create: `src/components/ui/Button.tsx`
- Create: `src/components/ui/Badge.tsx`
- Create: `src/components/ui/SectionHeader.tsx`
- Create: `src/components/ui/Toast.tsx`
- Create: `src/components/ui/LoadingSkeleton.tsx`
- Create: `src/components/ui/RichText.tsx`
- Create: `src/components/ui/SEOHead.tsx`

- [ ] **Step 1: Write `Button.tsx`**
```tsx
import { forwardRef } from 'react'
import { cn } from '@/lib/utils'

type Variant = 'primary' | 'secondary' | 'ghost'
type Size    = 'sm' | 'md' | 'lg'

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  size?: Size
  loading?: boolean
}

const variants: Record<Variant, string> = {
  primary:   'bg-gold text-text-inverse hover:bg-gold-light shadow-[var(--shadow-gold)] hover:shadow-[var(--shadow-gold-lg)]',
  secondary: 'bg-transparent text-gold border border-gold hover:bg-gold/10',
  ghost:     'bg-transparent text-text-secondary hover:text-text-primary hover:bg-white/5',
}
const sizes: Record<Size, string> = {
  sm: 'px-4 py-2 text-[10px]',
  md: 'px-6 py-3 text-[12px]',
  lg: 'px-8 py-4 text-[13px]',
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = 'primary', size = 'md', loading, disabled, className, children, ...props }, ref) => (
    <button
      ref={ref}
      disabled={disabled || loading}
      className={cn(
        'inline-flex items-center justify-center gap-2 font-body font-semibold tracking-[0.15em] uppercase rounded-sm transition-all duration-300 active:scale-[0.97] disabled:opacity-40 disabled:pointer-events-none',
        variants[variant], sizes[size], className
      )}
      {...props}
    >
      {loading ? <span className="animate-spin">⟳</span> : children}
    </button>
  )
)
Button.displayName = 'Button'
```

- [ ] **Step 2: Write `src/lib/utils.ts`** (needed for `cn`)
```ts
import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'
export function cn(...inputs: ClassValue[]) { return twMerge(clsx(inputs)) }
```
Install: `npm install clsx tailwind-merge`

- [ ] **Step 3: Write `Badge.tsx`**
```tsx
import { cn } from '@/lib/utils'
type Variant = 'gold' | 'dark' | 'success' | 'error'
const variants: Record<Variant, string> = {
  gold:    'bg-gold/12 text-gold border border-gold/25',
  dark:    'bg-surface-3 text-text-secondary',
  success: 'bg-success/15 text-success',
  error:   'bg-error/15 text-error',
}
export function Badge({ variant = 'gold', className, children }: { variant?: Variant; className?: string; children: React.ReactNode }) {
  return (
    <span className={cn('inline-flex items-center rounded-full px-3 py-1 text-[11px] font-bold tracking-wide uppercase', variants[variant], className)}>
      {children}
    </span>
  )
}
```

- [ ] **Step 4: Write `SectionHeader.tsx`**
```tsx
export function SectionHeader({ eyebrow, title, subtitle }: { eyebrow?: string; title: string; subtitle?: string }) {
  return (
    <div className="mb-10">
      {eyebrow && <p className="text-eyebrow mb-3">{eyebrow}</p>}
      <h2 className="font-display text-h2 font-semibold text-text-primary mb-2">{title}</h2>
      {subtitle && <p className="text-text-secondary text-body-l">{subtitle}</p>}
      <div className="divider-gold mt-6" />
    </div>
  )
}
```

- [ ] **Step 5: Write `RichText.tsx`**
```tsx
import { PortableText } from '@portabletext/react'
export function RichText({ value }: { value: any[] }) {
  return (
    <div className="prose prose-invert prose-gold max-w-none text-text-secondary leading-relaxed">
      <PortableText value={value} />
    </div>
  )
}
```

- [ ] **Step 6: Write `Toast.tsx`**
```tsx
'use client'
import { useEffect } from 'react'
import { cn } from '@/lib/utils'
export function Toast({ message, type, onClose }: { message: string; type: 'success' | 'error'; onClose: () => void }) {
  useEffect(() => { const t = setTimeout(onClose, 4000); return () => clearTimeout(t) }, [onClose])
  return (
    <div className={cn(
      'fixed bottom-6 start-6 z-toast flex items-center gap-3 bg-surface-3 border rounded-md px-4 py-3 shadow-lg',
      type === 'success' ? 'border-l-4 border-l-gold border-border' : 'border-l-4 border-l-error border-border'
    )}>
      <span>{type === 'success' ? '✓' : '✕'}</span>
      <span className="text-sm text-text-primary">{message}</span>
    </div>
  )
}
```

- [ ] **Step 7: Write `LoadingSkeleton.tsx`**
```tsx
import { cn } from '@/lib/utils'
export function Skeleton({ className }: { className?: string }) {
  return <div className={cn('skeleton rounded-sm', className)} />
}
export function ProductCardSkeleton() {
  return (
    <div className="bg-surface-2 border border-border rounded-lg overflow-hidden">
      <Skeleton className="h-40 w-full rounded-none" />
      <div className="p-4 space-y-2">
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="h-3 w-1/2" />
        <Skeleton className="h-8 w-full mt-3" />
      </div>
    </div>
  )
}
```

- [ ] **Step 8: Write `SEOHead.tsx`**
```tsx
import type { Metadata } from 'next'

export function buildMetadata({
  title, description, ogImage, locale, slug, type = 'website',
}: {
  title: string; description: string; ogImage?: string
  locale: string; slug?: string; type?: string
}): Metadata {
  const baseUrl = 'https://pharaohfit.com'
  const url = slug ? `${baseUrl}/${locale}/${slug}` : `${baseUrl}/${locale}`
  const altLocale = locale === 'en' ? 'ar' : 'en'
  const altUrl = slug ? `${baseUrl}/${altLocale}/${slug}` : `${baseUrl}/${altLocale}`

  return {
    title,
    description,
    alternates: {
      canonical: url,
      languages: { [locale]: url, [altLocale]: altUrl },
    },
    openGraph: { title, description, url, type: type as any, images: ogImage ? [ogImage] : [] },
  }
}
```

- [ ] **Step 9: Commit**
```bash
git add .
git commit -m "feat: add UI primitive components — Button, Badge, SectionHeader, RichText, Toast, Skeleton, SEOHead"
```

---

## Chunk 6: Product Components & Catalog Pages

### Task 9: Product components

**Files:**
- Create: `src/components/product/ProductCard.tsx`
- Create: `src/components/product/NutritionLabel.tsx`
- Create: `src/components/product/MacroBadge.tsx`
- Create: `src/components/product/PharaohLoreBlock.tsx`
- Create: `src/components/product/ProductGallery.tsx`
- Create: `src/components/product/RelatedProducts.tsx`
- Create: `src/components/shop/FilterBar.tsx`

- [ ] **Step 1: Write `ProductCard.tsx`**
```tsx
import Image from 'next/image'
import Link from 'next/link'
import { useTranslations } from 'next-intl'
import { urlFor } from '@sanity/client'
import type { Product } from '@/types'
import { MacroBadge } from './MacroBadge'

export function ProductCard({ product, locale }: { product: Product; locale: string }) {
  const t = useTranslations('common')
  const imgUrl = product.images?.[0] ? urlFor(product.images[0]).width(400).url() : null

  return (
    <Link href={`/${locale}/shop/${product.slug}`} className="group block">
      <div className="bg-surface-2 border border-border rounded-lg overflow-hidden transition-all duration-300 group-hover:-translate-y-1 group-hover:shadow-[var(--shadow-gold)]">
        <div className="relative h-40 bg-surface-3">
          {imgUrl && <Image src={imgUrl} alt={product.name} fill className="object-cover" sizes="(max-width: 768px) 100vw, 33vw" />}
        </div>
        <div className="p-4">
          <h3 className="font-semibold text-text-primary mb-2">{product.name}</h3>
          {product.nutrition && (
            <div className="flex gap-2 mb-3 flex-wrap">
              <MacroBadge type="protein" value={product.nutrition.protein} />
              <MacroBadge type="calories" value={product.nutrition.calories} />
            </div>
          )}
          <p className="text-gold font-bold text-lg mb-3">{t('egp')} {product.price}</p>
          <div className="btn btn-primary w-full text-center text-[10px]">{t('view_product')}</div>
        </div>
      </div>
    </Link>
  )
}
```

- [ ] **Step 2: Write `MacroBadge.tsx`**
```tsx
const styles = {
  protein:  'bg-gold text-text-inverse',
  calories: 'bg-surface-3 text-text-secondary border border-border',
  carbs:    'bg-surface-3 text-text-secondary border border-border',
  fat:      'bg-surface-3 text-text-secondary border border-border',
}
export function MacroBadge({ type, value }: { type: keyof typeof styles; value: number }) {
  const labels = { protein: 'PRO', calories: 'CAL', carbs: 'CARB', fat: 'FAT' }
  const unit   = type === 'calories' ? '' : 'g'
  return (
    <span className={`${styles[type]} px-2 py-0.5 rounded-sm text-[9px] font-bold tracking-widest uppercase`}>
      {value}{unit} {labels[type]}
    </span>
  )
}
```

- [ ] **Step 3: Write `NutritionLabel.tsx`**
```tsx
import { useTranslations } from 'next-intl'
import type { NutritionFacts } from '@/types'

export function NutritionLabel({ nutrition }: { nutrition: NutritionFacts }) {
  const t = useTranslations('common')
  const rows = [
    { label: t('protein'),  value: nutrition.protein,  unit: 'g', highlight: true },
    { label: t('carbs'),    value: nutrition.carbs,    unit: 'g' },
    { label: t('fat'),      value: nutrition.fat,      unit: 'g' },
    { label: t('fiber'),    value: nutrition.fiber,    unit: 'g' },
  ]

  return (
    <div className="bg-surface-1 border border-border rounded-md p-4">
      <div className="font-display text-xl font-black text-text-primary pb-2 border-b-8 border-text-primary mb-2">
        Nutrition Facts
      </div>
      {nutrition.servingSize && (
        <p className="text-[10px] text-text-muted mb-3">Serving Size: {nutrition.servingSize}</p>
      )}
      <div className="flex justify-between py-2 border-b border-border font-bold">
        <span className="text-text-primary">{t('calories')}</span>
        <span className="text-gold font-mono text-lg">{nutrition.calories}</span>
      </div>
      {rows.map(r => (
        <div key={r.label} className="flex justify-between py-1.5 border-b border-border/50 text-sm">
          <span className="text-text-secondary">{r.label}</span>
          <span className={r.highlight ? 'text-gold font-mono font-bold' : 'text-text-secondary font-mono'}>
            {r.value}{r.unit}
          </span>
        </div>
      ))}
      {nutrition.allergens.length > 0 && (
        <p className="text-[10px] text-text-muted mt-3">
          Allergens: {nutrition.allergens.join(', ')}
        </p>
      )}
    </div>
  )
}
```

- [ ] **Step 4: Write `PharaohLoreBlock.tsx`**
```tsx
import { RichText } from '@/components/ui/RichText'

export function PharaohLoreBlock({ eyebrow, title, body }: { eyebrow?: string; title?: string; body: any[] }) {
  return (
    <section className="relative bg-gradient-to-br from-surface-1 to-surface-2 border-y border-border py-16 overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(201,168,76,0.06),transparent_60%)]" />
      <div className="container relative">
        {eyebrow && <p className="text-eyebrow mb-3">{eyebrow}</p>}
        {title && <h2 className="font-display text-h1 font-bold text-text-primary mb-6 max-w-2xl">{title}</h2>}
        <div className="max-w-3xl">
          <RichText value={body} />
        </div>
      </div>
    </section>
  )
}
```

- [ ] **Step 5: Write `FilterBar.tsx`**
```tsx
'use client'
import { useTranslations } from 'next-intl'
import { cn } from '@/lib/utils'

const FILTERS = ['all', 'muscle', 'weight_loss', 'energy'] as const
type Filter = typeof FILTERS[number]

export function FilterBar({ active, onChange }: { active: Filter; onChange: (f: Filter) => void }) {
  const t = useTranslations('shop')
  return (
    <div className="flex gap-2 flex-wrap">
      {FILTERS.map(f => (
        <button key={f} onClick={() => onChange(f)}
          className={cn(
            'px-4 py-2 text-[11px] font-semibold tracking-widest uppercase rounded-sm border transition-all',
            active === f
              ? 'bg-gold text-text-inverse border-gold'
              : 'bg-surface-2 text-text-secondary border-border hover:border-gold/50'
          )}>
          {t(`filter_${f}`)}
        </button>
      ))}
    </div>
  )
}
```

- [ ] **Step 6: Write `ProductGallery.tsx`** — stateful component with main image + thumbnail strip
```tsx
'use client'
import { useState } from 'react'
import Image from 'next/image'
import { urlFor } from '@sanity/client'
import type { SanityImage } from '@/types'

export function ProductGallery({ images }: { images: SanityImage[] }) {
  const [active, setActive] = useState(0)
  if (!images.length) return <div className="bg-surface-3 h-80 rounded-lg" />

  return (
    <div className="space-y-3">
      <div className="relative h-80 bg-surface-3 rounded-lg overflow-hidden">
        <Image src={urlFor(images[active]).width(600).url()} alt="" fill className="object-cover" />
      </div>
      {images.length > 1 && (
        <div className="flex gap-2">
          {images.map((img, i) => (
            <button key={i} onClick={() => setActive(i)}
              className={`relative h-16 w-16 rounded overflow-hidden border-2 transition-colors ${i === active ? 'border-gold' : 'border-border'}`}>
              <Image src={urlFor(img).width(80).url()} alt="" fill className="object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
```

- [ ] **Step 7: Write `RelatedProducts.tsx`**
```tsx
import type { Product } from '@/types'
import { ProductCard } from './ProductCard'

export function RelatedProducts({ products, locale }: { products: Product[]; locale: string }) {
  if (!products.length) return null
  return (
    <section className="py-12">
      <p className="text-eyebrow mb-6">You Might Also Like</p>
      <div className="flex gap-4 overflow-x-auto pb-4 snap-x">
        {products.map(p => (
          <div key={p.slug} className="snap-start min-w-[260px]">
            <ProductCard product={p} locale={locale} />
          </div>
        ))}
      </div>
    </section>
  )
}
```

- [ ] **Step 8: Commit**
```bash
git add .
git commit -m "feat: add product components — card, gallery, NutritionLabel, PharaohLoreBlock, FilterBar"
```

---

### Task 10: Shop and Product Detail pages

**Files:**
- Create: `src/app/[locale]/shop/page.tsx`
- Create: `src/app/[locale]/shop/[slug]/page.tsx`

- [ ] **Step 1: Write `shop/page.tsx`**
```tsx
'use client'
import { useTranslations } from 'next-intl'
import { useState, useMemo } from 'react'
import type { Product } from '@/types'
import { ProductCard } from '@/components/product/ProductCard'
import { FilterBar } from '@/components/shop/FilterBar'
import { SectionHeader } from '@/components/ui/SectionHeader'

// Note: data fetched in parent server component and passed as props
export default function ShopPage({ products, locale }: { products: Product[]; locale: string }) {
  const t = useTranslations('shop')
  const [filter, setFilter] = useState<'all' | 'muscle' | 'weight_loss' | 'energy'>('all')
  const [sort,   setSort]   = useState<'protein' | 'price' | 'calories'>('protein')

  const filtered = useMemo(() => {
    let items = filter === 'all' ? products : products.filter(p => p.category?.goalTag === filter.replace('_', '-'))
    return [...items].sort((a, b) => {
      if (sort === 'price') return a.price - b.price
      if (sort === 'calories') return (a.nutrition?.calories ?? 0) - (b.nutrition?.calories ?? 0)
      return (b.nutrition?.protein ?? 0) - (a.nutrition?.protein ?? 0)
    })
  }, [products, filter, sort])

  return (
    <div className="container py-12">
      <SectionHeader title={t('title')} />
      <div className="flex flex-wrap gap-4 items-center mb-8">
        <FilterBar active={filter} onChange={setFilter} />
      </div>
      <p className="text-text-muted text-sm mb-6">{t('showing', { count: filtered.length })}</p>
      {filtered.length === 0
        ? <div className="text-center py-20 text-text-muted">No products found.</div>
        : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map(p => <ProductCard key={p.slug} product={p} locale={locale} />)}
          </div>
        )
      }
    </div>
  )
}
```

Then wrap with a server component that fetches data:
```tsx
// src/app/[locale]/shop/page.tsx (server wrapper)
import { getAllProducts } from '@/sanity/queries'
import ShopClient from './ShopClient' // move above to ShopClient.tsx
import type { Locale } from '@/types'
import { buildMetadata } from '@/components/ui/SEOHead'

export const metadata = buildMetadata({ title: 'Shop — Pharaoh Fit', description: 'High protein Egyptian snacks', locale: 'en', slug: 'shop' })

export default async function ShopPage({ params: { locale } }: { params: { locale: Locale } }) {
  const products = await getAllProducts(locale)
  return <ShopClient products={products} locale={locale} />
}
```

- [ ] **Step 2: Write `shop/[slug]/page.tsx`**
```tsx
import { notFound } from 'next/navigation'
import { getProductBySlug, getAllProducts } from '@/sanity/queries'
import { ProductGallery } from '@/components/product/ProductGallery'
import { NutritionLabel } from '@/components/product/NutritionLabel'
import { MacroBadge } from '@/components/product/MacroBadge'
import { PharaohLoreBlock } from '@/components/product/PharaohLoreBlock'
import { RelatedProducts } from '@/components/product/RelatedProducts'
import { Button } from '@/components/ui/Button'
import { Breadcrumb } from '@/components/navigation/Breadcrumb'
import type { Locale } from '@/types'
import Link from 'next/link'

export async function generateStaticParams({ params: { locale } }: { params: { locale: string } }) {
  const products = await getAllProducts(locale as Locale)
  return products.map((p: any) => ({ slug: p.slug }))
}

export default async function ProductPage({ params: { locale, slug } }: { params: { locale: Locale; slug: string } }) {
  const product = await getProductBySlug(slug, locale)
  if (!product) notFound()

  const allProducts = await getAllProducts(locale)
  const related = allProducts.filter((p: any) => p.slug !== slug).slice(0, 3)

  return (
    <>
      <div className="container py-8">
        <Breadcrumb items={[{ label: 'Shop', href: `/${locale}/shop` }, { label: product.name }]} />
        <div className="grid md:grid-cols-2 gap-12 mt-8">
          <ProductGallery images={product.images ?? []} />
          <div>
            <p className="text-eyebrow mb-2">Pharaoh Fit</p>
            <h1 className="font-display text-h1 font-bold text-text-primary mb-2">{product.name}</h1>
            {product.tagline && <p className="text-text-secondary mb-4">{product.tagline}</p>}
            {product.nutrition && (
              <div className="flex gap-2 mb-4 flex-wrap">
                <MacroBadge type="protein"  value={product.nutrition.protein} />
                <MacroBadge type="calories" value={product.nutrition.calories} />
              </div>
            )}
            <p className="text-gold text-3xl font-bold mb-6">EGP {product.price}</p>
            <Link href={`/${locale}/order`}>
              <Button size="lg" className="w-full">Order Now</Button>
            </Link>
            {product.nutrition && (
              <div className="mt-6">
                <NutritionLabel nutrition={product.nutrition} />
              </div>
            )}
          </div>
        </div>
      </div>

      {product.pharaohLore && (
        <PharaohLoreBlock eyebrow="The Pharaoh Legacy" body={product.pharaohLore} />
      )}

      {product.nutrition?.ingredients && (
        <div className="container py-10">
          <p className="text-eyebrow mb-2">Ingredients</p>
          <p className="text-text-secondary">{product.nutrition.ingredients}</p>
        </div>
      )}

      <div className="container">
        <RelatedProducts products={related} locale={locale} />
      </div>
    </>
  )
}
```

- [ ] **Step 3: Write `Breadcrumb.tsx`**
```tsx
import Link from 'next/link'
type Item = { label: string; href?: string }
export function Breadcrumb({ items }: { items: Item[] }) {
  return (
    <nav aria-label="Breadcrumb">
      <ol className="flex items-center gap-2 text-xs text-text-muted flex-wrap">
        {items.map((item, i) => (
          <li key={i} className="flex items-center gap-2">
            {i > 0 && <span className="text-border">/</span>}
            {item.href
              ? <Link href={item.href} className="hover:text-text-secondary transition-colors">{item.label}</Link>
              : <span className="text-text-primary">{item.label}</span>
            }
          </li>
        ))}
      </ol>
    </nav>
  )
}
```

- [ ] **Step 4: Commit**
```bash
git add .
git commit -m "feat: add shop catalog and product detail pages with ISR"
```

---

## Chunk 7: Order Form & Remaining Pages

### Task 11: Order form

**Files:**
- Create: `src/components/order/OrderForm.tsx`
- Create: `src/components/order/ProductSelector.tsx`
- Create: `src/components/order/OrderConfirmation.tsx`
- Create: `src/app/[locale]/order/page.tsx`
- Create: `__tests__/components/OrderForm.test.tsx`

- [ ] **Step 1: Write failing test**
```tsx
// __tests__/components/OrderForm.test.tsx
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import OrderForm from '@/components/order/OrderForm'

const mockProducts = [{ slug: 'power-bar', name: 'Power Bar', price: 35, available: true, images: [], featured: false, _id: '1' }]

describe('OrderForm', () => {
  it('shows validation error when name is empty', async () => {
    render(<OrderForm products={mockProducts} locale="en" />)
    fireEvent.click(screen.getByRole('button', { name: /place order/i }))
    await waitFor(() => expect(screen.getByText(/name/i)).toBeInTheDocument())
  })
})
```

- [ ] **Step 2: Run test — expect FAIL**
```bash
npx jest OrderForm --no-coverage
```

- [ ] **Step 3: Write `ProductSelector.tsx`**
```tsx
'use client'
import type { Product } from '@/types'
import { useTranslations } from 'next-intl'

type Selection = { productId: string; name: string; qty: number }

export function ProductSelector({ products, value, onChange }: {
  products: Product[]
  value: Selection[]
  onChange: (v: Selection[]) => void
}) {
  const t = useTranslations('common')

  const toggle = (product: Product) => {
    const exists = value.find(v => v.productId === product._id)
    if (exists) {
      onChange(value.filter(v => v.productId !== product._id))
    } else {
      onChange([...value, { productId: product._id, name: product.name, qty: 1 }])
    }
  }

  const setQty = (productId: string, qty: number) => {
    onChange(value.map(v => v.productId === productId ? { ...v, qty } : v))
  }

  return (
    <div className="space-y-2">
      {products.map(product => {
        const sel = value.find(v => v.productId === product._id)
        return (
          <div key={product._id}
            onClick={() => toggle(product)}
            className={`flex items-center justify-between p-3 rounded border cursor-pointer transition-colors ${sel ? 'border-gold bg-gold/5' : 'border-border bg-surface-1 hover:border-border/80'}`}>
            <span className="text-sm text-text-primary">
              {product.name} — <span className="text-gold">{t('egp')} {product.price}</span>
            </span>
            {sel && (
              <div className="flex items-center gap-3 text-sm" onClick={e => e.stopPropagation()}>
                <button onClick={() => setQty(product._id, Math.max(1, sel.qty - 1))} className="text-text-muted hover:text-gold">−</button>
                <span className="text-gold font-mono w-4 text-center">{sel.qty}</span>
                <button onClick={() => setQty(product._id, sel.qty + 1)} className="text-text-muted hover:text-gold">+</button>
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
```

- [ ] **Step 4: Write `OrderForm.tsx`**
```tsx
'use client'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useTranslations } from 'next-intl'
import type { Product } from '@/types'
import { ProductSelector } from './ProductSelector'
import { Button } from '@/components/ui/Button'
import { Toast } from '@/components/ui/Toast'
import OrderConfirmation from './OrderConfirmation'

const schema = z.object({
  name:  z.string().min(2),
  phone: z.string().min(8),
  city:  z.string().min(2),
  notes: z.string().optional(),
})
type Fields = z.infer<typeof schema>

export default function OrderForm({ products, locale }: { products: Product[]; locale: string }) {
  const t = useTranslations('order')
  const [selections, setSelections] = useState<{ productId: string; name: string; qty: number }[]>([])
  const [submitted, setSubmitted] = useState(false)
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null)

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<Fields>({ resolver: zodResolver(schema) })

  const onSubmit = async (data: Fields) => {
    if (!selections.length) return

    const res = await fetch('/api/order', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...data, products: selections, locale }),
    })

    if (res.ok) {
      setSubmitted(true)
    } else {
      setToast({ msg: t('error'), type: 'error' })
    }
  }

  if (submitted) return <OrderConfirmation locale={locale} />

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5 max-w-lg mx-auto" noValidate>
      {(['name', 'phone', 'city'] as const).map(field => (
        <div key={field}>
          <label className="label">{t(field)}</label>
          <input {...register(field)} className={`input ${errors[field] ? 'error' : ''}`} />
          {errors[field] && <p className="text-error text-xs mt-1">{errors[field]?.message}</p>}
        </div>
      ))}

      <div>
        <label className="label">Products *</label>
        <ProductSelector products={products.filter(p => p.available)} value={selections} onChange={setSelections} />
        {!selections.length && <p className="text-text-muted text-xs mt-1">Select at least one product</p>}
      </div>

      <div>
        <label className="label">{t('notes')}</label>
        <textarea {...register('notes')} rows={3} className="input resize-none" />
      </div>

      <Button type="submit" size="lg" loading={isSubmitting} disabled={!selections.length} className="w-full">
        {t('submit')}
      </Button>

      {toast && <Toast message={toast.msg} type={toast.type} onClose={() => setToast(null)} />}
    </form>
  )
}
```

- [ ] **Step 5: Write `OrderConfirmation.tsx`**
```tsx
import Link from 'next/link'
export default function OrderConfirmation({ locale }: { locale: string }) {
  return (
    <div className="text-center py-16 max-w-md mx-auto">
      <div className="text-5xl mb-4">✓</div>
      <h2 className="font-display text-h2 font-bold text-text-primary mb-3">Order Received!</h2>
      <p className="text-text-secondary mb-8">We'll confirm your order via WhatsApp within 24 hours.</p>
      <Link href={`/${locale}/shop`} className="btn btn-secondary">Continue Shopping</Link>
    </div>
  )
}
```

- [ ] **Step 6: Write `src/app/[locale]/order/page.tsx`**
```tsx
import { getAllProducts } from '@/sanity/queries'
import OrderForm from '@/components/order/OrderForm'
import { SectionHeader } from '@/components/ui/SectionHeader'
import type { Locale } from '@/types'

export default async function OrderPage({ params: { locale } }: { params: { locale: Locale } }) {
  const products = await getAllProducts(locale)
  return (
    <div className="container py-12">
      <SectionHeader title="Place Your Order" subtitle="We'll confirm via WhatsApp within 24 hours" />
      <OrderForm products={products} locale={locale} />
    </div>
  )
}
```

- [ ] **Step 7: Run tests — expect PASS**
```bash
npx jest OrderForm --no-coverage
```

- [ ] **Step 8: Commit**
```bash
git add .
git commit -m "feat: add order form with product selector and Google Sheets submission"
```

---

### Task 12: Nutrition Hub and MacroCalculator

**Files:**
- Create: `src/components/nutrition/MacroCalculator.tsx`
- Create: `src/app/[locale]/nutrition/page.tsx`
- Create: `__tests__/components/MacroCalculator.test.tsx`

- [ ] **Step 1: Write failing test**
```tsx
// __tests__/components/MacroCalculator.test.tsx
import { render, screen, fireEvent } from '@testing-library/react'
import { MacroCalculator } from '@/components/nutrition/MacroCalculator'

const mockProducts = [
  { slug: 'power-bar', name: 'Power Bar', price: 35, nutrition: { protein: 20 }, available: true, images: [], featured: false, _id: '1' },
]

describe('MacroCalculator', () => {
  it('calculates muscle goal correctly at 80kg', () => {
    render(<MacroCalculator products={mockProducts} locale="en" />)
    fireEvent.change(screen.getByRole('spinbutton'), { target: { value: '80' } })
    expect(screen.getByText(/176g/i)).toBeInTheDocument()
  })

  it('calculates weight loss goal correctly at 80kg', () => {
    render(<MacroCalculator products={mockProducts} locale="en" />)
    fireEvent.change(screen.getByRole('spinbutton'), { target: { value: '80' } })
    fireEvent.click(screen.getByText(/weight loss/i))
    expect(screen.getByText(/128g/i)).toBeInTheDocument()
  })
})
```

- [ ] **Step 2: Run test — expect FAIL**

- [ ] **Step 3: Write `MacroCalculator.tsx`**
```tsx
'use client'
import { useState } from 'react'
import { useTranslations } from 'next-intl'
import type { Product } from '@/types'

const MULTIPLIERS = { muscle: 2.2, weight_loss: 1.6, maintenance: 1.2 } as const
type Goal = keyof typeof MULTIPLIERS

export function MacroCalculator({ products, locale }: { products: Product[]; locale: string }) {
  const t = useTranslations('nutrition')
  const [weight, setWeight] = useState<number>(70)
  const [goal,   setGoal]   = useState<Goal>('muscle')

  const target   = Math.round(weight * MULTIPLIERS[goal])
  const bestProduct = products
    .filter(p => p.nutrition?.protein)
    .sort((a, b) => (b.nutrition!.protein / b.price) - (a.nutrition!.protein / a.price))[0]
  const servings = bestProduct ? Math.ceil(target / bestProduct.nutrition!.protein) : null

  return (
    <div className="bg-surface-2 border border-border rounded-xl p-8">
      <p className="text-eyebrow mb-4">{t('calculator_title')}</p>
      <div className="grid sm:grid-cols-2 gap-6">
        <div>
          <label className="label">{t('weight_label')} (kg)</label>
          <input type="number" min={30} max={250} value={weight}
            onChange={e => setWeight(Number(e.target.value))}
            className="input font-mono" />
        </div>
        <div>
          <label className="label">Goal</label>
          <div className="flex flex-col gap-2 mt-1">
            {(Object.keys(MULTIPLIERS) as Goal[]).map(g => (
              <button key={g} onClick={() => setGoal(g)}
                className={`text-left px-3 py-2 rounded border text-sm transition-colors ${goal === g ? 'border-gold bg-gold/10 text-gold' : 'border-border text-text-secondary hover:border-gold/40'}`}>
                {t(`goal_${g}`)}
              </button>
            ))}
          </div>
        </div>
      </div>
      {weight > 0 && (
        <div className="mt-6 p-4 bg-surface-1 border border-gold/20 rounded-lg">
          <p className="text-gold font-mono text-2xl font-bold">{target}g</p>
          <p className="text-text-secondary text-sm mt-1">{t('result', { grams: target })}</p>
          {servings && bestProduct && (
            <p className="text-text-muted text-xs mt-2">
              ≈ {servings} serving{servings > 1 ? 's' : ''} of {bestProduct.name} per day
            </p>
          )}
        </div>
      )}
    </div>
  )
}
```

- [ ] **Step 4: Run tests — expect PASS**
```bash
npx jest MacroCalculator --no-coverage
```

- [ ] **Step 5: Write `nutrition/page.tsx`**
```tsx
import { getNutritionComparison, getAllProducts } from '@/sanity/queries'
import { MacroCalculator } from '@/components/nutrition/MacroCalculator'
import { SectionHeader } from '@/components/ui/SectionHeader'
import type { Locale } from '@/types'

export default async function NutritionPage({ params: { locale } }: { params: { locale: Locale } }) {
  const [rows, products] = await Promise.all([getNutritionComparison(), getAllProducts(locale)])
  const macros = ['protein', 'calories', 'carbs', 'fat', 'fiber'] as const

  return (
    <div className="container py-12">
      <SectionHeader title="Nutrition Hub" subtitle="Compare all products. Know your macros. Fuel smart." />
      <div className="overflow-x-auto mb-12">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-surface-1">
              <th className="text-start p-3 text-text-secondary font-semibold">Product</th>
              {macros.map(m => <th key={m} className="p-3 text-center font-mono text-[11px] tracking-widest uppercase text-gold">{m}</th>)}
            </tr>
          </thead>
          <tbody>
            {rows.map((row: any) => (
              <tr key={row.slug} className="border-t border-border hover:bg-surface-2/50">
                <td className="p-3 font-medium text-text-primary">{row.name[locale as Locale]}</td>
                {macros.map(m => (
                  <td key={m} className={`p-3 text-center font-mono ${m === 'protein' ? 'text-gold font-bold' : 'text-text-secondary'}`}>
                    {row.nutrition[m]}{m !== 'calories' ? 'g' : ''}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <MacroCalculator products={products} locale={locale} />
    </div>
  )
}
```

- [ ] **Step 6: Commit**
```bash
git add .
git commit -m "feat: add nutrition hub with comparison table and MacroCalculator"
```

---

### Task 13: Remaining pages

**Files:**
- Create: `src/app/[locale]/page.tsx` (Homepage)
- Create: `src/app/[locale]/blog/page.tsx`
- Create: `src/app/[locale]/blog/[slug]/page.tsx`
- Create: `src/app/[locale]/where-to-find/page.tsx`
- Create: `src/app/[locale]/contact/page.tsx`
- Create: `src/app/studio/[[...index]]/page.tsx`

- [ ] **Step 1: Write Homepage `page.tsx`**
```tsx
import Link from 'next/link'
import Image from 'next/image'
import { getFeaturedProducts, getAllGymPartners, getAllPopUpEvents } from '@/sanity/queries'
import { ProductCard } from '@/components/product/ProductCard'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { Button } from '@/components/ui/Button'
import type { Locale } from '@/types'

export default async function HomePage({ params: { locale } }: { params: { locale: Locale } }) {
  const [products, partners, events] = await Promise.all([
    getFeaturedProducts(locale),
    getAllGymPartners(),
    getAllPopUpEvents(),
  ])

  return (
    <>
      {/* Hero */}
      <section className="relative min-h-screen flex items-center justify-center bg-bg overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(201,168,76,0.04),transparent_60%)]" />
        <div className="container text-center relative z-10">
          <p className="text-eyebrow mb-4">Pharaoh Fit</p>
          <h1 className="font-display text-display-xl font-bold text-text-primary mb-4 leading-tight">
            Fuel Like<br /><span className="text-gold">a Pharaoh</span>
          </h1>
          <p className="text-text-secondary text-body-l max-w-xl mx-auto mb-8">
            20g+ protein · Under 150 calories · Nile-sourced ingredients
          </p>
          <Link href={`/${locale}/shop`}><Button size="lg">Shop the Collection</Button></Link>
        </div>
      </section>

      {/* Trust bar */}
      <section className="border-y border-border py-5">
        <div className="container flex flex-wrap justify-center gap-4">
          {['20g+ Protein', 'Under 150 Cal', 'Halal Certified', 'Nile-Sourced'].map(item => (
            <span key={item} className="bg-surface-2 border border-border px-4 py-2 rounded text-sm text-text-secondary">{item}</span>
          ))}
        </div>
      </section>

      {/* Featured products */}
      <section className="container py-20">
        <SectionHeader eyebrow="Shop" title="Featured Products" />
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {products.map((p: any) => <ProductCard key={p.slug} product={p} locale={locale} />)}
        </div>
      </section>

      {/* Where to find */}
      {(partners.length > 0 || events.length > 0) && (
        <section className="bg-surface-1 border-y border-border py-16">
          <div className="container">
            <SectionHeader eyebrow="Availability" title="Where to Find Us" />
            <div className="grid sm:grid-cols-2 gap-8">
              {partners.slice(0, 4).map((p: any) => (
                <div key={p._id} className="flex items-center gap-4 bg-surface-2 border border-border rounded-lg p-4">
                  <div className="flex-1">
                    <p className="font-semibold text-text-primary">{p.name}</p>
                    <p className="text-text-muted text-sm">{p.city}</p>
                  </div>
                  {p.mapUrl && <a href={p.mapUrl} target="_blank" rel="noopener" className="text-gold text-xs hover:underline">Map →</a>}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  )
}
```

- [ ] **Step 2: Write Blog pages**
```tsx
// src/app/[locale]/blog/page.tsx
import { getAllBlogPosts } from '@/sanity/queries'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { urlFor } from '@/sanity/client'
import Image from 'next/image'
import Link from 'next/link'
import type { Locale } from '@/types'

export default async function BlogPage({ params: { locale } }: { params: { locale: Locale } }) {
  const posts = await getAllBlogPosts(locale)
  return (
    <div className="container py-12">
      <SectionHeader title={locale === 'ar' ? 'ملفات الفرعون' : 'The Pharaoh Files'} />
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {posts.map((post: any) => (
          <Link key={post.slug} href={`/${locale}/blog/${post.slug}`} className="group block bg-surface-2 border border-border rounded-lg overflow-hidden hover:-translate-y-1 hover:shadow-[var(--shadow-gold)] transition-all">
            {post.coverImage && (
              <div className="relative h-44">
                <Image src={urlFor(post.coverImage).width(600).url()} alt={post.title} fill className="object-cover" />
              </div>
            )}
            <div className="p-4">
              <h3 className="font-semibold text-text-primary mb-1">{post.title}</h3>
              {post.author && <p className="text-text-muted text-xs">{post.author.name}</p>}
              <p className="text-text-muted text-xs mt-1">{post.publishedAt?.slice(0, 10)}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}
```

```tsx
// src/app/[locale]/blog/[slug]/page.tsx
import { notFound } from 'next/navigation'
import { getBlogPostBySlug, getAllBlogPosts } from '@/sanity/queries'
import { RichText } from '@/components/ui/RichText'
import { RelatedProducts } from '@/components/product/RelatedProducts'
import Image from 'next/image'
import { urlFor } from '@/sanity/client'
import type { Locale } from '@/types'

export async function generateStaticParams({ params: { locale } }: { params: { locale: string } }) {
  const posts = await getAllBlogPosts(locale as Locale)
  return posts.map((p: any) => ({ slug: p.slug }))
}

export default async function BlogArticle({ params: { locale, slug } }: { params: { locale: Locale; slug: string } }) {
  const post = await getBlogPostBySlug(slug, locale)
  if (!post) notFound()

  return (
    <article className="container max-w-3xl py-12">
      {post.coverImage && (
        <div className="relative h-72 rounded-xl overflow-hidden mb-8">
          <Image src={urlFor(post.coverImage).width(900).url()} alt={post.title} fill className="object-cover" />
        </div>
      )}
      <h1 className="font-display text-h1 font-bold text-text-primary mb-4">{post.title}</h1>
      <div className="flex items-center gap-3 mb-8 pb-6 border-b border-border">
        {post.author?.photo && (
          <div className="relative w-8 h-8 rounded-full overflow-hidden">
            <Image src={urlFor(post.author.photo).width(64).url()} alt={post.author.name} fill className="object-cover" />
          </div>
        )}
        <div>
          {post.author?.name && <p className="text-text-secondary text-sm font-medium">{post.author.name}</p>}
          {post.publishedAt && <p className="text-text-muted text-xs">{post.publishedAt.slice(0, 10)}</p>}
        </div>
      </div>
      {post.body && <RichText value={post.body} />}
      {post.relatedProducts?.length > 0 && (
        <div className="mt-12">
          <RelatedProducts products={post.relatedProducts} locale={locale} />
        </div>
      )}
    </article>
  )
}
```

- [ ] **Step 3: Write Contact page**
```tsx
// src/app/[locale]/contact/page.tsx
'use client' — wrap in a client component for form state

// Key form fields: name, email, phone (optional), type select, company (shows when type=b2b), message
// On submit: POST /api/contact, show Toast on success/error
// Two-column layout on md+: contact info left, form right
```
Follow the same pattern as OrderForm — `useForm` + `zodResolver` + fetch to `/api/contact`.

- [ ] **Step 4: Write Sanity Studio route**
```tsx
// src/app/studio/[[...index]]/page.tsx
'use client'
import { NextStudio } from 'next-sanity/studio'
import config from '@/../../sanity/sanity.config'
export const dynamic = 'force-dynamic'
export default function StudioPage() { return <NextStudio config={config} /> }
```

- [ ] **Step 5: Write `where-to-find/page.tsx`**
```tsx
import { getAllGymPartners, getAllPopUpEvents } from '@/sanity/queries'
import { SectionHeader } from '@/components/ui/SectionHeader'
import type { Locale } from '@/types'

export default async function WhereToFindPage({ params: { locale } }: { params: { locale: Locale } }) {
  const [partners, events] = await Promise.all([getAllGymPartners(), getAllPopUpEvents()])
  return (
    <div className="container py-12">
      <SectionHeader title="Where to Find Us" />
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
        {partners.map((p: any) => (
          <div key={p._id} className="bg-surface-2 border border-border rounded-lg p-5">
            <p className="font-semibold text-text-primary">{p.name}</p>
            <p className="text-text-muted text-sm mb-3">{p.address?.[locale]} · {p.city}</p>
            {p.mapUrl && <a href={p.mapUrl} target="_blank" rel="noopener" className="text-gold text-xs">View on map →</a>}
          </div>
        ))}
      </div>
      {events.length > 0 && (
        <>
          <SectionHeader title="Upcoming Pop-Ups" />
          <div className="space-y-3">
            {events.map((e: any) => (
              <div key={e._id} className="flex items-center gap-4 bg-surface-2 border border-border rounded-lg p-4">
                <div className="text-gold font-mono text-sm font-bold min-w-24">{e.date.slice(0, 10)}</div>
                <div>
                  <p className="text-text-primary font-medium">{e.title[locale]}</p>
                  <p className="text-text-muted text-sm">{e.location?.[locale]} · {e.city}</p>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
```

- [ ] **Step 6: Commit**
```bash
git add .
git commit -m "feat: add homepage, blog, contact, where-to-find, and Sanity Studio pages"
```

---

## Chunk 8: SEO & JSON-LD

### Task 14: Structured data and sitemap

**Files:**
- Create: `src/lib/jsonld.ts`
- Create: `src/app/sitemap.ts`
- Create: `src/app/robots.ts`

- [ ] **Step 1: Write `src/lib/jsonld.ts`**
```ts
import type { Product, BlogPost } from '@/types'

export function productJsonLd(product: Product, locale: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: product.tagline,
    offers: {
      '@type': 'Offer',
      price: product.price,
      priceCurrency: 'EGP',
      availability: product.available
        ? 'https://schema.org/InStock'
        : 'https://schema.org/OutOfStock',
    },
    ...(product.nutrition && {
      nutrition: {
        '@type': 'NutritionInformation',
        calories: `${product.nutrition.calories} calories`,
        proteinContent: `${product.nutrition.protein} g`,
        carbohydrateContent: `${product.nutrition.carbs} g`,
        fatContent: `${product.nutrition.fat} g`,
        fiberContent: `${product.nutrition.fiber} g`,
      },
    }),
  }
}

export function articleJsonLd(post: BlogPost) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: post.title,
    datePublished: post.publishedAt,
    author: post.author ? { '@type': 'Person', name: post.author.name } : undefined,
  }
}

export function organizationJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'Pharaoh Fit',
    url: 'https://pharaohfit.com',
    description: 'High protein Egyptian snacks. 20g+ protein, under 150 calories per serving.',
  }
}
```

- [ ] **Step 2: Add JSON-LD to product page** (edit `shop/[slug]/page.tsx`)
```tsx
// Add inside the page component, after the <> opening:
<script
  type="application/ld+json"
  dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd(product, locale)) }}
/>
```

- [ ] **Step 3: Write `src/app/sitemap.ts`**
```ts
import { getAllProducts, getAllBlogPosts } from '@/sanity/queries'
import type { MetadataRoute } from 'next'

const BASE = 'https://pharaohfit.com'
const LOCALES = ['en', 'ar']

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [products, posts] = await Promise.all([
    getAllProducts('en'),
    getAllBlogPosts('en'),
  ])

  const staticPages = ['', '/shop', '/nutrition', '/blog', '/about', '/where-to-find', '/contact', '/order']

  const staticEntries = LOCALES.flatMap(locale =>
    staticPages.map(path => ({
      url: `${BASE}/${locale}${path}`,
      lastModified: new Date(),
      changeFrequency: 'weekly' as const,
      priority: path === '' ? 1.0 : 0.8,
    }))
  )

  const productEntries = LOCALES.flatMap(locale =>
    products.map((p: any) => ({
      url: `${BASE}/${locale}/shop/${p.slug}`,
      lastModified: new Date(),
      changeFrequency: 'weekly' as const,
      priority: 0.9,
    }))
  )

  const blogEntries = LOCALES.flatMap(locale =>
    posts.map((p: any) => ({
      url: `${BASE}/${locale}/blog/${p.slug}`,
      lastModified: new Date(p.publishedAt ?? Date.now()),
      changeFrequency: 'monthly' as const,
      priority: 0.6,
    }))
  )

  return [...staticEntries, ...productEntries, ...blogEntries]
}
```

- [ ] **Step 4: Write `src/app/robots.ts`**
```ts
import type { MetadataRoute } from 'next'
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: '*', allow: '/', disallow: ['/studio', '/api/'] },
    ],
    sitemap: 'https://pharaohfit.com/sitemap.xml',
  }
}
```

- [ ] **Step 5: Commit**
```bash
git add .
git commit -m "feat: add JSON-LD structured data, sitemap, and robots.txt"
```

---

## Chunk 9: Final Integration & Deploy

### Task 15: Deploy to Netlify

**Files:**
- Modify: `.env.local.example` (verify all vars)
- Create: `DEPLOYMENT.md`

- [ ] **Step 1: Set up Sanity project**
```bash
cd sanity && npx sanity init
# Follow prompts: create new project, dataset=production
# Note the projectId → add to .env.local
```

- [ ] **Step 2: Create Google Sheet**
  - Create a new Google Sheet with two tabs: "Orders" and "Contact"
  - Orders headers (row 1): `Timestamp | Name | Phone | City | Products | Notes | Locale | Source`
  - Contact headers (row 1): `Timestamp | Name | Email | Phone | Type | Company | Message | Locale`
  - Create a Google Service Account, download JSON key, copy `client_email` and `private_key` to `.env.local`
  - Share the Sheet with the service account email (Editor access)

- [ ] **Step 3: Configure Netlify**
```bash
npm install -g netlify-cli
netlify login
netlify init
# Link to new site or existing
```

- [ ] **Step 4: Add env vars to Netlify**
```bash
netlify env:set NEXT_PUBLIC_SANITY_PROJECT_ID "your-project-id"
netlify env:set SANITY_API_TOKEN "your-token"
netlify env:set GOOGLE_SERVICE_ACCOUNT_EMAIL "..."
netlify env:set GOOGLE_PRIVATE_KEY "..."
netlify env:set GOOGLE_SHEET_ID "..."
netlify env:set STUDIO_USER "admin"
netlify env:set STUDIO_PASSWORD "..."
netlify env:set SANITY_WEBHOOK_SECRET "..."
```

- [ ] **Step 5: Register Sanity webhook**
  - Go to Sanity project → API → Webhooks
  - URL: `https://your-netlify-site.netlify.app/api/revalidate`
  - Header: `x-sanity-secret: <SANITY_WEBHOOK_SECRET>`
  - Trigger: on document publish/unpublish

- [ ] **Step 6: Build and test locally**
```bash
npm run build
# Expected: no errors, all pages generated
npm run start
# Verify: /, /en/shop, /ar/shop all render correctly
```

- [ ] **Step 7: Deploy**
```bash
netlify deploy --prod
# Verify: site live, /en and /ar routes work, LangToggle switches locale
```

- [ ] **Step 8: Smoke test checklist**
  - [ ] Homepage loads in both EN and AR
  - [ ] Product detail page renders nutrition label
  - [ ] Order form submits and row appears in Google Sheet
  - [ ] `/studio` prompts for password
  - [ ] Lighthouse score: Performance ≥ 90, SEO = 100, Accessibility ≥ 90
  - [ ] Arabic layout is RTL (`dir="rtl"` on html element)

- [ ] **Step 9: Final commit**
```bash
git add .
git commit -m "feat: production deployment — Pharaoh Fit v1.0"
```

---

## Quick Reference

| Command | Purpose |
|---|---|
| `npm run dev` | Local dev server |
| `npm run build` | Production build |
| `npx jest --watchAll` | Run tests in watch mode |
| `netlify dev` | Local Netlify environment with edge functions |
| `netlify deploy --prod` | Deploy to production |

## Environment Variables Required

```
NEXT_PUBLIC_SANITY_PROJECT_ID
NEXT_PUBLIC_SANITY_DATASET
SANITY_API_TOKEN
GOOGLE_SERVICE_ACCOUNT_EMAIL
GOOGLE_PRIVATE_KEY
GOOGLE_SHEET_ID
STUDIO_USER
STUDIO_PASSWORD
SANITY_WEBHOOK_SECRET
```
