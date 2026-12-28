import { NextResponse, type NextRequest } from "next/server"

import { ensureRole, requireApiUser } from "@/lib/auth/session"
import { EVENTS_FOLDER, getCloudinaryConfig, uploadImage } from "@/lib/cloudinary"
import { GALLERY_MAX_FILE_BYTES, GALLERY_UPLOAD_TYPES } from "@/lib/gallery-types"
import { handleApiError, HttpError } from "@/lib/http"

// Só envia ao Cloudinary; a URL é gravada quando o evento for salvo.
export async function POST(request: NextRequest) {
  try {
    ensureRole(await requireApiUser(request), ["PROFESSOR"])
    getCloudinaryConfig()

    const form = await request.formData().catch(() => {
      throw new HttpError(400, "INVALID_FORM", "Envie o arquivo como multipart.")
    })
    const files = form.getAll("file").filter((f): f is File => f instanceof File)
    if (files.length !== 1) {
      throw new HttpError(400, "INVALID_FILE_COUNT", "Envie uma imagem por vez.")
    }
    const [file] = files
    if (!GALLERY_UPLOAD_TYPES.includes(file.type) || file.size > GALLERY_MAX_FILE_BYTES) {
      throw new HttpError(400, "INVALID_FILE", "Use JPEG, PNG ou WebP de até 10 MB.")
    }

    try {
      return NextResponse.json(await uploadImage(file, EVENTS_FOLDER), { status: 201 })
    } catch (error) {
      console.error("[api] Falha no upload do evento:", error)
      throw new HttpError(502, "UPLOAD_FAILED", "Não foi possível enviar para o Cloudinary. Tente novamente.")
    }
  } catch (error) {
    return handleApiError(error)
  }
}
