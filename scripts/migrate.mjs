/**
 * Sanity bulk import from scripts/products.csv
 *
 * Usage:
 *   SANITY_TOKEN=<your-editor-token> node scripts/migrate.mjs
 *
 * Get a token: sanity.io → your project → API → Tokens → Add API token (Editor)
 */

import { createClient } from '@sanity/client'
import { readFileSync } from 'fs'
import { resolve, dirname } from 'path'
import { fileURLToPath } from 'url'

const __dirname = dirname(fileURLToPath(import.meta.url))

const PROJECT_ID = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || 'ux3bzvd2'
const DATASET    = process.env.NEXT_PUBLIC_SANITY_DATASET    || 'production'
const TOKEN      = process.env.SANITY_TOKEN

if (!TOKEN) {
  console.error('❌  SANITY_TOKEN is required.')
  console.error('   Get one at: sanity.io → your project → API → Tokens → Add API token (Editor)')
  process.exit(1)
}

const client = createClient({ projectId: PROJECT_ID, dataset: DATASET, apiVersion: '2024-01-01', token: TOKEN, useCdn: false })

// ── CSV parser ──────────────────────────────────────────────────────────────
function parseCSV(filePath) {
  const lines = readFileSync(filePath, 'utf-8').trim().split('\n')
  const headers = lines[0].split(',')
  return lines.slice(1).map(line => {
    const values = line.split(',')
    return Object.fromEntries(headers.map((h, i) => [h.trim(), (values[i] || '').trim()]))
  })
}

// ── Helpers ─────────────────────────────────────────────────────────────────
function slugify(str) {
  return str.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '')
}

function splitPipe(str) {
  return str ? str.split('|').map(s => s.trim()).filter(Boolean) : []
}

// ── Upsert helpers (createOrReplace by deterministic _id) ───────────────────
async function upsertCategory(row) {
  const id = 'category-' + slugify(row.category_en)
  await client.createOrReplace({
    _id:     id,
    _type:   'category',
    name:    { en: row.category_en, ar: row.category_ar },
    goalTag: row.category_goal,
  })
  console.log(`  ✓ category: ${row.category_en}`)
  return id
}

async function upsertNutrition(row) {
  const id = 'nutrition-' + slugify(row.name_en)
  await client.createOrReplace({
    _id:         id,
    _type:       'nutritionFacts',
    name:        row.name_en,
    servingSize: row.serving_size,
    calories:    Number(row.calories),
    protein:     Number(row.protein),
    carbs:       Number(row.carbs),
    fat:         Number(row.fat),
    fiber:       row.fiber   ? Number(row.fiber)  : undefined,
    sugar:       row.sugar   ? Number(row.sugar)  : undefined,
    sodium:      row.sodium  ? Number(row.sodium) : undefined,
    allergens:       splitPipe(row.allergens),
    certifications:  splitPipe(row.certifications),
  })
  console.log(`  ✓ nutrition: ${row.name_en}`)
  return id
}

async function upsertProduct(row, categoryId, nutritionId) {
  const slug = slugify(row.name_en)
  await client.createOrReplace({
    _id:   'product-' + slug,
    _type: 'product',
    name:    { en: row.name_en, ar: row.name_ar },
    tagline: { en: row.tagline_en, ar: row.tagline_ar },
    slug:    { _type: 'slug', current: slug },
    price:   Number(row.price),
    available: row.available !== 'false',
    featured:  row.featured === 'true',
    tags:      splitPipe(row.tags),
    category:  { _type: 'reference', _ref: categoryId },
    nutrition: { _type: 'reference', _ref: nutritionId },
  })
  console.log(`  ✓ product: ${row.name_en}`)
}

// ── Main ─────────────────────────────────────────────────────────────────────
async function main() {
  const csvPath = resolve(__dirname, 'products.csv')
  const rows    = parseCSV(csvPath)

  console.log(`\n📦 Importing ${rows.length} products into Sanity (${PROJECT_ID}/${DATASET})...\n`)

  for (const row of rows) {
    console.log(`→ ${row.name_en}`)
    const categoryId  = await upsertCategory(row)
    const nutritionId = await upsertNutrition(row)
    await upsertProduct(row, categoryId, nutritionId)
  }

  console.log('\n✅  Done! Open /studio to review your content.')
}

main().catch(err => { console.error('❌', err.message); process.exit(1) })
