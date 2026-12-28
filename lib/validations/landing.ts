import { z } from "zod"

import { HttpError } from "@/lib/http"
import {
  LANDING_URL_MAX,
  type LandingField,
  type LandingImage,
  type LandingSectionDef,
  type LandingValues,
} from "@/lib/landing-sections"

export const landingUpdateSchema = z.strictObject({
  fields: z.record(z.string(), z.unknown()).optional(),
  items: z.array(z.record(z.string(), z.unknown())).nullable().optional(),
  visible: z.boolean().optional(),
})

const imageSchema = z.strictObject({
  url: z.url({ protocol: /^https$/ }).max(LANDING_URL_MAX),
  publicId: z.string().max(300).optional(),
})

const invalid = (message: string) => new HttpError(400, "VALIDATION_ERROR", message)

function parseImage(field: LandingField, value: unknown): LandingImage {
  const parsed = imageSchema.safeParse(value)
  if (!parsed.success) throw invalid(`${field.label}: informe uma URL https válida.`)
  if (field.cloudinaryOnly && new URL(parsed.data.url).hostname !== "res.cloudinary.com") {
    throw invalid(`${field.label}: use uma imagem do Cloudinary (envie o arquivo).`)
  }
  return parsed.data
}

/** Valida os campos enviados contra o catálogo. `null` restaura o padrão. */
export function parseLandingFields(section: LandingSectionDef, fields: Record<string, unknown>) {
  return Object.entries(fields).map(([id, value]) => {
    const field = section.fields.find((f) => f.id === id)
    if (!field) throw invalid(`Campo desconhecido: ${id}.`)
    if (value === null) return { id, value: null }

    if (field.type === "image") {
      const image = parseImage(field, value)
      return { id, value: image.url === field.default ? null : image }
    }

    if (typeof value !== "string") throw invalid(`${field.label}: texto inválido.`)
    if (value.length > field.max) throw invalid(`${field.label}: máximo de ${field.max} caracteres.`)
    if (field.required && !value.trim()) throw invalid(`${field.label}: não pode ficar vazio.`)
    return { id, value: value === field.default ? null : value }
  })
}

export type LandingStoredItem = Record<string, string | LandingImage>

export function parseLandingItems(section: LandingSectionDef, items: Record<string, unknown>[]) {
  const { list } = section
  if (!list) throw invalid("Esta seção não tem lista.")
  if (items.length > list.max) throw invalid(`${section.label}: máximo de ${list.max} itens.`)

  return items.map((item, index) => {
    const at = `${list.itemLabel} ${index + 1}`
    for (const id of Object.keys(item)) {
      if (!(list.slugFrom && id === "slug") && !list.fields.some((f) => f.id === id)) {
        throw invalid(`${at}: campo desconhecido: ${id}.`)
      }
    }
    const next: LandingStoredItem = {}
    if (typeof item.slug === "string") next.slug = item.slug
    for (const field of list.fields) {
      const value = item[field.id] ?? ""
      const label = `${at} · ${field.label}`
      if (field.type === "image") {
        if (value !== "") next[field.id] = parseImage({ ...field, label }, value)
        continue
      }
      if (typeof value !== "string") throw invalid(`${label}: texto inválido.`)
      if (value.length > field.max) throw invalid(`${label}: máximo de ${field.max} caracteres.`)
      if (field.required && !value.trim()) throw invalid(`${label}: não pode ficar vazio.`)
      next[field.id] = value
    }
    return next
  })
}

export function slugify(value: string) {
  return value
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
}

/** Mantém o slug de quem já existe e gera um único para os novos. */
export function assignSlugs(items: LandingStoredItem[], existing: LandingValues[], from: string) {
  const known = new Set(existing.map((item) => item.slug))
  const used = new Set<string>()
  const kept = items.map((item) => {
    const slug = item.slug as string | undefined
    if (!slug || !known.has(slug) || used.has(slug)) return undefined
    used.add(slug)
    return slug
  })
  return items.map((item, index) => {
    let slug = kept[index]
    if (!slug) {
      const base = slugify(String(item[from])) || "item"
      slug = base
      for (let n = 2; used.has(slug); n++) slug = `${base}-${n}`
      used.add(slug)
    }
    return { ...item, slug }
  })
}
