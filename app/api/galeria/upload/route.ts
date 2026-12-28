import { NextResponse, type NextRequest } from "next/server";

import { ensureRole, requireApiUser } from "@/lib/auth/session";
import { getCloudinaryConfig, uploadImage } from "@/lib/cloudinary";
import { findFolder, nextImageOrder, toImageResponse } from "@/lib/gallery";
import {
  GALLERY_MAX_FILE_BYTES,
  GALLERY_MAX_FILES,
  GALLERY_UPLOAD_TYPES,
  type GalleryImageDTO,
} from "@/lib/gallery-types";
import { handleApiError, HttpError } from "@/lib/http";
import { prisma } from "@/lib/prisma";

export async function POST(request: NextRequest) {
  try {
    ensureRole(await requireApiUser(request), ["PROFESSOR"]);
    getCloudinaryConfig();

    const form = await request.formData().catch(() => {
      throw new HttpError(400, "INVALID_FORM", "Envie os arquivos como multipart.");
    });
    const folderId = String(form.get("folderId") ?? "");
    const files = form.getAll("files").filter((f): f is File => f instanceof File);

    if (files.length === 0 || files.length > GALLERY_MAX_FILES) {
      throw new HttpError(
        400,
        "INVALID_FILE_COUNT",
        `Envie de 1 a ${GALLERY_MAX_FILES} imagens por vez.`,
      );
    }
    const invalid = files.find(
      (f) => !GALLERY_UPLOAD_TYPES.includes(f.type) || f.size > GALLERY_MAX_FILE_BYTES,
    );
    if (invalid) {
      throw new HttpError(
        400,
        "INVALID_FILE",
        `“${invalid.name}” não é aceita. Use JPEG, PNG ou WebP de até 10 MB.`,
      );
    }
    await findFolder(folderId);

    let order = await nextImageOrder(folderId);
    const images: GalleryImageDTO[] = [];
    const failed: string[] = [];

    for (const file of files) {
      try {
        const uploaded = await uploadImage(file);
        const alt = file.name.replace(/\.[^.]+$/, "").slice(0, 200);
        const image = await prisma.galleryImage.create({
          data: { folderId, ...uploaded, alt, order: order++ },
        });
        images.push(toImageResponse(image));
      } catch (error) {
        console.error("[api] Falha no upload da galeria:", error);
        failed.push(file.name);
      }
    }

    if (images.length === 0) {
      throw new HttpError(
        502,
        "UPLOAD_FAILED",
        "Não foi possível enviar para o Cloudinary. Tente novamente.",
      );
    }

    return NextResponse.json({ images, failed }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
