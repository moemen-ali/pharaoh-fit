import { appendOrderRow, appendContactRow } from '@/lib/google-sheets'
import { google } from 'googleapis'

jest.mock('googleapis', () => ({
  google: {
    auth: {
      GoogleAuth: jest.fn().mockReturnValue({ getClient: jest.fn() }),
    },
    sheets: jest.fn().mockReturnValue({
      spreadsheets: {
        values: { append: jest.fn().mockResolvedValue({ data: {} }) },
      },
    }),
  },
}))

function getMockAppend() {
  const results = (google.sheets as jest.Mock).mock.results
  return results[results.length - 1]?.value.spreadsheets.values.append as jest.Mock
}

// Provide required env vars
beforeEach(() => {
  process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL = 'test@test.com'
  process.env.GOOGLE_PRIVATE_KEY = 'test-key'
  process.env.GOOGLE_SHEET_ID = 'test-sheet-id'
  // Reset sheets mock so each test gets a fresh instance
  ;(google.sheets as jest.Mock).mockReturnValue({
    spreadsheets: {
      values: { append: jest.fn().mockResolvedValue({ data: {} }) },
    },
  })
})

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
    await appendOrderRow(input)

    const mockAppend = getMockAppend()
    expect(mockAppend).toHaveBeenCalledTimes(1)
    const callArgs = mockAppend.mock.calls[0][0]
    expect(callArgs.range).toBe('Orders!A:H')
    expect(callArgs.spreadsheetId).toBe('test-sheet-id')

    const row = callArgs.requestBody.values[0]
    expect(row[1]).toBe('Ahmed')      // Name
    expect(row[2]).toBe('+201234567890') // Phone
    expect(row[3]).toBe('Cairo')      // City
    expect(row[4]).toBe('Power Bar x2, Clusters x1') // Products serialized
    expect(row[6]).toBe('en')         // Locale
    expect(row[7]).toBe('website')    // Source
  })
})

describe('appendContactRow', () => {
  it('appends a contact row to the Contact sheet', async () => {
    const input = {
      name: 'Sara', email: 'sara@example.com', phone: undefined,
      type: 'general' as const, company: undefined,
      message: 'Hello there', locale: 'ar' as const,
    }
    await appendContactRow(input)

    const mockAppend = getMockAppend()
    expect(mockAppend).toHaveBeenCalledTimes(1)
    const callArgs = mockAppend.mock.calls[0][0]
    expect(callArgs.range).toBe('Contact!A:H')

    const row = callArgs.requestBody.values[0]
    expect(row[1]).toBe('Sara')
    expect(row[2]).toBe('sara@example.com')
    expect(row[3]).toBe('')          // phone undefined → ''
    expect(row[4]).toBe('general')
    expect(row[5]).toBe('')          // company undefined → ''
    expect(row[6]).toBe('Hello there')
    expect(row[7]).toBe('ar')
  })
})
