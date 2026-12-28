import { NextResponse, type NextRequest } from "next/server";

import { ensureRole, requireApiUser } from "@/lib/auth/session";
import { destroyImages } from "@/lib/cloudinary";
import { findImage, toImageResponse } from "@/lib/gallery";
import { handleApiError, parseJsonBody } from "@/lib/http";
import { prisma } from "@/lib/prisma";
import { imageUpdateSchema } from "@/lib/validations/gallery";

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(request: NextRequest, { params }: RouteContext) {
  try {
    ensureRole(await requireApiUser(request), ["PROFESSOR"]);
    const { id } = await params;
    await findImage(id);
    const data = imageUpdateSchema.parse(await parseJsonBody(request));

    const image = await prisma.galleryImage.update({ where: { id }, data });

    return NextResponse.json({ image: toImageResponse(image) });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(request: NextRequest, { params }: RouteContext) {
  try {
    ensureRole(await requireApiUser(request), ["PROFESSOR"]);
    const { id } = await params;
    const image = await findImage(id);

    await prisma.galleryImage.delete({ where: { id } });
    await destroyImages([image.publicId]);

    return NextResponse.json({ ok: true, id });
  } catch (error) {
    return handleApiError(error);
  }
}
