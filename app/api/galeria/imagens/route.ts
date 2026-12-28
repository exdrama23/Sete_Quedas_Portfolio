import { NextResponse, type NextRequest } from "next/server";

import { ensureRole, requireApiUser } from "@/lib/auth/session";
import { findFolder, nextImageOrder, toImageResponse } from "@/lib/gallery";
import { handleApiError, parseJsonBody } from "@/lib/http";
import { prisma } from "@/lib/prisma";
import { imageCreateSchema } from "@/lib/validations/gallery";

// Adiciona uma imagem já hospedada (por URL); envio de arquivos fica em /upload.
export async function POST(request: NextRequest) {
  try {
    ensureRole(await requireApiUser(request), ["PROFESSOR"]);
    const data = imageCreateSchema.parse(await parseJsonBody(request));
    await findFolder(data.folderId);

    const image = await prisma.galleryImage.create({
      data: { ...data, order: await nextImageOrder(data.folderId) },
    });

    return NextResponse.json({ image: toImageResponse(image) }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
