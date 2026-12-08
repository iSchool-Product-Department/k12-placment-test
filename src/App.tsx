import { Component, useEffect, useState, type ReactNode } from 'react'
import clsx from 'clsx'
import { GraduationCap, LayoutDashboard, Library, Volume2, VolumeX } from 'lucide-react'
import { setMuted, useMuted } from './sound'
import StudentApp from './student/StudentApp'
import AdminApp, { Login } from './admin/AdminApp'
import { needsLogin } from './cloud'
import ContentApp, { Characters } from './content/ContentApp'
import type { Lang } from './i18n'

// Real paths: / is the student test, /admin, /admin/<id>, /content/<tab>. Old #/admin links still land in the right place.
if (location.hash.startsWith('#/')) history.replaceState(null, '', '/' + location.hash.slice(2).replace(/^student$/, ''))
const read = () => (location.pathname.replace(/^\/+|\/+$/g, '') || 'student').split('/')

// Last line of defence: a render error shows this instead of a blank white page. Changing view resets it.
class Safe extends Component<{ children: ReactNode }, { err: Error | null }> {
  state = { err: null as Error | null }
  static getDerivedStateFromError(err: Error) { return { err } }
  componentDidCatch(err: Error) { console.error(err) }
  render() {
    if (!this.state.err) return this.props.children
    return (
      <div className="mx-auto mt-16 max-w-md rounded-3xl border border-line bg-white p-6 text-center shadow-[var(--shadow-card)]">
        <h2 className="m-0 text-2xl text-deep">Something went wrong on this screen</h2>
        <p className="mb-4 mt-2 text-soft">Your answers so far are saved.</p>
        <button onClick={() => location.reload()} className="rounded-full bg-orange px-6 py-2.5 font-extrabold text-white">Reload</button>
      </div>
    )
  }
}

export default function App() {
  const [route, setRoute] = useState(read)
  const [lang, setLang] = useState<Lang>('en')
  const muted = useMuted()
  useEffect(() => { const f = () => { setRoute(read()); window.scrollTo(0, 0) }; addEventListener('popstate', f); return () => removeEventListener('popstate', f) }, [])
  const go = (h: string) => { history.pushState(null, '', h === 'student' ? '/' : '/' + h); setRoute(read()); window.scrollTo(0, 0) }
  // Students only see the test at /, with no tabs. On the deployed site, admin and content need the team login.
  const view = ['admin', 'content'].includes(route[0]) ? route[0] : 'student'
  const [signedIn, setSignedIn] = useState(() => !needsLogin())
  const studentRtl = view === 'student' && lang === 'ar'
  useEffect(() => { document.documentElement.lang = studentRtl ? 'ar' : 'en'; document.documentElement.dir = studentRtl ? 'rtl' : 'ltr' }, [studentRtl])
  const tabs: [string, string, React.ReactNode][] = [['student', 'Student', <GraduationCap size={16} />], ['admin', 'Admin', <LayoutDashboard size={16} />], ['content', 'Content', <Library size={16} />]]
  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-30 bg-blue text-white shadow-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-4" dir="ltr">
          <img src="/ischool-logo-white.png" alt="iSchool" className="h-7 w-auto sm:h-8" />
          <span className="hidden font-[var(--font-head)] text-lg font-bold sm:inline">Placement Test</span>
          {view !== 'student' && signedIn && <nav className="ms-auto flex rounded-full bg-deep/50 p-1">
            {tabs.map(([k, l, i]) => (
              <button key={k} onClick={() => go(k)} aria-pressed={view === k} className={clsx('flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-extrabold', view === k ? 'bg-white text-deep' : 'text-white/90 hover:text-white')}>{i}<span className="hidden sm:inline">{l}</span></button>
            ))}
          </nav>}
          {view === 'student' && (
            <button onClick={() => setMuted(!muted)} aria-pressed={!muted} aria-label={muted ? 'Sound off' : 'Sound on'} title={muted ? 'Sound off' : 'Sound on'}
              className="ms-auto grid h-9 w-9 place-items-center rounded-full bg-deep/50 text-white hover:bg-deep/70">{muted ? <VolumeX size={18} /> : <Volume2 size={18} />}</button>
          )}
          {view === 'student' && (
            <div className="flex rounded-full bg-deep/50 p-1">
              {(['en', 'ar'] as Lang[]).map(l => <button key={l} onClick={() => setLang(l)} aria-pressed={lang === l} className={clsx('rounded-full px-2.5 py-1.5 text-sm font-extrabold', lang === l ? 'bg-white text-deep' : 'text-white/90')}>{l === 'en' ? 'EN' : 'عربي'}</button>)}
            </div>
          )}
        </div>
      </header>
      <main><Safe key={route.join('-')}>
        {view === 'student' && <StudentApp key={lang} lang={lang} />}
        {/* Characters is open to anyone with the link: only public pictures and videos, no test data */}
        {view === 'content' && route[1] === 'characters' && !signedIn && <div className="mx-auto max-w-6xl px-4 py-6"><Characters /></div>}
        {view !== 'student' && !signedIn && !(view === 'content' && route[1] === 'characters') && <Login done={() => setSignedIn(true)} />}
        {view === 'admin' && signedIn && <AdminApp />}
        {view === 'content' && signedIn && <ContentApp route={route} go={go} />}
      </Safe></main>
    </div>
  )
}
