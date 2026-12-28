import { NextResponse, type NextRequest } from "next/server";

import { ensureRole, requireApiUser } from "@/lib/auth/session";
import { handleApiError, parseJsonBody } from "@/lib/http";
import { prisma } from "@/lib/prisma";
import { songError } from "@/lib/song-import";
import {
  destroyUnusedSongAssets,
  ownedPublicId,
  SONG_ORDER,
  toSongResponse,
} from "@/lib/songs";
import { songsCreateSchema } from "@/lib/validations/song";

export const dynamic = "force-dynamic";

// Sem parâmetros: só publicadas com direitos. Com ?all=1: todas as do professor logado.
export async function GET(request: NextRequest) {
  try {
    if (request.nextUrl.searchParams.get("all") === "1") {
      const auth = await requireApiUser(request);
      ensureRole(auth, ["PROFESSOR"]);
      const songs = await prisma.song.findMany({
        where: { createdById: auth.id },
        orderBy: SONG_ORDER,
      });
      return NextResponse.json({ songs: songs.map(toSongResponse) });
    }

    const songs = await prisma.song.findMany({
      where: {
        published: true,
        rights: true,
        createdBy: { role: "PROFESSOR", active: true },
      },
      orderBy: SONG_ORDER,
    });
    return NextResponse.json({ songs: songs.map(toSongResponse) });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const auth = await requireApiUser(request);
    ensureRole(auth, ["PROFESSOR"]);

    const { songs } = songsCreateSchema.parse(await parseJsonBody(request));
    const existing = (
      await prisma.song.findMany({ where: { createdById: auth.id } })
    ).map(toSongResponse);

    const skipped: { title: string; reason: string }[] = [];
    const accepted: typeof songs = [];
    for (const song of songs) {
      const reason = songError(song, existing);
      if (reason) {
        skipped.push({ title: song.title, reason });
        continue;
      }
      accepted.push(song);
      existing.push({ ...song, id: `novo-${accepted.length}` });
    }

    // createdAt decrescente preserva na listagem a ordem enviada.
    const now = Date.now();
    const created = await prisma.$transaction(
      accepted.map(({ audio, image, audioPublicId, imagePublicId, ...song }, i) =>
        prisma.song.create({
          data: {
            ...song,
            audioUrl: audio,
            audioPublicId: ownedPublicId(audio, audioPublicId),
            imageUrl: image,
            imagePublicId: ownedPublicId(image, imagePublicId),
            createdById: auth.id,
            createdAt: new Date(now - i),
          },
        }),
      ),
    );

    for (const song of songs.filter((s) => !accepted.includes(s))) {
      await destroyUnusedSongAssets({
        audioPublicId: ownedPublicId(song.audio, song.audioPublicId),
        imagePublicId: ownedPublicId(song.image, song.imagePublicId),
      });
    }

    return NextResponse.json(
      { songs: created.map(toSongResponse), skipped },
      { status: 201 },
    );
  } catch (error) {
    return handleApiError(error);
  }
}
