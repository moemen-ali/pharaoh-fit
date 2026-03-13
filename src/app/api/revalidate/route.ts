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
