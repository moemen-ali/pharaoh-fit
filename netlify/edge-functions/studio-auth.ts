import type { Context } from '@netlify/edge-functions'

export default async function handler(req: Request, context: Context) {
  const auth = req.headers.get('authorization') ?? ''
  if (!auth.startsWith('Basic ')) {
    return new Response('Unauthorized', {
      status: 401,
      headers: { 'WWW-Authenticate': 'Basic realm="Studio"' },
    })
  }

  const [user, password] = atob(auth.slice(6)).split(':')
  if (
    user !== Netlify.env.get('STUDIO_USER') ||
    password !== Netlify.env.get('STUDIO_PASSWORD')
  ) {
    return new Response('Forbidden', { status: 403 })
  }
  return context.next()
}
