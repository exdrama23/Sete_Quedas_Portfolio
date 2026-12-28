import { NextResponse, type NextRequest } from "next/server"

import { ensureRole, requireApiUser } from "@/lib/auth/session"
import { handleApiError } from "@/lib/http"
import { listLandingSections } from "@/lib/landing"

// Público: só o que está visível. `?all=1` (painel) inclui ocultas e exige professor.
export async function GET(request: NextRequest) {
  try {
    const all = request.nextUrl.searchParams.get("all") === "1"
    if (all) ensureRole(await requireApiUser(request), ["PROFESSOR"])

    const sections = await listLandingSections()
    return NextResponse.json({ sections: all ? sections : sections.filter((s) => s.visible) })
  } catch (error) {
    return handleApiError(error)
  }
}
