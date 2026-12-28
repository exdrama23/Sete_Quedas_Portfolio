"use client"

import { useMemo, useState } from "react"
import { Check, Download } from "lucide-react"

import {
  AUDIO_MAX_FILE_BYTES,
  AUDIO_UPLOAD_TYPES,
  checkDrafts,
  isHttpUrl,
  MAX_IMPORT_SONGS,
  parseSongJson,
  parseSongLines,
  type NewSong,
  type SongDraft,
} from "@/lib/song-import"
import type { Song } from "@/lib/site-content"

const labelClass = "grid min-w-0 gap-1.5 text-[12.5px] font-medium"
const muted = { color: "var(--cp-muted)" }

const fromFile = (file: File): SongDraft => ({
  title: file.name.replace(/\.[^.]+$/, "").replace(/_+/g, " ").trim().slice(0, 200),
  artist: "Sete Quedas",
  year: "",
  style: "",
  image: "",
  audio: "",
  description: "",
  audioFile: file,
})

export default function SongImportForm({ mode, existing, busy, onSave, onCancel }: {
  mode: "lote" | "url"
  existing: Song[]
  busy: boolean
  onSave: (songs: NewSong[]) => void
  onCancel: () => void
}) {
  const [lines, setLines] = useState("")
  const [files, setFiles] = useState<File[]>([])
  const [url, setUrl] = useState("")
  const [fetched, setFetched] = useState<SongDraft[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [skipped, setSkipped] = useState<number[]>([])
  const [published, setPublished] = useState(true)
  const [rights, setRights] = useState(false)

  const drafts = useMemo(
    () => (mode === "lote" ? [...parseSongLines(lines), ...files.map(fromFile)] : fetched),
    [mode, lines, files, fetched],
  )
  const rows = useMemo(() => checkDrafts(drafts.slice(0, MAX_IMPORT_SONGS), existing), [drafts, existing])
  const chosen = rows.filter((r, i) => !r.error && !skipped.includes(i))

  const pickFiles = (selected: File[]) => {
    const valid = selected.filter((f) => AUDIO_UPLOAD_TYPES.includes(f.type) && f.size <= AUDIO_MAX_FILE_BYTES)
    setError(valid.length < selected.length ? `${selected.length - valid.length} arquivo(s) ignorado(s): use áudio de até 20 MB.` : "")
    setFiles(valid)
    setSkipped([])
  }

  const load = async () => {
    const source = url.trim()
    setFetched([])
    setSkipped([])
    setError("")
    if (!isHttpUrl(source)) return setError("Informe uma URL http ou https válida.")
    setLoading(true)
    try {
      const response = await fetch(source, {
        headers: { Accept: "application/json" },
        credentials: "omit",
        signal: AbortSignal.timeout(15000),
      })
      if (!response.ok) return setError(`A fonte respondeu com erro ${response.status}.`)
      const list = parseSongJson(await response.json())
      if (!list.length) return setError("Nenhuma faixa encontrada nesta fonte.")
      setFetched(list)
    } catch (e) {
      setError(
        e instanceof SyntaxError
          ? "A resposta não é um JSON válido."
          : e instanceof Error && e.message.startsWith("O JSON")
            ? e.message
            : "Não foi possível acessar a fonte. Verifique a URL e se ela permite acesso pelo navegador (CORS).",
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <form
      className="grid grid-cols-[minmax(0,1fr)] gap-3"
      onSubmit={(e) => {
        e.preventDefault()
        if (chosen.length) onSave(chosen.map((r) => ({ ...r.draft, published, rights })))
      }}
    >
      {mode === "lote" ? (
        <>
          <label className={labelClass} style={muted}>
            Uma música por linha: título - artista - URL de áudio
            <textarea
              className="cp-input"
              rows={5}
              value={lines}
              onChange={(e) => { setLines(e.target.value); setSkipped([]) }}
              placeholder={"Paranauê - Sete Quedas - https://exemplo.com/paranaue.mp3\nAi, Ai, Aidê - Sete Quedas - https://exemplo.com/aide.mp3"}
            />
          </label>
          <label className={labelClass} style={muted}>
            Ou envie vários arquivos de áudio (o nome do arquivo vira o título)
            <input type="file" multiple accept={AUDIO_UPLOAD_TYPES.join(",")} onChange={(e) => pickFiles(Array.from(e.target.files ?? []))} />
          </label>
        </>
      ) : (
        <label className={labelClass} style={muted}>
          URL (API) que devolve um JSON com a lista de faixas
          <span className="flex flex-wrap gap-2">
            <input
              type="url"
              className="cp-input min-w-0 flex-1"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); void load() } }}
              placeholder="https://.../musicas.json"
            />
            <button type="button" className="cp-btn cp-focus" disabled={loading || !url.trim()} onClick={() => void load()}>
              <Download className="size-4" aria-hidden="true" /> {loading ? "Buscando..." : "Buscar faixas"}
            </button>
          </span>
          <span className="text-[11.5px] font-normal" style={{ color: "var(--cp-faint)" }}>
            Formato: {'[{ "title": "...", "artist": "...", "audio": "https://..." }]'}
          </span>
        </label>
      )}

      {error && <p role="alert" className="text-[12.5px]" style={{ color: "var(--cp-rose)" }}>{error}</p>}

      {rows.length > 0 && (
        <>
          <p className="text-[12.5px]" style={muted} aria-live="polite">
            {chosen.length} de {drafts.length} faixa(s) serão adicionadas
            {drafts.length > MAX_IMPORT_SONGS && ` (limite de ${MAX_IMPORT_SONGS} por vez)`}
          </p>
          <ul className="grid max-h-56 gap-1.5 overflow-y-auto cp-scroll">
            {rows.map(({ draft, error: rowError }, i) => (
              <li key={i} className="rounded-xl p-2.5" style={{ background: "var(--cp-card-2)", border: "1px solid var(--cp-border)" }}>
                <label className="flex items-start gap-2">
                  <input
                    type="checkbox"
                    className="mt-0.5 size-4 flex-none accent-[var(--cp-accent)]"
                    disabled={!!rowError}
                    checked={!rowError && !skipped.includes(i)}
                    onChange={() => setSkipped((s) => (s.includes(i) ? s.filter((x) => x !== i) : [...s, i]))}
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[13px] font-semibold">{draft.title || "(sem título)"}</span>
                    <span className="block truncate text-[11.5px]" style={{ color: "var(--cp-faint)" }}>{[draft.artist, draft.audioFile?.name || draft.audio || "sem áudio"].filter(Boolean).join(" · ")}</span>
                    {rowError && <span className="block text-[11.5px]" style={{ color: "var(--cp-rose)" }}>{rowError}</span>}
                  </span>
                </label>
              </li>
            ))}
          </ul>
        </>
      )}

      <label className={labelClass} style={muted}>
        Status
        <select className="cp-input" value={published ? "1" : "0"} onChange={(e) => setPublished(e.target.value === "1")}>
          <option value="1">Publicada</option>
          <option value="0">Rascunho</option>
        </select>
      </label>
      <label className="flex items-start gap-2 rounded-xl p-3 text-[12.5px]" style={{ ...muted, background: "var(--cp-card-2)", border: "1px solid var(--cp-border)" }}>
        <input type="checkbox" checked={rights} onChange={(e) => setRights(e.target.checked)} className="mt-0.5 size-4 flex-none accent-[var(--cp-accent)]" />
        <span>Confirmo que possuo os <b style={{ color: "var(--cp-text)" }}>direitos autorais</b> ou autorização para exibir todas as músicas selecionadas.</span>
      </label>
      <div className="mt-1 flex flex-wrap justify-end gap-2">
        <button type="button" className="cp-btn" onClick={onCancel}>Cancelar</button>
        <button type="submit" className="cp-btn cp-btn-primary" disabled={busy || !chosen.length}>
          <Check className="size-4" /> {busy ? "Salvando..." : `Adicionar ${chosen.length || ""} música(s)`}
        </button>
      </div>
    </form>
  )
}
