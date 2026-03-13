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
