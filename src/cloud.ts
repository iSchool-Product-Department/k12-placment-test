/// <reference types="vite/client" />
import type { TestRecord } from './engine/types'

/** Supabase over plain REST. Off only in local development without the two env values: then tests stay in this browser. */
const URL_ = import.meta.env.VITE_SUPABASE_URL as string | undefined
const KEY = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined
export const cloudOn = !!(URL_ && KEY)

declare const __ADMIN_KEY__: string | null
/** A build reads results through /api/tests with the team login. The service key stays on the server and the local dev server. */
export const adminKey = __ADMIN_KEY__
export const studentOnly = import.meta.env.PROD

// apikey alone: the new sb_publishable_/sb_secret_ keys are not JWTs and fail as a Bearer token (401).
const headers = () => ({ apikey: KEY!, 'Content-Type': 'application/json' })

export async function saveTest(rec: TestRecord) {
  const r = await fetch(`${URL_}/rest/v1/rpc/save_test`, { method: 'POST', headers: headers(), body: JSON.stringify({ rec }) })
  if (!r.ok) throw new Error(`save ${r.status} ${await r.text()}`)
}

export interface Login { username: string; password: string }
const LOGIN = 'ischool.placement.admin'
/** Kept until the browser tab closes. */
const savedLogin = (): Login | null => { try { return JSON.parse(sessionStorage.getItem(LOGIN) || 'null') } catch { return null } }
export const needsLogin = () => studentOnly && !savedLogin()

/** All finished tests. Local dev reads Supabase with the service key; a build asks /api/tests with the team login. */
export async function fetchTests(login = savedLogin()): Promise<TestRecord[]> {
  if (studentOnly) {
    if (!login) throw new Error('login')
    const r = await fetch('/api/tests', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(login) })
    const body = await r.json().catch(() => ({ error: `Could not load tests (${r.status}).` }))
    if (r.status === 401) { try { sessionStorage.removeItem(LOGIN) } catch { /* */ } throw new Error('login') }
    if (!r.ok) throw new Error(body.error)
    try { sessionStorage.setItem(LOGIN, JSON.stringify(login)) } catch { /* private mode */ }
    return body
  }
  if (!adminKey) throw new Error('Add SUPABASE_SERVICE_KEY to .env.local, then restart npm run dev.')
  const r = await fetch(`${URL_}/rest/v1/tests?select=data&status=eq.done&order=updated_at.desc`, { headers: { apikey: adminKey } })
  if (!r.ok) throw new Error(`load ${r.status}`)
  return (await r.json()).map((x: { data: TestRecord }) => x.data)
}
