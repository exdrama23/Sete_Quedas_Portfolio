import {
  defaultSections,
  defaultValues,
  LANDING_SECTIONS,
  type LandingList,
  type LandingSectionDef,
  type LandingSectionDTO,
  type LandingValues,
} from "@/lib/landing-sections"
import { prisma } from "@/lib/prisma"

function mergeContent(section: LandingSectionDef, stored: unknown): LandingValues {
  const values = defaultValues(section)
  const saved = (stored ?? {}) as Record<string, unknown>
  for (const field of section.fields) {
    const value = saved[field.id]
    const next = field.type === "image" ? (value as { url?: unknown } | undefined)?.url : value
    if (typeof next === "string") values[field.id] = next
  }
  return values
}

/** Aceita `items` e o formato antigo de vagas fixas (`item1Name`, `item1Year`...). */
export function readItems(list: LandingList, stored: unknown): LandingValues[] {
  const saved = (stored ?? {}) as Record<string, unknown>
  const isList = Array.isArray(saved.items)
  const source = isList ? (saved.items as Record<string, unknown>[]) : list.defaults
  return source.map((item, index) => {
    const values: LandingValues = {}
    if (list.slugFrom) values.slug = String(item.slug ?? "")
    for (const field of list.fields) {
      const legacy = isList ? undefined : saved[`item${index + 1}${field.id[0].toUpperCase()}${field.id.slice(1)}`]
      const value = legacy ?? item[field.id]
      const next = field.type === "image" && typeof value === "object" ? (value as { url?: unknown } | null)?.url : value
      values[field.id] = typeof next === "string" ? next : ""
    }
    return values
  })
}

/** Todas as seções, na ordem de exibição, com os padrões preenchidos. */
export async function listLandingSections(): Promise<LandingSectionDTO[]> {
  const rows = await prisma.landingSection.findMany()
  return LANDING_SECTIONS.map((section, index) => {
    const row = rows.find((r) => r.key === section.key)
    return {
      key: section.key,
      order: row?.order ?? index,
      visible: row?.visible ?? true,
      content: mergeContent(section, row?.content),
      items: section.list ? readItems(section.list, row?.content) : [],
    }
  }).sort((a, b) => a.order - b.order)
}

/** Leitura do site público: se o banco falhar, mostra o conteúdo padrão. */
export async function readPublicLanding(): Promise<LandingSectionDTO[]> {
  try {
    return await listLandingSections()
  } catch (error) {
    console.error("[landing] Falha ao ler o conteúdo, usando o padrão:", error)
    return defaultSections()
  }
}
