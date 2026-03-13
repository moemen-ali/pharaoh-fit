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
