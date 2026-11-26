import { useEffect, useRef, useState, type CSSProperties, type FormEvent } from 'react'
import { paperColors, refreshNotes, sendNote, useGuestbook, type NoteDraft, type VisitorNote } from '../guestbook'
import './guestbook.css'

export type GuestbookView = { kind: 'write'; parentId?: string } | { kind: 'board'; id?: string } | null
const dateOf = (note: VisitorNote) => new Date(note.createdAt).toLocaleDateString('zh-CN', { year: 'numeric', month: '2-digit', day: '2-digit' })
const paperStyle = (note: VisitorNote): CSSProperties => ({ backgroundColor: paperColors[note.color] })

export function GuestbookActions({ open }: { open: (view: GuestbookView) => void }) {
  const { notes, loading } = useGuestbook()
  const count = notes.filter(n => !n.parentId).length
  return <div className="guestbook-actions">
    <button className="leave-note" onClick={() => open({ kind: 'write' })}><strong>Leave a note <span aria-hidden>↗</span></strong><span>点击创建留言</span></button>
    <button className="read-notes" onClick={() => open({ kind: 'board' })}>{loading ? '正在整理便签…' : `查看留言 · ${count}`}</button>
  </div>
}

export function Guestbook({ view, open }: { view: NonNullable<GuestbookView>; open: (view: GuestbookView) => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  const { notes, loading, error } = useGuestbook()
  const roots = notes.filter(n => !n.parentId)
  const selected = view.kind === 'board' ? roots.find(n => n.id === view.id) ?? roots[0] : undefined
  const replies = selected ? notes.filter(n => n.parentId === selected.id).slice().reverse() : []
  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null
    ref.current!.showModal()
    return () => opener?.focus({ preventScroll: true })
  }, [])
  return <dialog ref={ref} className="guestbook-dialog" aria-label={view.kind === 'write' ? '创建留言' : '访客留言'} onCancel={e => { e.preventDefault(); open(null) }} onKeyDown={e => e.stopPropagation()}>
    <header className="guestbook-heading"><span>CELIA’S DESK / VISITOR NOTES</span><button onClick={() => open(null)} aria-label="关闭留言窗口">关闭 ×</button></header>
    <div className="guestbook-body">
      {view.kind === 'write' ? <NoteForm key={view.parentId ?? 'new'} parentId={view.parentId} open={open} /> : <>
        <div className="guestbook-title"><div><p className="meta">{roots.length} 条公开留言</p><h2>Notes on my desk.</h2><p>一个想法、一个问题，或者只是打声招呼。</p></div><button className="note-primary" onClick={() => open({ kind: 'write' })}>Leave a note ↗</button></div>
        {error && <p role="alert">{error}</p>}
        {loading ? <p role="status">正在整理便签…</p> : roots.length === 0 ? <div className="notes-empty"><span className="wood-clip" aria-hidden /><h3>第一张便签，留给你。</h3><p>写下想说的话，用小木夹留在这里。</p><button className="note-primary" onClick={() => open({ kind: 'write' })}>写一张便签 ↗</button></div> : <div className="guestbook-layout">
          <div className="notes-rack" aria-label="公开留言列表">{roots.map(note => <button key={note.id} className="visitor-note" style={paperStyle(note)} onClick={() => open({ kind: 'board', id: note.id })} aria-pressed={selected?.id === note.id}>
            <span className="wood-clip" aria-hidden /><span className="note-date">{dateOf(note)}</span><strong>{note.name}</strong><span className="note-excerpt">{note.message}</span><span className="note-read">展开阅读 ↗</span>
          </button>)}</div>
          {selected && <article className="note-detail" style={paperStyle(selected)} key={selected.id}>
            <span className="wood-clip" aria-hidden /><p className="meta">VISITOR NOTE / {dateOf(selected)}</p><h3>{selected.name}</h3><p className="note-message">{selected.message}</p>
            <div className="note-replies"><h4>回复 · {replies.length}</h4>{replies.map(reply => <div key={reply.id}><strong>{reply.name}</strong><time>{dateOf(reply)}</time><p className="note-message">{reply.message}</p></div>)}</div>
            <button className="note-primary" onClick={() => open({ kind: 'write', parentId: selected.id })}>回复这张便签 ↗</button>
          </article>}
        </div>}
        <footer className="guestbook-footer"><span>点击便签阅读，也可以留下回复。</span><button onClick={() => void refreshNotes()}>刷新留言 ↻</button></footer>
      </>}
    </div>
  </dialog>
}

function NoteForm({ parentId, open }: { parentId?: string; open: (view: GuestbookView) => void }) {
  const [draft, setDraft] = useState<NoteDraft>({ name: '', message: '', color: 'cream', visibility: 'public', parentId })
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')
  const [sent, setSent] = useState<string | null>(null)
  const name = useRef<HTMLInputElement>(null)
  useEffect(() => { name.current?.focus() }, [])
  const submit = async (event: FormEvent) => {
    event.preventDefault()
    if (sending) return
    if (!draft.message.trim()) { setError('先写下一点内容吧。'); return }
    setSending(true); setError('')
    try { setSent(await sendNote({ ...draft, visibility: 'public' })) }
    catch (error) { setError(error instanceof Error ? error.message : '发送失败，请重试。') }
    finally { setSending(false) }
  }
  if (sent) return <div className="note-success" role="status"><span className="wood-clip" aria-hidden /><p className="meta">THANK YOU FOR STOPPING BY</p><h2>便签已经夹好了。</h2><p>谢谢你在这张书桌上留下声音。</p><button className="note-primary" onClick={() => open({ kind: 'board', id: parentId || sent })}>回到留言架 ↗</button></div>
  return <form className="note-form" onSubmit={submit}>
    <p className="meta">{parentId ? 'REPLY / 回复便签' : 'NEW NOTE / 一张新的便签'}</p><h2>Leave a note.</h2><p className="note-intro">想说的，就留在这里。</p>
    <div className="note-fields"><label>你的名字 <span>（选填）</span><input ref={name} name="name" maxLength={40} placeholder="一位访客" value={draft.name} onChange={e => setDraft({ ...draft, name: e.target.value })} /></label>
      <label>你的留言<textarea name="message" required maxLength={1000} rows={5} placeholder="一个想法、一个问题，或者只是打声招呼…" value={draft.message} onChange={e => setDraft({ ...draft, message: e.target.value })} /><span className="note-counter">{draft.message.length} / 1000</span></label></div>
    <fieldset><legend>挑一张便签纸</legend><div className="paper-options">{Object.entries(paperColors).map(([key, color], i) => <label key={key} style={{ backgroundColor: color }}><input type="radio" name="color" value={key} checked={draft.color === key} onChange={() => setDraft({ ...draft, color: key as NoteDraft['color'] })} /><span className="mini-clip" aria-hidden />{['奶油白', '浅杏粉', '鼠尾草绿', '雾蓝色'][i]}</label>)}</div></fieldset>
    {error && <p className="note-error" role="alert">{error}</p>}
    <div className="note-form-actions"><button type="button" onClick={() => open({ kind: 'board', id: parentId })}>← 查看留言</button><button className="note-primary" disabled={sending} type="submit">{sending ? '正在夹好便签…' : parentId ? '留下回复 ↗' : '留下便签 ↗'}</button></div>
  </form>
}
