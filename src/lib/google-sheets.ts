import { google } from 'googleapis'

function getSheets() {
  const auth = new google.auth.GoogleAuth({
    credentials: {
      client_email: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
      private_key: process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
    },
    scopes: ['https://www.googleapis.com/auth/spreadsheets'],
  })
  return google.sheets({ version: 'v4', auth })
}

const SHEET_ID = process.env.GOOGLE_SHEET_ID!

export type OrderInput = {
  name: string
  phone: string
  city: string
  products: Array<{ productId: string; name: string; qty: number }>
  notes: string
  locale: 'en' | 'ar'
}

export async function appendOrderRow(input: OrderInput) {
  const sheets = getSheets()
  const productsStr = input.products
    .map(p => `${p.name} x${p.qty}`)
    .join(', ')

  await sheets.spreadsheets.values.append({
    spreadsheetId: SHEET_ID,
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
  locale: 'en' | 'ar'
}

export async function appendContactRow(input: ContactInput) {
  const sheets = getSheets()
  await sheets.spreadsheets.values.append({
    spreadsheetId: SHEET_ID,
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
