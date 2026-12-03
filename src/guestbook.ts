import { useSyncExternalStore } from 'react'

export const paperColors = { cream: '#f5edd9', blush: '#efd7ce', sage: '#dce3cf', blue: '#d8e5e8' } as const
export type PaperColor = keyof typeof paperColors
export type VisitorNote = { id: string; name: string; message: string; color: PaperColor; createdAt: string; parentId: string | null }
export type NoteDraft = { name: string; message: string; color: PaperColor; visibility: 'public' | 'private'; parentId?: string }
let snapshot: { notes: VisitorNote[]; loading: boolean; error: string } = { notes: [], loading: true, error: '' }
const listeners = new Set<() => void>()
const notesEndpoint = `${import.meta.env.VITE_NOTES_API_URL || ''}/api/notes`
const emit = () => listeners.forEach(fn => fn())
export function useGuestbook() {
  return useSyncExternalStore(fn => { listeners.add(fn); return () => listeners.delete(fn) }, () => snapshot)
}
export async function refreshNotes() {
  try {
    const response = await fetch(notesEndpoint, { cache: 'no-store' })
    if (!response.ok || !response.headers.get('content-type')?.includes('application/json')) throw Error('留言暂时加载失败，请稍后重试。')
    const data = await response.json()
    snapshot = { notes: data.notes, loading: false, error: '' }
  } catch {
    snapshot = { ...snapshot, loading: false, error: '留言暂时加载失败，请稍后重试。' }
  }
  emit()
}
export async function sendNote(draft: NoteDraft) {
  let response: Response
  try {
    response = await fetch(notesEndpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(draft) })
  } catch {
    throw Error('暂时连接不到留言服务，你的文字仍保留在这里。请稍后查看留言是否已保存，再决定是否重试。')
  }
  if (!response.headers.get('content-type')?.includes('application/json')) throw Error('留言服务暂时不可用，你的文字仍保留在这里。')
  const data = await response.json()
  if (!response.ok) throw Error(data.error || '发送失败，请重试。')
  await refreshNotes()
  return data.id as string
}
