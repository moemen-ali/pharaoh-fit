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
      return NextResponse.json({ error: err.issues }, { status: 400 })
    console.error('[contact]', err)
    return NextResponse.json({ error: 'Internal error' }, { status: 500 })
  }
}
