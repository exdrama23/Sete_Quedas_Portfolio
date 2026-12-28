import { NextResponse, type NextRequest } from "next/server";

import { galleryImages } from "@/data/gallery";
import { ensureRole, requireApiUser } from "@/lib/auth/session";
import { nextFolderOrder } from "@/lib/gallery";
import { handleApiError, HttpError } from "@/lib/http";
import { prisma } from "@/lib/prisma";

const FOLDER_NAME = "Geral";

export async function POST(request: NextRequest) {
  try {
    ensureRole(await requireApiUser(request), ["PROFESSOR"]);

    if (await prisma.galleryFolder.findFirst({ where: { name: FOLDER_NAME } })) {
      throw new HttpError(
        409,
        "ALREADY_IMPORTED",
        "A pasta “Geral” já existe. Exclua ou renomeie antes de importar de novo.",
      );
    }

    const folder = await prisma.galleryFolder.create({
      data: {
        name: FOLDER_NAME,
        order: await nextFolderOrder(),
        images: {
          create: galleryImages.map((image, order) => ({
            url: image.url,
            alt: image.title,
            order,
          })),
        },
      },
    });

    return NextResponse.json({ folder: { id: folder.id } }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
