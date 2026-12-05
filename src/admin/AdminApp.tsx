import { useEffect, useMemo, useState } from 'react'
import { Download, RotateCcw, Search } from 'lucide-react'
import clsx from 'clsx'
import type { TestRecord, Tier } from '../engine/types'
import { LEVEL } from '../engine/engine'
import { store, useTests } from '../store'
import { cloudOn } from '../cloud'
import { TIER_STYLE } from './labels'

export default function AdminApp() {
  const [state, setState] = useState(cloudOn ? 'loading' : 'ready')
  useEffect(() => { if (state === 'loading') store.loadRemote().then(() => setState('ready'), (e: Error) => setState(e.message)) }, [state])
  if (state === 'loading') return <p className="py-16 text-center font-bold text-soft">Loading tests...</p>
  if (state !== 'ready') return <p className="mx-auto max-w-md py-16 text-center font-bold text-bad">{state}</p>
  return <Tests />
}

/** Team sign-in for the deployed admin and content: one shared username and password, checked by api/tests.js. */
export function Login({ done }: { done: () => void }) {
  const [username, setUser] = useState('')
  const [password, setPw] = useState('')
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const submit = (e: React.FormEvent) => {
    e.preventDefault(); setBusy(true); setErr('')
    store.loadRemote({ username, password }).then(done, (x: Error) => { setErr(x.message === 'login' ? 'Wrong username or password.' : x.message); setBusy(false) })
  }
  const field = 'w-full rounded-xl border-2 border-line bg-white px-3 py-2.5 font-semibold text-deep outline-none focus:border-blue'
  return (
    <form onSubmit={submit} className="mx-auto mt-16 flex max-w-sm flex-col gap-3 rounded-3xl border border-line bg-white p-6 shadow-[var(--shadow-card)]">
      <div><p className="m-0 text-sm font-extrabold text-orange-deep">Admin</p><h1 className="m-0 text-2xl text-deep">Team sign-in</h1></div>
      <label className="text-sm font-bold text-soft">Username<input autoComplete="username" required autoFocus value={username} onChange={e => setUser(e.target.value)} className={field} /></label>
      <label className="text-sm font-bold text-soft">Password<input type="password" autoComplete="current-password" required value={password} onChange={e => setPw(e.target.value)} className={field} /></label>
      {err && <p role="alert" className="m-0 text-sm font-bold text-bad">{err}</p>}
      <button disabled={busy} className="rounded-full bg-blue px-4 py-2.5 font-extrabold text-white disabled:opacity-60">{busy ? 'Signing in...' : 'Sign in'}</button>
    </form>
  )
}

const cell = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`
function downloadCsv(name: string, rows: unknown[][]) {
  const blob = new Blob(['﻿' + rows.map(r => r.map(cell).join(',')).join('\n')], { type: 'text/csv;charset=utf-8' })
  const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: name })
  a.click(); URL.revokeObjectURL(a.href)
}
const testsCsv = (list: TestRecord[]) => downloadCsv('placement-tests.csv', [
  ['Name', 'Student ID', 'Phone', 'Age', 'Grade', 'Level', 'Overall score', 'Date'],
  ...list.map(t => [t.name, t.code || '', t.phone || '', t.age, t.placement!.grade, LEVEL[t.tier!.tier], `${t.tier!.strength}%`, new Date(t.createdAt).toISOString().slice(0, 10)]),
])

/** PRD 7.1: finished tests only. One row per student: grade, level, overall score. */
function Tests() {
  const all = useTests()
  const tests = useMemo(() => all.filter(t => t.status === 'done'), [all])
  const [q, setQ] = useState('')
  const needle = q.trim().toLowerCase().replace(/\s/g, '')
  const list = tests.filter(t => !needle || `${t.name} ${t.code} ${t.phone}`.toLowerCase().replace(/\s/g, '').includes(needle))
  const th = 'border-b border-line px-3 py-2 text-start font-bold'
  return (
    <div className="mx-auto max-w-4xl px-4 py-6">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div><p className="m-0 text-sm font-extrabold text-orange-deep">Admin</p><h1 className="m-0 text-3xl text-deep">Placement tests</h1><p className="m-0 text-sm text-soft">{tests.length} finished tests.</p></div>
        {cloudOn && <button onClick={() => store.loadRemote()} className="flex items-center gap-1.5 rounded-full border-2 border-line bg-white px-3 py-1.5 text-sm font-bold text-soft hover:border-blue"><RotateCcw size={14} /> Refresh</button>}
      </div>
      <section className="rounded-3xl border border-line bg-white p-4 shadow-[var(--shadow-card)]">
        <div className="mb-3 flex flex-wrap gap-2">
          <label className="flex min-w-[220px] flex-1 items-center gap-2 rounded-xl border-2 border-line px-3"><Search size={16} className="text-soft" /><input value={q} onChange={e => setQ(e.target.value)} placeholder="Search by name, ID or phone" className="min-w-0 flex-1 py-2 outline-none" /></label>
          <button onClick={() => testsCsv(list)} className="flex items-center gap-1.5 rounded-xl border-2 border-line px-3 font-bold hover:border-blue"><Download size={15} /> Export CSV</button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-sm">
            <thead><tr className="text-xs text-soft"><th className={th}>Student</th><th className={th}>Grade</th><th className={th}>Level</th><th className={clsx(th, 'text-end')}>Overall score</th></tr></thead>
            <tbody>
              {list.map(t => (
                <tr key={t.id}>
                  <td className="border-b border-line px-3 py-2"><b>{t.name}</b><span className="block text-xs text-soft" dir="ltr">{[t.code, t.phone].filter(Boolean).join(' · ')}</span></td>
                  <td className="border-b border-line px-3 font-bold">Grade {t.placement!.grade}</td>
                  <td className="border-b border-line px-3"><TierBadge tier={t.tier!.tier} /></td>
                  <td className="border-b border-line px-3 text-end font-bold">{t.tier!.strength}%</td>
                </tr>
              ))}
            </tbody>
          </table>
          {!list.length && <p className="p-6 text-center text-soft">No tests match.</p>}
        </div>
      </section>
    </div>
  )
}

/* ---------------------------------------------------------------- shared with Content */
export function TierBadge({ tier, big }: { tier: Tier; big?: boolean }) {
  const s = TIER_STYLE[tier]
  return <span className={clsx('inline-flex items-center gap-1.5 whitespace-nowrap rounded-full font-extrabold', s.bg, s.fg, big ? 'px-3 py-1 text-base' : 'px-2 py-0.5 text-xs')}><i className="h-2 w-2 rounded-full" style={{ background: s.dot }} />Level {LEVEL[tier]}</span>
}
export function Panel({ title, sub, children, className }: { title: string; sub?: string; children: React.ReactNode; className?: string }) {
  return <section className={clsx('rounded-3xl border border-line bg-white p-5 shadow-[var(--shadow-card)]', className)}><h3 className="m-0 text-xl text-deep">{title}</h3>{sub ? <p className="m-0 mb-3 text-sm text-soft">{sub}</p> : <div className="mb-3" />}{children}</section>
}
export function Seg<T extends string>({ value, set, items, small }: { value: T; set: (v: T) => void; items: [T, React.ReactNode][]; small?: boolean }) {
  return (
    <div className="flex rounded-full bg-sky p-1">
      {items.map(([k, l]) => <button key={k} onClick={() => set(k)} aria-pressed={value === k} className={clsx('flex items-center gap-1.5 rounded-full font-bold', small ? 'px-2.5 py-0.5 text-xs' : 'px-3.5 py-1.5 text-sm', value === k ? 'bg-white text-deep shadow-sm' : 'text-soft')}>{l}</button>)}
    </div>
  )
}
