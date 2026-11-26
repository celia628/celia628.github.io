import { Canvas, useFrame } from '@react-three/fiber'
import { Suspense, useEffect, useRef, useState } from 'react'
import { NeutralToneMapping } from 'three'
import { Grade } from './scene/Grade'
import { Grain } from './Grain'
import { site } from './content/site'
import { allProjects, projects } from './content/projects'
import { LangToggle, Notebook, PaperRoll, SoundToggle } from './pages/Pages'
import { Guestbook, GuestbookActions, type GuestbookView } from './pages/Guestbook'
import { refreshNotes } from './guestbook'
import { t, useLang } from './lang'
import { Details, Projects } from './pages/Projects'
import { lightsOn, sfx } from './sound'
import { LABELS, pathOf, useRoute, type Route } from './route'
import { CameraRig } from './scene/CameraRig'
import { INTRO, SHOTS } from './scene/shots'
import { SlideTracker } from './scene/Projection'
import { Studio, type TrayAt } from './scene/Studio'
import { TagTracker, Tags } from './scene/Tags'

const PAGES = ['projects', 'experience', 'about'] as const

export default function App() {
  const [route, go, path] = useRoute()
  const lang = useLang()
  const [at, setAt] = useState<TrayAt>({ project: 0, slide: 0 })
  const [guestbook, setGuestbook] = useState<GuestbookView>(null)
  const [jobProject, setJobProject] = useState<string | null>(null)
  const [firstShot] = useState(() => SHOTS[route].position)
  const [ready, setReady] = useState(false)
  // A visit that opens on the landing starts on a wider shot until the first click.
  const [begun, setBegun] = useState(route !== 'landing')
  const soundStarted = useRef(route !== 'landing')
  useEffect(() => { void refreshNotes() }, [])
  useEffect(() => { setGuestbook(null) }, [route])

  // /projects/<id> opens that tray, and the address follows the tray
  useEffect(() => {
    const i = projects.findIndex((p) => path === `/projects/${p.id}`)
    if (i >= 0) setAt({ project: i, slide: 0 })
  }, [path])
  useEffect(() => {
    if (route === 'projects') history.replaceState(null, '', `/projects/${projects[at.project].id}`)
  }, [route, at.project])

  // the projector advances a slide on the way in, and on every change
  useEffect(() => {
    if (route === 'projects') sfx.slide()
  }, [route, at])

  // Esc steps back from an object to the whole set (an open photo closes first).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && !e.defaultPrevented && !document.querySelector('dialog[open], :popover-open') && go('landing')
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  })

  return (
    <>
      <Canvas
        shadows="variance"
        dpr={[1, 2]}
        gl={{ toneMapping: NeutralToneMapping }}
        camera={{ position: begun ? firstShot : INTRO.position, fov: 38, near: 0.05, far: 60 }}
        className={ready ? 'stage stage--ready' : 'stage'}
      >
        <Studio route={route} at={at} go={go} begun={begun} onNote={begun ? id => {
          if (route !== 'about') go('about')
          else setGuestbook(id ? { kind: 'board', id } : { kind: 'write' })
        } : undefined} />
        <CameraRig route={route} intro={!begun} />
        <TagTracker />
        <SlideTracker />
        <FirstSceneFrame onReady={() => setReady(true)} />
        {ready && <Suspense fallback={null}><Grade /></Suspense>}
      </Canvas>
      <Tags route={begun ? route : 'intro'} go={go} onNote={() => go('about')} />
      {!begun && (
        <button
          className="begin"
          disabled={!ready}
          onClick={() => {
            // Audio starts on the first desk-entry gesture, with no separate opening screen.
            if (!soundStarted.current) {
              lightsOn()
              soundStarted.current = true
            }
            sfx.projector()
            setBegun(true)
          }}
        >
          <span>{ready ? '点击任意位置，走近书桌' : '正在布置书桌…'}</span>
        </button>
      )}
      {/* the title slide on the wall is drawn as light; its words live here for readers and search */}
      {route === 'landing' && (
        <header className="sr-only">
          <h1>{site.name}</h1>
          <p>{t(site.caption, lang)}</p>
          <p>{t(site.place, lang)}</p>
        </header>
      )}
      {/* the settings in the corner, once the set is lit */}
      {begun && (
        <div className="settings">
          <LangToggle />
          <SoundToggle />
        </div>
      )}
      {begun && route === 'landing' && (
        <button className="desk-back" onClick={() => setBegun(false)} aria-label={lang === 'zh' ? '返回远景初始界面' : 'Back to the opening view'}>
          <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M14 5l-7 7 7 7M7 12h13" /></svg>
        </button>
      )}

      {route !== 'landing' && (
        <nav className="nav">
          <a href="/" onClick={link(go, 'landing')} className="nav__mark">
            <span aria-hidden="true">←</span> Back
          </a>
          <span className="nav__links">
            {PAGES.map((p) => (
              <a key={p} href={pathOf(p)} onClick={link(go, p)} aria-current={p === route ? 'page' : undefined}>
                {t(LABELS[p], lang)}
              </a>
            ))}
          </span>
        </nav>
      )}

      {/* keyed by route so each page's sheet re-runs its entrance */}
      <main className="reading" key={route}>
        {route === 'projects' && <Projects at={at} setAt={setAt} onBack={() => go('landing')} />}
        {/* the sheet's paper is drawn to its length, so a new language feeds a new sheet */}
        {route === 'experience' && <PaperRoll key={lang} onProject={setJobProject} />}
        {route === 'about' && <><div className="guestbook-launch"><GuestbookActions open={setGuestbook} /></div><Notebook onGuestbook={setGuestbook} /></>}
      </main>
      {guestbook && <Guestbook view={guestbook} open={setGuestbook} />}
      {jobProject && <Details p={allProjects.find(p => `/projects/${p.id}` === jobProject)!} close={() => setJobProject(null)} />}
      <Grain />
    </>
  )
}

// Wait for a rendered scene, not merely creation of the WebGL context.
function FirstSceneFrame({ onReady }: { onReady: () => void }) {
  const frames = useRef(0)
  useFrame(() => {
    if (++frames.current === 2) {
      performance.mark('desk-first-frame')
      onReady()
    }
  })
  return null
}

function link(go: (r: Route) => void, route: Route) {
  return (e: React.MouseEvent) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return
    e.preventDefault()
    go(route)
  }
}
