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
