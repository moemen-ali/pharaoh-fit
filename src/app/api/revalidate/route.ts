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

  let body: Record<string, unknown>
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 })
  }
  const tag = tagMap[body._type as string]
  if (tag) revalidateTag(tag, 'default')

  return NextResponse.json({ revalidated: tag ?? 'unknown' })
}
