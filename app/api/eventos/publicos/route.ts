import { connection, NextResponse } from "next/server"

import { findPublicEvents } from "@/lib/events"
import { handleApiError } from "@/lib/http"

export async function GET() {
  await connection()
  try {
    return NextResponse.json({ events: await findPublicEvents() })
  } catch (error) {
    return handleApiError(error)
  }
}
