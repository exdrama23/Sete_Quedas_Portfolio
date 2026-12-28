import { revalidatePath } from "next/cache"
import { NextResponse, type NextRequest } from "next/server"

import type { Prisma } from "@/generated/prisma/client"
import { ensureRole, requireApiUser } from "@/lib/auth/session"
import { handleApiError, HttpError, parseJsonBody } from "@/lib/http"
import { findLandingSection, LANDING_SECTIONS } from "@/lib/landing-sections"
import { readItems } from "@/lib/landing"
import { prisma } from "@/lib/prisma"
import { assignSlugs, landingUpdateSchema, parseLandingFields, parseLandingItems } from "@/lib/validations/landing"

type RouteContext = { params: Promise<{ key: string }> }

export async function PATCH(request: NextRequest, { params }: RouteContext) {
  try {
    ensureRole(await requireApiUser(request), ["PROFESSOR"])
    const { key } = await params
    const section = findLandingSection(key)
    if (!section) throw new HttpError(404, "SECTION_NOT_FOUND", "Seção não encontrada.")

    const { fields = {}, items, visible } = landingUpdateSchema.parse(await parseJsonBody(request))
    const changes = parseLandingFields(section, fields)
    const list = items === undefined ? undefined : section.list
    const parsedItems = items ? parseLandingItems(section, items) : null

    await prisma.$transaction(async (tx) => {
      const row = await tx.landingSection.findUnique({ where: { key } })
      const content = { ...((row?.content ?? {}) as Prisma.JsonObject) }
      for (const { id, value } of changes) {
        if (value === null) delete content[id]
        else content[id] = value as Prisma.JsonValue
      }
      if (list) {
        // o painel só conhece a URL: recupera o publicId já salvo
        const publicIds = new Map<string, string>()
        for (const value of [...Object.values(content), ...((content.items ?? []) as Prisma.JsonObject[]).map((i) => i.image)]) {
          const image = value as { url?: string; publicId?: string } | null | undefined
          if (image?.url && image.publicId) publicIds.set(image.url, image.publicId)
        }
        const existing = readItems(list, row?.content)
        for (const item of parsedItems ?? []) {
          for (const value of Object.values(item)) {
            if (typeof value !== "string") value.publicId ??= publicIds.get(value.url)
          }
        }
        for (const id of Object.keys(content)) if (/^item\d+[A-Z]/.test(id)) delete content[id]
        if (!parsedItems) delete content.items
        else {
          const next = list.slugFrom ? assignSlugs(parsedItems, existing, list.slugFrom) : parsedItems
          content.items = next as unknown as Prisma.JsonValue
        }
      }
      const data = { content: content as Prisma.InputJsonObject, visible }
      await tx.landingSection.upsert({
        where: { key },
        create: { key, order: LANDING_SECTIONS.indexOf(section), ...data },
        update: data,
      })
    })

    if (key === "mestres") revalidatePath("/biografia/[slug]", "page")
    return NextResponse.json({ ok: true, key })
  } catch (error) {
    return handleApiError(error)
  }
}
