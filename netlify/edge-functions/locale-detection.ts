import type { Context } from '@netlify/edge-functions'

export default async function handler(req: Request, context: Context) {
  const url = new URL(req.url)
  if (url.pathname !== '/') return context.next()

  const accept = req.headers.get('accept-language') ?? ''
  const locale = accept.toLowerCase().includes('ar') ? 'ar' : 'en'
  return Response.redirect(new URL(`/${locale}`, req.url), 302)
}
