import { NextResponse, type NextRequest } from "next/server"

import { ensureRole, requireApiUser } from "@/lib/auth/session"
import { getCloudinaryConfig, SONGS_FOLDER, uploadAudio, uploadImage } from "@/lib/cloudinary"
import { GALLERY_MAX_FILE_BYTES, GALLERY_UPLOAD_TYPES } from "@/lib/gallery-types"
import { handleApiError, HttpError } from "@/lib/http"
import { AUDIO_MAX_FILE_BYTES, AUDIO_UPLOAD_TYPES } from "@/lib/song-import"

// Só envia ao Cloudinary; a URL é gravada quando a música for salva.
export async function POST(request: NextRequest) {
  try {
    ensureRole(await requireApiUser(request), ["PROFESSOR"])
    getCloudinaryConfig()

    const form = await request.formData().catch(() => {
      throw new HttpError(400, "INVALID_FORM", "Envie o arquivo como multipart.")
    })
    const files = form.getAll("file").filter((f): f is File => f instanceof File)
    if (files.length !== 1) {
      throw new HttpError(400, "INVALID_FILE_COUNT", "Envie um arquivo por vez.")
    }
    const [file] = files
    const isAudio = AUDIO_UPLOAD_TYPES.includes(file.type) && file.size <= AUDIO_MAX_FILE_BYTES
    const isImage = GALLERY_UPLOAD_TYPES.includes(file.type) && file.size <= GALLERY_MAX_FILE_BYTES
    if (!isAudio && !isImage) {
      throw new HttpError(400, "INVALID_FILE", "Use áudio de até 20 MB ou imagem JPEG, PNG ou WebP de até 10 MB.")
    }

    try {
      const uploaded = isAudio ? await uploadAudio(file) : await uploadImage(file, SONGS_FOLDER)
      return NextResponse.json(uploaded, { status: 201 })
    } catch (error) {
      console.error("[api] Falha no upload da música:", error)
      throw new HttpError(502, "UPLOAD_FAILED", "Não foi possível enviar para o Cloudinary. Tente novamente.")
    }
  } catch (error) {
    return handleApiError(error)
  }
}
