import { NextResponse, type NextRequest } from "next/server";

import { ensureRole, requireApiUser } from "@/lib/auth/session";
import { destroyImages } from "@/lib/cloudinary";
import { findFolder, moveFolder } from "@/lib/gallery";
import { handleApiError, parseJsonBody } from "@/lib/http";
import { prisma } from "@/lib/prisma";
import { folderUpdateSchema } from "@/lib/validations/gallery";

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(request: NextRequest, { params }: RouteContext) {
  try {
    ensureRole(await requireApiUser(request), ["PROFESSOR"]);
    const { id } = await params;
    await findFolder(id);
    const { move, ...data } = folderUpdateSchema.parse(
      await parseJsonBody(request),
    );

    await prisma.galleryFolder.update({ where: { id }, data });
    if (move) await moveFolder(id, move);

    return NextResponse.json({ ok: true, id });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(request: NextRequest, { params }: RouteContext) {
  try {
    ensureRole(await requireApiUser(request), ["PROFESSOR"]);
    const { id } = await params;
    await findFolder(id);

    const images = await prisma.galleryImage.findMany({
      where: { folderId: id },
      select: { publicId: true },
    });
    await prisma.galleryFolder.delete({ where: { id } });
    await destroyImages(images.map((image) => image.publicId));

    return NextResponse.json({ ok: true, id });
  } catch (error) {
    return handleApiError(error);
  }
}
