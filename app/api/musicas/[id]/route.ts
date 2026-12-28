import { NextResponse, type NextRequest } from "next/server";

import { ensureRole, requireApiUser } from "@/lib/auth/session";
import { handleApiError, HttpError, parseJsonBody } from "@/lib/http";
import { prisma } from "@/lib/prisma";
import { songError } from "@/lib/song-import";
import {
  destroyUnusedSongAssets,
  findOwnedSong,
  ownedPublicId,
  toSongResponse,
} from "@/lib/songs";
import { songUpdateSchema } from "@/lib/validations/song";

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(request: NextRequest, { params }: RouteContext) {
  try {
    const auth = await requireApiUser(request);
    ensureRole(auth, ["PROFESSOR"]);

    const existing = await findOwnedSong(auth.id, (await params).id);
    const { audio, image, audioPublicId, imagePublicId, ...data } =
      songUpdateSchema.parse(await parseJsonBody(request));

    if (data.title !== undefined || data.artist !== undefined || audio !== undefined) {
      const current = toSongResponse(existing);
      const others = await prisma.song.findMany({ where: { createdById: auth.id } });
      const reason = songError(
        {
          title: data.title ?? current.title,
          artist: data.artist ?? current.artist,
          audio: audio ?? current.audio,
        },
        others.map(toSongResponse),
        current,
      );
      if (reason) throw new HttpError(409, "INVALID_SONG", reason);
    }

    const song = await prisma.song.update({
      where: { id: existing.id },
      data: {
        ...data,
        ...(audio !== undefined && audio !== existing.audioUrl
          ? { audioUrl: audio, audioPublicId: ownedPublicId(audio, audioPublicId) }
          : {}),
        ...(image !== undefined && image !== existing.imageUrl
          ? { imageUrl: image, imagePublicId: ownedPublicId(image, imagePublicId) }
          : {}),
      },
    });

    await destroyUnusedSongAssets({
      audioPublicId: existing.audioPublicId !== song.audioPublicId ? existing.audioPublicId : null,
      imagePublicId: existing.imagePublicId !== song.imagePublicId ? existing.imagePublicId : null,
    });

    return NextResponse.json({ song: toSongResponse(song) });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(request: NextRequest, { params }: RouteContext) {
  try {
    const auth = await requireApiUser(request);
    ensureRole(auth, ["PROFESSOR"]);

    const song = await findOwnedSong(auth.id, (await params).id);
    await prisma.song.delete({ where: { id: song.id } });
    await destroyUnusedSongAssets(song);

    return NextResponse.json({ ok: true, id: song.id });
  } catch (error) {
    return handleApiError(error);
  }
}
