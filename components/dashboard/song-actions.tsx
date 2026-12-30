"use client"

import { Download, Eye, EyeOff, Pencil, Plus, Trash2 } from "lucide-react"

import type { Song } from "@/lib/site-content"

/** Ações da aba Músicas (hoje oculta). Ligar junto com a aba. */
export default function SongActions({ selected, busy, canImport, onAdd, onImport, onEdit, onSetPublished, onRemove }: {
  selected: Song[]
  busy: boolean
  canImport: boolean
  onAdd: () => void
  onImport: () => void
  onEdit: (song: Song) => void
  onSetPublished: (ids: string[], published: boolean) => void
  onRemove: (songs: Song[]) => void
}) {
  const ids = selected.map((x) => x.id)
  const one = selected.length === 1 ? selected[0] : null
  return (
    <div className="mb-3 flex flex-wrap gap-2">
      <button type="button" className="cp-btn cp-focus" onClick={onAdd}><Plus className="size-4" aria-hidden="true" /> Adicionar músicas</button>
      {canImport && <button type="button" className="cp-btn cp-focus" disabled={busy} onClick={onImport}><Download className="size-4" aria-hidden="true" /> Importar músicas deste navegador</button>}
      {one && <button type="button" className="cp-btn cp-focus" onClick={() => onEdit(one)}><Pencil className="size-4" aria-hidden="true" /> Editar música</button>}
      {selected.some((x) => !x.published) && <button type="button" className="cp-btn cp-focus" disabled={busy} onClick={() => onSetPublished(ids, true)}><Eye className="size-4" aria-hidden="true" /> {one ? "Publicar música" : `Publicar ${ids.length} músicas`}</button>}
      {selected.some((x) => x.published) && <button type="button" className="cp-btn cp-focus" disabled={busy} onClick={() => onSetPublished(ids, false)}><EyeOff className="size-4" aria-hidden="true" /> {one ? "Despublicar música" : `Despublicar ${ids.length} músicas`}</button>}
      {selected.length > 0 && <button type="button" className="cp-btn cp-focus" disabled={busy} style={{ color: "var(--cp-rose)" }} onClick={() => onRemove(selected)}><Trash2 className="size-4" aria-hidden="true" /> {one ? `Remover música “${one.title}”` : `Remover ${ids.length} músicas`}</button>}
    </div>
  )
}
