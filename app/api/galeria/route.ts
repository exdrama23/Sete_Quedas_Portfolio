import { NextResponse, type NextRequest } from "next/server";

import { requireArea } from "@/lib/auth/session";
import { listFolders, nextFolderOrder, readBannerId } from "@/lib/gallery";
import { handleApiError, parseJsonBody } from "@/lib/http";
import { prisma } from "@/lib/prisma";
import { folderCreateSchema } from "@/lib/validations/gallery";

// Público: só o que está visível. `?all=1` (painel) inclui ocultos e exige professor.
export async function GET(request: NextRequest) {
  try {
    const all = request.nextUrl.searchParams.get("all") === "1";
    if (all) await requireArea(request, "galeria", "ver");

    const [folders, bannerId] = await Promise.all([listFolders(!all), readBannerId()]);
    return NextResponse.json({ folders, bannerId });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireArea(request, "galeria", "editar");
    const { name } = folderCreateSchema.parse(await parseJsonBody(request));

    const folder = await prisma.galleryFolder.create({
      data: { name, order: await nextFolderOrder() },
    });

    return NextResponse.json({ folder: { id: folder.id } }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
