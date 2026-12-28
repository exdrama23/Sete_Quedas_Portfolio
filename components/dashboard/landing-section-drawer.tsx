"use client"

import { useEffect, useState } from "react"
import { motion } from "framer-motion"
import { Maximize2, Minimize2, Plus, RotateCcw, Trash2, Upload, X } from "lucide-react"

import type { LandingFields, LandingPatch } from "@/components/dashboard/use-landing-admin"
import { GALLERY_UPLOAD_TYPES } from "@/lib/gallery-types"
import { optimizedImage } from "@/lib/image"
import {
  defaultValues,
  type LandingField,
  type LandingImage,
  type LandingSectionDef,
  type LandingSectionDTO,
  type LandingValues,
} from "@/lib/landing-sections"

interface Props {
  def: LandingSectionDef
  section: LandingSectionDTO
  busy: boolean
  onUpload: (file: File) => Promise<LandingImage | null>
  onSave: (body: LandingPatch) => Promise<boolean>
  onClose: () => void
}

type Row = { key: string; values: LandingValues }

const toRows = (items: LandingValues[]): Row[] => items.map((values, i) => ({ key: `${i}`, values }))

export default function LandingSectionDrawer({ def, section, busy, onUpload, onSave, onClose }: Props) {
  const [values, setValues] = useState(section.content)
  const [visible, setVisible] = useState(section.visible)
  const [publicIds, setPublicIds] = useState<Record<string, string>>({})

  const [rows, setRows] = useState(() => toRows(section.items))
  const { list } = def
  const [expanded, setExpanded] = useState(false)

  const changed = def.fields.filter((f) => values[f.id] !== section.content[f.id])
  const listChanged = JSON.stringify(rows.map((r) => r.values)) !== JSON.stringify(section.items)
  const dirty = changed.length > 0 || listChanged || visible !== section.visible

  const close = () => {
    if (dirty && !window.confirm("Há alterações não salvas. Sair mesmo assim?")) return
    onClose()
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close()
    }
    const onUnload = (e: BeforeUnloadEvent) => {
      if (dirty) e.preventDefault()
    }
    document.addEventListener("keydown", onKey)
    window.addEventListener("beforeunload", onUnload)
    return () => {
      document.removeEventListener("keydown", onKey)
      window.removeEventListener("beforeunload", onUnload)
    }
  })

  const set = (id: string, value: string) => setValues((v) => ({ ...v, [id]: value }))

  const setItem = (key: string, id: string, value: string) =>
    setRows((current) => current.map((r) => (r.key === key ? { ...r, values: { ...r.values, [id]: value } } : r)))

  const addItem = () => {
    if (!list) return
    const empty = Object.fromEntries(list.fields.map((f) => [f.id, ""]))
    setRows((current) => [...current, { key: `new-${Date.now()}`, values: empty }])
  }

  const removeItem = (key: string, name: string) => {
    if (!window.confirm(`Remover ${name}? A remoção vale depois de salvar.`)) return
    setRows((current) => current.filter((r) => r.key !== key))
  }

  const renderField = (f: LandingField, id: string, value: string, onChange: (value: string) => void) => (
    <div key={f.id} className="grid min-w-0 gap-1.5 text-[12.5px] font-medium" style={{ color: "var(--cp-muted)" }}>
      <label htmlFor={id}>{f.label}</label>
      {f.type === "textarea" ? (
        <textarea id={id} className="cp-input" rows={f.max > 500 ? 7 : 3} maxLength={f.max} value={value} onChange={(e) => onChange(e.target.value)} />
      ) : f.type === "text" ? (
        <input id={id} className="cp-input" maxLength={f.max} required={f.required} value={value} onChange={(e) => onChange(e.target.value)} />
      ) : (
        <>
          {value ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={optimizedImage(value, 600)} alt="" className="aspect-video w-full rounded-xl object-cover" />
          ) : null}
          <div className="flex gap-2">
            <input id={id} type="url" className="cp-input min-w-0" maxLength={f.max} placeholder={f.cloudinaryOnly ? "URL do Cloudinary" : "URL https"} value={value} onChange={(e) => onChange(e.target.value)} />
            <label className="cp-btn flex-none focus-within:ring-2" aria-disabled={busy}>
              <Upload className="size-4" aria-hidden="true" /> Enviar
              <input
                type="file"
                className="sr-only"
                disabled={busy}
                accept={GALLERY_UPLOAD_TYPES.join(",")}
                onChange={async (e) => {
                  const file = e.target.files?.[0]
                  e.target.value = ""
                  if (!file) return
                  const image = await onUpload(file)
                  if (!image) return
                  if (image.publicId) setPublicIds((ids) => ({ ...ids, [image.url]: image.publicId! }))
                  onChange(image.url)
                }}
              />
            </label>
          </div>
        </>
      )}
    </div>
  )

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    const fields: LandingFields = {}
    for (const f of changed) {
      const value = values[f.id]
      if (value === f.default) fields[f.id] = null
      else if (f.type === "image") fields[f.id] = { url: value, publicId: publicIds[value] }
      else fields[f.id] = value
    }
    const items = list && listChanged
      ? rows.map((row) => {
          const item: Record<string, string | LandingImage> = { ...row.values }
          for (const f of list.fields) {
            if (f.type !== "image") continue
            const url = row.values[f.id]
            item[f.id] = url ? { url, publicId: publicIds[url] } : ""
          }
          return item
        })
      : undefined
    if (await onSave({ fields, items, visible })) onClose()
  }

  return (
    <motion.div
      className="fixed inset-0 z-[80] flex justify-end"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      role="dialog"
      aria-modal="true"
      aria-label={def.label}
    >
      <button type="button" aria-label="Fechar" onClick={close} className="absolute inset-0 cursor-default bg-black/55 backdrop-blur-[3px]" />
      <motion.form
        onSubmit={submit}
        initial={{ x: "100%" }}
        animate={{ x: 0 }}
        exit={{ x: "100%" }}
        transition={{ type: "spring", bounce: 0, duration: 0.4 }}
        className={`cp-panel relative flex h-dvh w-full flex-col ${expanded ? "" : "sm:w-[480px] sm:rounded-l-2xl"}`}
      >
        <div className="flex items-center justify-between gap-3 p-4" style={{ borderBottom: "1px solid var(--cp-border)" }}>
          <div className="flex min-w-0 items-center gap-2">
            <h2 className="min-w-0 truncate text-[19px] font-semibold tracking-[-0.02em]">{def.label}</h2>
            <span className="hidden flex-none sm:block">
              <button type="button" onClick={() => setExpanded((v) => !v)} aria-label={expanded ? "Reduzir" : "Ampliar"} title={expanded ? "Reduzir" : "Ampliar"} className="cp-icon-btn cp-focus size-9">
                {expanded ? <Minimize2 className="size-4.5" /> : <Maximize2 className="size-4.5" />}
              </button>
            </span>
          </div>
          <button type="button" onClick={close} aria-label="Fechar" className="cp-icon-btn cp-focus size-9 flex-none">
            <X className="size-4.5" />
          </button>
        </div>

        <div className={`cp-scroll grid min-h-0 flex-1 content-start gap-4 overflow-y-auto p-4 ${expanded ? "sm:px-[max(1rem,calc((100%-720px)/2))]" : ""}`}>
          <label className="flex items-center gap-2 text-[13.5px] font-medium">
            <input type="checkbox" className="size-4 accent-[var(--cp-accent)]" checked={visible} onChange={(e) => setVisible(e.target.checked)} />
            Exibir esta seção na landing page
          </label>
          {def.fields.map((f) => renderField(f, `landing-${f.id}`, values[f.id], (v) => set(f.id, v)))}
          {list ? (
            <>
              {rows.map((row, index) => {
                const title = `${list.itemLabel} ${index + 1}`
                return (
                  <fieldset key={row.key} className="grid min-w-0 gap-4 rounded-xl p-3" style={{ border: "1px solid var(--cp-border)" }}>
                    <legend className="px-1 text-[13.5px] font-semibold">{title}</legend>
                    {list.fields.map((f) => renderField(f, `landing-${row.key}-${f.id}`, row.values[f.id], (v) => setItem(row.key, f.id, v)))}
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="min-w-0 truncate text-[12px]" style={{ color: "var(--cp-muted)" }}>{row.values.slug ? `/biografia/${row.values.slug}` : ""}</span>
                      <button type="button" className="cp-btn cp-btn-ghost cp-focus" onClick={() => removeItem(row.key, row.values.name || row.values.title || title)}>
                        <Trash2 className="size-4" aria-hidden="true" /> Remover {list.itemLabel.toLowerCase()}
                      </button>
                    </div>
                  </fieldset>
                )
              })}
              <button type="button" className="cp-btn cp-focus" disabled={rows.length >= list.max} onClick={addItem}>
                <Plus className="size-4" aria-hidden="true" /> {list.addLabel}
              </button>
            </>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center gap-2 p-4" style={{ borderTop: "1px solid var(--cp-border)" }}>
          <button type="button" className="cp-btn cp-btn-ghost cp-focus mr-auto" disabled={busy} onClick={() => { setValues(defaultValues(def)); setRows(toRows(list?.defaults ?? [])) }}>
            <RotateCcw className="size-4" aria-hidden="true" /> Restaurar padrão
          </button>
          <button type="button" className="cp-btn cp-focus" onClick={close}>Cancelar</button>
          <button type="submit" className="cp-btn cp-btn-primary cp-focus" disabled={busy || !dirty}>Salvar</button>
        </div>
      </motion.form>
    </motion.div>
  )
}
