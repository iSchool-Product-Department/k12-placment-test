import { useSyncExternalStore } from 'react'
import { DEFAULT_CONFIG, isExpired, seeded, simulate, startLevel } from './engine/engine'
import { BANK } from './data/ladder'
import type { Config, TestRecord } from './engine/types'
import { cloudOn, fetchTests, saveTest, type Login } from './cloud'

/**
 * Storage. This browser keeps its own open test (localStorage) so a student can resume;
 * finished tests go to Supabase, and the admin reads them back from there.
 */
const KEY = 'ischool.placement.v2.tests.5'
const CFG_KEY = 'ischool.placement.v2.config'
const PENDING = 'ischool.placement.pending'

const safeGet = (k: string) => { try { return localStorage.getItem(k) } catch { return null } }
const safeSet = (k: string, v: string) => { try { localStorage.setItem(k, v) } catch { /* private mode */ } }

let tests: TestRecord[] = loadLocal() ?? []
// Local development only (npm run dev without Supabase): sample students so the admin is not empty. Never in a build.
if (import.meta.env.DEV && !cloudOn && !tests.some(t => t.id.startsWith('sample'))) tests = [...tests, ...samples()]
let config: Config = { ...DEFAULT_CONFIG, ...JSON.parse(safeGet(CFG_KEY) || '{}') }
const subs = new Set<() => void>()
const emit = () => subs.forEach(f => f())

function loadLocal(): TestRecord[] | null {
  const raw = safeGet(KEY)
  if (raw) try { return (JSON.parse(raw) as TestRecord[]).map(t => (isExpired(t) ? { ...t, status: 'expired' as const } : t)) } catch { /* fall through */ }
  return null
}
function persist() { safeSet(KEY, JSON.stringify(tests)); emit() }

/** Cloud: a finished test goes to Supabase. Ids that failed stay queued and are sent again on the next save or page load. */
let pending: string[] = JSON.parse(safeGet(PENDING) || '[]')
async function push(ids: string[]) {
  pending = [...new Set([...pending, ...ids])]; safeSet(PENDING, JSON.stringify(pending))
  for (const id of pending) {
    const rec = tests.find(t => t.id === id)
    try { if (rec) await saveTest(rec); pending = pending.filter(x => x !== id) } catch { /* offline: retry later */ }
  }
  safeSet(PENDING, JSON.stringify(pending))
}
if (cloudOn && pending.length) push([])

/** Admin: finished tests from every device. */
let remote: TestRecord[] = []

export const store = {
  subscribe(f: () => void) { subs.add(f); return () => subs.delete(f) },
  tests: () => (cloudOn ? remote : tests),
  async loadRemote(login?: Login) { remote = await fetchTests(login); emit() },
  config: () => config,
  save(rec: TestRecord) {
    const i = tests.findIndex(t => t.id === rec.id)
    tests = i >= 0 ? tests.map(t => (t.id === rec.id ? rec : t)) : [rec, ...tests]
    persist()
    if (cloudOn && rec.status === 'done') push([rec.id]) // only finished tests go to Supabase
  },
  /** PRD 6.8: the open test in this browser, if it is less than 24 hours old. */
  resumable: () => tests.find(t => t.status === 'in_progress' && !isExpired(t)),
  remove(id: string) { tests = tests.filter(t => t.id !== id); persist() },
  setConfig(c: Config) { config = c; safeSet(CFG_KEY, JSON.stringify(c)); emit() },
}

export const useTests = () => useSyncExternalStore(store.subscribe, store.tests)
export const useConfig = () => useSyncExternalStore(store.subscribe, store.config)

/** Sample finished tests for local development: varied ages and skill, spread over the last week. */
function samples(): TestRecord[] {
  const names = ['Omar Khaled', 'Laila Hassan', 'Youssef Adel', 'Mariam Samir', 'Adam Fathy', 'Nour Ahmed', 'Ziad Mostafa', 'Salma Tarek', 'Karim Nabil', 'Hana Ali', 'Seif Ibrahim', 'Malak Yasser', 'Hamza Sherif', 'Jana Wael', 'Tamim Hossam', 'Lina Amr', 'Farida Magdy', 'Marwan Essam', 'Habiba Reda', 'Fares Ayman']
  const rng = seeded(42), now = Date.now()
  return names.map((name, i) => {
    const age = 6 + Math.floor(rng() * 13)
    const r = simulate(startLevel(age) + 0.3 + (rng() - 0.5) * 2.4, age, BANK, DEFAULT_CONFIG, rng, name)
    const createdAt = now - Math.floor(rng() * 7 * 864e5)
    return { ...r, id: `sample${i}`, simulated: false, createdAt, finishedAt: createdAt + (8 + Math.floor(rng() * 10)) * 60e3, lang: rng() > 0.6 ? 'ar' as const : 'en' as const }
  }).sort((a, b) => b.createdAt - a.createdAt)
}
