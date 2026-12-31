import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";

import { requireArea } from "@/lib/auth/session";
import { findImage, writeBannerId } from "@/lib/gallery";
import { handleApiError, parseJsonBody } from "@/lib/http";

const bannerSchema = z.object({ imageId: z.string().min(1).nullable() });

export async function PUT(request: NextRequest) {
  try {
    await requireArea(request, "galeria", "editar");
    const { imageId } = bannerSchema.parse(await parseJsonBody(request));
    if (imageId) await findImage(imageId);

    await writeBannerId(imageId);

    return NextResponse.json({ ok: true, imageId });
  } catch (error) {
    return handleApiError(error);
  }
}
