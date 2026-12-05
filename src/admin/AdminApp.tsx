import { useEffect, useMemo, useState } from 'react'
import { ArrowDownRight, ArrowRight, ArrowUpRight, ChevronDown, Download, RotateCcw, Search } from 'lucide-react'
import clsx from 'clsx'
import type { TestRecord, Tier } from '../engine/types'
import { LEVEL, startGrade } from '../engine/engine'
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

/** The reason in one plain sentence, for operations and sales. */
const MEANS: Record<Tier, string> = { Explorers: 'needs more support', Creators: 'on track', Innovators: 'strong, ready for extra challenges' }
export function why(t: TestRecord) {
  const g0 = startGrade(t.age), g = t.placement!.grade, tr = t.tier!
  const placed = tr.reasons.includes('forcedExplorers') ? `Found the warm-up puzzles hard, so we placed them in Grade ${g} to build their basics.`
    : g > g0 ? `Got most of the Grade ${g0} questions right, so we moved them up to Grade ${g}.`
    : g < g0 ? `Found some Grade ${g0} questions hard, so we placed them in Grade ${g}.`
    : `Their answers fit Grade ${g} best.`
  return `${placed} Level ${LEVEL[tr.tier]}: ${MEANS[tr.tier]}.`
}
/** A short test or odd answers: worth confirming with the teacher. */
const checkIt = (t: TestRecord) => t.flags.includes('odd') || t.flags.includes('fast') || (t.tier!.confidence === 'Low' && !t.tier!.reasons.includes('forcedExplorers'))

/** Started at the age's grade, an arrow, the placed grade, then the level meter and the reason. */
function Reason({ t }: { t: TestRecord }) {
  const g0 = startGrade(t.age), g = t.placement!.grade, tier = t.tier!.tier, s = TIER_STYLE[tier]
  const Arrow = g > g0 ? ArrowUpRight : g < g0 ? ArrowDownRight : ArrowRight
  const pill = 'rounded-2xl border border-line bg-white px-3 py-1.5 text-center'
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-3">
        <div className={pill}><div className="text-[11px] font-bold text-soft">Age {t.age}, started at</div><div className="font-extrabold text-ink">Grade {g0}</div></div>
        <Arrow size={22} className={g > g0 ? 'text-blue' : g < g0 ? 'text-orange' : 'text-soft'} aria-hidden />
        <div className={clsx(pill, 'border-blue')}><div className="text-[11px] font-bold text-soft">Placed in</div><div className="font-extrabold text-deep">Grade {g}</div></div>
        <div className="ms-2 flex items-center gap-2" aria-label={`Level ${LEVEL[tier]} of 3`}>
          <div className="flex gap-1">{[1, 2, 3].map(i => <i key={i} className="h-5 w-2.5 rounded-full" style={{ background: i <= LEVEL[tier] ? s.dot : '#E6EDF1' }} />)}</div>
          <span className={clsx('text-sm font-extrabold', s.fg)}>Level {LEVEL[tier]} · {MEANS[tier].split(',')[0].replace(/^./, c => c.toUpperCase())}</span>
        </div>
      </div>
      <p className="m-0 text-sm text-ink">{why(t)}</p>
      {checkIt(t) && <p className="m-0 w-fit rounded-lg bg-warm px-2.5 py-1 text-xs font-bold text-orange-deep">Worth a quick check in the first session.</p>}
    </div>
  )
}

const cell = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`
function downloadCsv(name: string, rows: unknown[][]) {
  const blob = new Blob(['﻿' + rows.map(r => r.map(cell).join(',')).join('\n')], { type: 'text/csv;charset=utf-8' })
  const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: name })
  a.click(); URL.revokeObjectURL(a.href)
}
const testsCsv = (list: TestRecord[]) => downloadCsv('placement-tests.csv', [
  ['Name', 'Student ID', 'Phone', 'Age', 'Grade', 'Level', 'Overall score', 'Date', 'Reason'],
  ...list.map(t => [t.name, t.code || '', t.phone || '', t.age, t.placement!.grade, LEVEL[t.tier!.tier], `${t.tier!.strength}%`, new Date(t.createdAt).toISOString().slice(0, 10), why(t)]),
])

/** PRD 7.1: finished tests only. One row per student: grade, level, overall score. */
function Tests() {
  const all = useTests()
  const tests = useMemo(() => all.filter(t => t.status === 'done'), [all])
  const [q, setQ] = useState('')
  const [open, setOpen] = useState<string | null>(null)
  const needle = q.trim().toLowerCase().replace(/\s/g, '')
  const list = tests.filter(t => !needle || `${t.name} ${t.code} ${t.phone}`.toLowerCase().replace(/\s/g, '').includes(needle))
  const th = 'border-b border-line px-3 py-2 text-start font-bold'
  return (
    <div className="mx-auto max-w-screen-2xl px-4 py-6 sm:px-8">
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
              {list.map(t => [
                <tr key={t.id} onClick={() => setOpen(open === t.id ? null : t.id)} className="cursor-pointer hover:bg-mist" aria-expanded={open === t.id}>
                  <td className="border-b border-line px-3 py-2"><span className="flex items-start gap-2"><ChevronDown size={16} className={clsx('mt-0.5 shrink-0 text-soft transition-transform', open === t.id && 'rotate-180')} /><span><b>{t.name}</b><span className="block text-xs text-soft" dir="ltr">{[t.code, t.phone].filter(Boolean).join(' · ')}</span></span></span></td>
                  <td className="border-b border-line px-3 font-bold">Grade {t.placement!.grade}</td>
                  <td className="border-b border-line px-3"><TierBadge tier={t.tier!.tier} /></td>
                  <td className="border-b border-line px-3 text-end font-bold">{t.tier!.strength}%</td>
                </tr>,
                open === t.id && (
                  <tr key={t.id + '-why'}><td colSpan={4} className="border-b border-line bg-mist px-4 py-3 ps-10">
                    <Reason t={t} />
                  </td></tr>
                ),
              ])}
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
