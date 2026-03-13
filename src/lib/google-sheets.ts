import { google } from 'googleapis'
import type { Locale } from '@/types'

function getSheets() {
  const email = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL
  const key = process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, '\n')
  const sheetId = process.env.GOOGLE_SHEET_ID

  if (!email || !key || !sheetId) {
    throw new Error('Missing required Google Sheets environment variables')
  }

  const auth = new google.auth.GoogleAuth({
    credentials: {
      client_email: email,
      private_key: key,
    },
    scopes: ['https://www.googleapis.com/auth/spreadsheets'],
  })
  return { sheets: google.sheets({ version: 'v4', auth }), sheetId }
}

export type OrderInput = {
  name: string
  phone: string
  city: string
  products: Array<{ productId: string; name: string; qty: number }>
  notes: string
  locale: Locale
}

export async function appendOrderRow(input: OrderInput) {
  const { sheets, sheetId } = getSheets()
  const productsStr = input.products
    .map(p => `${p.name} x${p.qty}`)
    .join(', ')

  await sheets.spreadsheets.values.append({
    spreadsheetId: sheetId,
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
  locale: Locale
}

export async function appendContactRow(input: ContactInput) {
  const { sheets, sheetId } = getSheets()
  await sheets.spreadsheets.values.append({
    spreadsheetId: sheetId,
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
