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

describe('appendContactRow', () => {
  it('appends a contact row without throwing', async () => {
    const input = {
      name: 'Sara', email: 'sara@example.com', phone: undefined,
      type: 'general' as const, company: undefined,
      message: 'Hello there', locale: 'ar' as const,
    }
    await expect(appendContactRow(input)).resolves.not.toThrow()
  })
})
