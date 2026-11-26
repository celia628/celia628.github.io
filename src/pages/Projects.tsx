import { createContext, useContext, useEffect, useRef, useState, type RefObject } from 'react'
import { createPortal } from 'react-dom'
import { contextOf, projects, slidesOf, type Project, type Slide } from '../content/projects'
import { stage } from '../scene/Projection'
import type { TrayAt } from '../scene/Studio'
import { t, useLang, type Lang } from '../lang'
import { PhotoViewer } from './Pages'

// The Projects page. On a wide screen the projected frame is the stage: the
// document is real DOM fitted onto it (SlideTracker), the trays hang above it
// and previous/next project controls sit below. Each project scrolls vertically.
// KINX embeds the original V2 case study; phones get the same reading flow.

const narrowQuery = matchMedia('(max-width: 720px)')
const caseDocuments = new Set(['mediation', 'recall', 'youdao', 'xpeng', 'relocation', 'events', 'vita', 'bubblucc', 'jingshan'])

const UI = {
  details: { en: 'Project details', zh: '项目详情' },
  site: { en: 'Visit the site →', zh: '访问网站 →' },
  film: { en: 'The film', zh: '演示视频' },
  results: { en: 'Results', zh: '结果' },
  limits: { en: 'Results and limits', zh: '结果与局限' },
  story: { en: 'Read the full story', zh: '阅读完整介绍' },
  next: { en: 'Next', zh: '下一个' },
}

type ProjectsProps = { at: TrayAt; setAt: (at: TrayAt) => void; onBack: () => void }

const ExpandedProjects = createContext<{
  expanded: boolean
  setExpanded: (expanded: boolean) => void
  nav: RefObject<HTMLElement | null>
} | null>(null)

export function Projects({ at, setAt, onBack }: ProjectsProps) {
  const [narrow, setNarrow] = useState(narrowQuery.matches)
  const [expanded, setExpanded] = useState(false)
  const nav = useRef<HTMLElement>(null)
  useEffect(() => {
    const on = () => setNarrow(narrowQuery.matches)
    narrowQuery.addEventListener('change', on)
    return () => narrowQuery.removeEventListener('change', on)
  }, [])
  useEffect(() => {
    if (!expanded && nav.current?.matches(':popover-open')) nav.current.hidePopover()
    if (expanded) nav.current?.querySelector('[aria-current]')?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  }, [expanded, at.project])
  return <ExpandedProjects.Provider value={{ expanded, setExpanded, nav }}>
    {narrow ? <ProjectScroll at={at} setAt={setAt} onBack={onBack} /> : <ProjectStage at={at} setAt={setAt} onBack={onBack} />}
    {createPortal(<nav ref={nav} popover="manual" className="expanded-project-trays" aria-label="项目目录">
      {projects.map((p, i) => <button key={p.id} aria-current={i === at.project || undefined} onClick={() => setAt({ project: i, slide: 0 })}>
        <span>{String(i + 1).padStart(2, '0')}</span> {p.directoryTitle ?? p.title}
      </button>)}
    </nav>, document.body)}
  </ExpandedProjects.Provider>
}

function ProjectStage({ at, setAt, onBack }: ProjectsProps) {
  const p = projects[at.project]
  const [details, setDetails] = useState(false)
  // the slide changes while the shutter is shut (Projection.tsx), not before
  const [shown, setShown] = useState(at)
  useEffect(() => {
    const t = setTimeout(() => setShown(at), 140)
    return () => clearTimeout(t)
  }, [at.project, at.slide])
  const go = (project: number) => setAt({ project: Math.max(0, Math.min(projects.length - 1, project)), slide: 0 })

  useEffect(() => {
    // captured, so Esc closes the details before it leaves the page
    const onKey = (e: KeyboardEvent) => {
      if (details || document.querySelector('dialog[open]') || (e.target as HTMLElement)?.closest('input, textarea, select, video, [contenteditable="true"]')) {
        return
      }
      if (e.key === 'ArrowRight') { e.preventDefault(); go(at.project + 1) }
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(at.project - 1) }
    }
    addEventListener('keydown', onKey, true)
    return () => removeEventListener('keydown', onKey, true)
  })

  const sp = projects[shown.project]
  return (
    <>
      <nav className="trays" ref={(el) => void (stage.above = el)} aria-label="Projects">
        {projects.map((q, i) => (
          <button key={q.id} aria-current={i === at.project || undefined} onClick={() => setAt({ project: i, slide: 0 })}>
            <span>{String(i + 1).padStart(2, '0')}</span> {q.directoryTitle ?? q.title}
          </button>
        ))}
      </nav>
      <section className="slide project-document" ref={(el) => void (stage.slide = el)} aria-label={sp.title}>
        {caseDocuments.has(sp.id) ? <CaseDocument key={sp.id} p={sp} onBack={onBack} /> : sp.id === 'kinx' ? <KinxDocument key={sp.id} onBack={onBack} /> : <div className="project-pages" key={sp.id} tabIndex={0} aria-label={`${sp.title} · 上下滚动阅读`}>
          {slidesOf(sp).map((slide, i) => <section className="project-page" key={i}><SlideView p={sp} slide={slide} openDetails={() => setDetails(true)} /></section>)}
          <div className="project-page project-page--text"><ProjectSections p={sp} /></div>
        </div>}
      </section>
      <div className="slide-nav project-navigation" ref={(el) => void (stage.below = el)}>
        <ProjectNavigation at={at} setAt={setAt} />
      </div>
      {details && createPortal(<Details p={p} close={() => setDetails(false)} />, document.body)}
    </>
  )
}

function ProjectNavigation({ at, setAt }: Pick<ProjectsProps, 'at' | 'setAt'>) {
  const lang = useLang()
  const previous = lang === 'zh' ? '上一个项目' : 'Previous project'
  const next = lang === 'zh' ? '下一个项目' : 'Next project'
  return <>
    <button disabled={at.project === 0} onClick={() => setAt({ project: at.project - 1, slide: 0 })} aria-label={previous} title={previous}>← <span>{previous}</span></button>
    <span className="project-position" aria-live="polite">{String(at.project + 1).padStart(2, '0')} / {String(projects.length).padStart(2, '0')}</span>
    <button disabled={at.project === projects.length - 1} onClick={() => setAt({ project: at.project + 1, slide: 0 })} aria-label={next} title={next}><span>{next}</span> →</button>
  </>
}

function ProjectSections({ p }: { p: Project }) {
  const lang = useLang()
  return <>{p.details.map(d => <section key={t(d.heading, 'en')}><h3>{t(d.heading, lang)}</h3>{d.body.map(b => <p key={t(b, 'en')}>{t(b, lang)}</p>)}</section>)}</>
}

function KinxDocument({ onBack }: { onBack: () => void }) {
  return <CaseFrame title="KINX 完整案例" src="/case-studies/pages/prosthetic.html" onBack={onBack} />
}

function CaseDocument({ p, onBack }: { p: Project; onBack: () => void }) {
  return <CaseFrame title={`${p.title} 完整案例`} src={p.id === 'relocation' ? '/case-studies/legacy/pages/village.html' : p.id === 'jingshan' ? '/case-studies/legacy/pages/cbd.html' : `/case-studies/pages/${p.id}.html`} onBack={onBack} />
}

// Promote the existing iframe into the browser's top layer. No remount or
// reload: reading position, prototype interactions and V1 charts stay intact.
function CaseFrame({ title, src, onBack }: { title: string; src: string; onBack: () => void }) {
  const frame = useRef<HTMLIFrameElement>(null)
  const projectView = useContext(ExpandedProjects)
  useEffect(() => {
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && frame.current?.matches(':popover-open')) {
        event.preventDefault()
        event.stopImmediatePropagation()
        frame.current.contentDocument?.querySelector<HTMLButtonElement>('[data-case-expand]')?.click()
      }
    }
    addEventListener('keydown', escape, true)
    return () => removeEventListener('keydown', escape, true)
  }, [])
  return <iframe ref={frame} data-project-reader={projectView ? '' : undefined} className="case-reader__frame kinx-document" title={title} src={src} onLoad={event => {
    const iframe = event.currentTarget
    const doc = iframe.contentDocument
    const back = doc?.querySelector<HTMLElement>('[data-case-back], .case-header .back-link, .legacy-title-row > button')
    if (!doc || !back) return
    const button = doc.createElement('button')
    button.type = 'button'
    button.dataset.caseExpand = ''
    button.className = back.className
    button.style.cssText = 'display:grid;place-items:center;width:44px;height:44px;padding:10px;border:0;background:transparent;color:inherit;cursor:pointer;justify-self:start'
    const paint = (expanded: boolean) => {
      button.title = expanded ? '收起项目页面（Esc）' : '放大项目页面'
      button.setAttribute('aria-label', button.title)
      button.setAttribute('aria-expanded', String(expanded))
      button.innerHTML = `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${expanded ? 'M3 8h5V3M8 8 3 3M16 3v5h5M16 8l5-5M21 16h-5v5M16 16l5 5M8 21v-5H3M8 16l-5 5' : 'M8 3H3v5M3 3l6 6M16 3h5v5M21 3l-6 6M21 16v5h-5M21 21l-6-6M8 21H3v-5M3 21l6-6'}"/></svg>`
    }
    paint(false)
    back.replaceWith(button)
    button.addEventListener('click', () => {
      const expanded = iframe.matches(':popover-open')
      const scroll = { left: iframe.contentWindow!.scrollX, top: iframe.contentWindow!.scrollY, behavior: 'instant' as ScrollBehavior }
      if (expanded) {
        iframe.hidePopover()
        iframe.removeAttribute('popover')
      } else {
        iframe.setAttribute('popover', 'manual')
        iframe.showPopover()
        // Keep the project directory above the iframe's top-layer backdrop,
        // including when a new project has finished loading while expanded.
        const nav = projectView?.nav.current
        if (nav) {
          if (nav.matches(':popover-open')) nav.hidePopover()
          nav.showPopover()
        }
      }
      projectView?.setExpanded(!expanded)
      paint(!expanded)
      iframe.contentWindow!.scrollTo(scroll)
      button.focus({ preventScroll: true })
    })
    doc.addEventListener('keydown', event => {
      if (event.key !== 'Escape' || doc.querySelector('dialog[open]')) return
      event.preventDefault()
      if (iframe.matches(':popover-open')) button.click()
      else onBack()
    })
    if (projectView?.expanded && !iframe.matches(':popover-open')) button.click()
  }} />
}

// Who the project was made with, between the pitch and the stack.
function With({ p, lang }: { p: Project; lang: Lang }) {
  if (!p.with) return null
  const a = (
    <a href={p.with.href} target="_blank" rel="noreferrer">
      {p.with.name}
    </a>
  )
  return <p className="meta with">{lang === 'zh' ? <>与 {a} 合作完成</> : <>Built with {a}</>}</p>
}

// One slide: a large picture at the left, a short text at the right.
function SlideView({ p, slide, openDetails }: { p: Project; slide: Slide; openDetails: () => void }) {
  const lang = useLang()
  const actions = (
    <p className="slide__actions">
      {p.id !== 'recall' && <button onClick={openDetails}>{p.id === 'mediation' ? 'APP 原型' : t(UI.details, lang)}</button>}
      {p.site && <a href={p.site} target="_blank" rel="noreferrer">{t(UI.site, lang)}</a>}
      {p.links.map((l) => (
        <a key={l.href} href={l.href} target={p.id === 'kinx' ? undefined : '_blank'} rel="noreferrer" onClick={p.id === 'kinx' ? (e) => { e.preventDefault(); openDetails() } : undefined}>
          {t(l.label, lang)}
        </a>
      ))}
    </p>
  )
  if (slide.kind === 'cover')
    return (
      <div className="slide__body slide--cover">
        <img src={p.cover.src} alt={p.cover.alt} />
        <div className="slide__text">
          <p className="meta">{contextOf(p)}</p>
          <h2>{p.title}</h2>
          <p className="slide__lead">{t(p.pitch, lang)}</p>
          <With p={p} lang={lang} />
          <Stack p={p} />
          {actions}
        </div>
      </div>
    )
  if (slide.kind === 'film')
    return (
      <div className="slide__body">
        <video src={t(slide.src, lang)} poster={t(slide.poster, lang)} controls muted autoPlay loop playsInline />
        <div className="slide__text">
          <h3>{t(UI.film, lang)}</h3>
          <p>{t(slide.caption, lang)}</p>
          {actions}
        </div>
      </div>
    )
  if (slide.kind === 'picture')
    return (
      <div className="slide__body">
        <img src={slide.src} alt={slide.alt} />
        <div className="slide__text">
          <h3>{t(slide.title, lang)}</h3>
          <p>{t(slide.body, lang)}</p>
        </div>
      </div>
    )
  return (
    <div className={p.results ? 'slide__body' : 'slide__body slide--numbers'}>
      {p.results && <img src={p.results.src} alt={p.results.alt} />}
      <div className="slide__text">
        <h3>{t(UI.results, lang)}</h3>
        <Metrics p={p} />
        {actions}
      </div>
    </div>
  )
}

function Stack({ p }: { p: Project }) {
  return (
    <ul className="stack" aria-label="Built with">
      {p.stack.map((t) => (
        <li key={t}>{t}</li>
      ))}
    </ul>
  )
}

function Metrics({ p }: { p: Project }) {
  return (
    <dl className="metrics">
      {p.metrics.map((m) => (
        <div key={m.label}>
          <dt>{m.value}</dt>
          <dd>
            {m.label}
            <small>{m.caveat}</small>
          </dd>
        </div>
      ))}
    </dl>
  )
}

// The long version: background, what I did, method, then results and links.
export function Details({ p, close }: { p: Project; close: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  const lang = useLang()
  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null
    ref.current!.showModal()
    return () => opener?.focus({ preventScroll: true })
  }, [])
  return (
    <dialog ref={ref} className={`case-reader${p.id === 'kinx' ? ' case-reader--kinx' : ''}`} aria-label={`${p.title}, details`}
      onCancel={(e) => { e.preventDefault(); close() }} onKeyDown={(e) => e.stopPropagation()}
      onClick={(e) => { if (e.target === e.currentTarget) { const r = e.currentTarget.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) close() } }}>
      <header className="case-reader__bar"><span>{p.title}</span><button autoFocus onClick={close} aria-label={lang === 'zh' ? '关闭项目详情' : 'Close project details'}>← Back <span aria-hidden="true">×</span></button></header>
      {p.id === 'kinx' ? <KinxDocument onBack={close} /> : caseDocuments.has(p.id) ? <CaseDocument p={p} onBack={close} /> : <article className="details__page case-reader__body"><ProjectText p={p} /></article>}
    </dialog>
  )
}

function ProjectText({ p }: { p: Project }) {
  const lang = useLang()
  const pictures = [p.cover, ...p.slides, ...(p.results ? [p.results] : [])]
  return (
    <>
      <p className="meta">{contextOf(p)}</p>
      <h2>{p.title}</h2>
      <p className="lead">{t(p.pitch, lang)}</p>
      <With p={p} lang={lang} />
      <Stack p={p} />
      <div className="pictures">
        {pictures.map((x) => (
          <img key={x.src} src={x.src} alt={x.alt} loading="lazy" />
        ))}
      </div>
      {p.details.map((d) => (
        <section key={t(d.heading, 'en')}>
          <h3>{t(d.heading, lang)}</h3>
          {d.body.map((b) => (
            <p key={t(b, 'en')}>{t(b, lang)}</p>
          ))}
        </section>
      ))}
      {(p.metrics.length > 0 || p.disclaimer) && <section>
        <h3>{t(UI.limits, lang)}</h3>
        <Metrics p={p} />
        {p.disclaimer && <p className="fine">{t(p.disclaimer, lang)}</p>}
      </section>}
      <Links p={p} />
    </>
  )
}

function Links({ p, openDetails }: { p: Project; openDetails?: () => void }) {
  const lang = useLang()
  if (!p.site && p.links.length === 0) return null
  return (
    <section className="links">
      {p.site && <a href={p.site} target="_blank" rel="noreferrer">{t(UI.site, lang)}</a>}
      {p.links.map((l) => (
        <a key={l.href} href={l.href} target={p.id === 'kinx' && openDetails ? undefined : '_blank'} rel="noreferrer" onClick={p.id === 'kinx' && openDetails ? (e) => { e.preventDefault(); openDetails() } : undefined}>
          {t(l.label, lang)}
        </a>
      ))}
    </section>
  )
}

// A phone: the projector throws the project's cover on the wall at the top;
// below it the sheet, with the trays at its head, scrolls up over the wall and
// the trays stay pinned under the nav. On the sheet: the links first, then the
// tray's slides one under another, each picture with its note, the long
// version folded at the end. A picture, the one on the wall too, opens whole on tap.
function ProjectScroll({ at, setAt, onBack }: ProjectsProps) {
  const p = projects[at.project]
  const [photo, setPhoto] = useState<number | null>(null)
  const [details, setDetails] = useState(false)
  const lang = useLang()
  // the cover changes while the shutter is shut, as on the wide stage
  const [shown, setShown] = useState(at.project)
  useEffect(() => {
    const t = setTimeout(() => setShown(at.project), 140)
    return () => clearTimeout(t)
  }, [at.project])
  const ref = useRef<HTMLDivElement | null>(null)
  useEffect(() => {
    ref.current?.scrollTo(0, 0)
  }, [at.project])
  const pictures = [
    { src: p.cover.src, caption: p.title },
    ...p.slides.map((s) => ({ src: s.src, caption: t(s.title, lang) })),
    ...(p.results ? [{ src: p.results.src, caption: t(UI.results, lang) }] : []),
  ]
  const picture = (i: number, alt: string) => (
    <button className="zoom" onClick={() => setPhoto(i)}>
      <img src={pictures[i].src} alt={alt} loading="lazy" />
    </button>
  )
  return (
    <>
      <section className="slide slide--wall" ref={(el) => void (stage.slide = el)} aria-hidden>
        <img src={projects[shown].cover.src} alt="" />
      </section>
      {/* the whole column scrolls, the wall above the sheet too; a tap on the
          wall opens the cover */}
      <div className={`project-scroll${p.id === 'kinx' || caseDocuments.has(p.id) ? ' project-scroll--kinx' : ''}`} ref={(el) => void (ref.current = stage.chrome = el)} onClick={(e) => e.target === e.currentTarget && setPhoto(0)}>
        <nav className="trays" aria-label="Projects">
          {projects.map((q, i) => (
            <button key={q.id} aria-current={i === at.project || undefined} onClick={() => setAt({ project: i, slide: 0 })}>
              <span>{String(i + 1).padStart(2, '0')}</span> {q.directoryTitle ?? q.title}
            </button>
          ))}
        </nav>
        {caseDocuments.has(p.id) ? <div className="mobile-kinx" key={p.id}><CaseDocument p={p} onBack={onBack} /></div> : p.id === 'kinx' ? <div className="mobile-kinx" key={p.id}><KinxDocument onBack={onBack} /></div> : <article className="sheet project-scroll__page" key={p.id}>
          <p className="meta">{contextOf(p)}</p>
          <h2>{p.title}</h2>
          <p className="lead">{t(p.pitch, lang)}</p>
          <With p={p} lang={lang} />
          <Stack p={p} />
          {p.id !== 'recall' && <p className="slide__actions"><button onClick={() => setDetails(true)}>{p.id === 'mediation' ? 'APP 原型' : t(UI.details, lang)}</button></p>}
          <Links p={p} openDetails={() => setDetails(true)} />
          {p.film && (
            <figure>
              <video src={t(p.film.src, lang)} poster={t(p.film.poster, lang)} controls muted playsInline preload="none" />
              <figcaption>
                <h3>{t(UI.film, lang)}</h3>
                <p>{t(p.film.caption, lang)}</p>
              </figcaption>
            </figure>
          )}
          {p.slides.map((s, i) => (
            <figure key={s.src}>
              {picture(i + 1, s.alt)}
              <figcaption>
                <h3>{t(s.title, lang)}</h3>
                <p>{t(s.body, lang)}</p>
              </figcaption>
            </figure>
          ))}
          {p.metrics.length > 0 && (
            <section>
              <h3>{t(UI.results, lang)}</h3>
              <Metrics p={p} />
              {p.results && <figure>{picture(pictures.length - 1, p.results.alt)}</figure>}
              {p.disclaimer && <p className="fine">{t(p.disclaimer, lang)}</p>}
            </section>
          )}
          <ProjectSections p={p} />
        </article>}
        <nav className="project-navigation project-navigation--mobile" aria-label="Projects"><ProjectNavigation at={at} setAt={setAt} /></nav>
        {photo !== null && <PhotoViewer photos={pictures} at={photo} setAt={setPhoto} />}
        {details && createPortal(<Details p={p} close={() => setDetails(false)} />, document.body)}
      </div>
    </>
  )
}
