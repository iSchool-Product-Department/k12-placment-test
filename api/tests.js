// Vercel function: the admin's finished tests, behind one team username and password.
// Needs ADMIN_USER, ADMIN_PASSWORD and SUPABASE_SERVICE_KEY (plus VITE_SUPABASE_URL) in Vercel's environment variables.
import { createHash, timingSafeEqual } from 'node:crypto'

const hash = s => createHash('sha256').update(String(s)).digest()
const same = (a, b) => timingSafeEqual(hash(a), hash(b))

export async function POST(request) {
  const { ADMIN_USER: user, ADMIN_PASSWORD: pass, SUPABASE_SERVICE_KEY: key, VITE_SUPABASE_URL: url } = process.env
  if (!user || !pass || !key || !url) return Response.json({ error: 'Admin is not set up on the server.' }, { status: 500 })
  const { username = '', password = '' } = await request.json().catch(() => ({}))
  if (!(same(username, user) & same(password, pass))) { // & not &&: always check both
    await new Promise(r => setTimeout(r, 1000)) // shortcut: slows guessing only; add rate limiting if the link spreads
    return Response.json({ error: 'Wrong username or password.' }, { status: 401 })
  }
  const r = await fetch(`${url}/rest/v1/tests?select=data&status=eq.done&order=updated_at.desc`, { headers: { apikey: key } })
  if (!r.ok) return Response.json({ error: `Could not load tests (${r.status}).` }, { status: 502 })
  return Response.json((await r.json()).map(x => x.data))
}
