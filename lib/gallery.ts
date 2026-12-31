import { HttpError } from "@/lib/http";
import { prisma } from "@/lib/prisma";
import type { GalleryFolderDTO, GalleryImageDTO } from "@/lib/gallery-types";

const ORDER = [{ order: "asc" as const }, { createdAt: "asc" as const }];

export function toImageResponse(
  image: Omit<GalleryImageDTO, "createdAt"> & { createdAt: Date },
): GalleryImageDTO {
  const { id, folderId, url, alt, visible } = image;
  return { id, folderId, url, alt, visible, createdAt: image.createdAt.toISOString() };
}

export async function listFolders(
  onlyVisible: boolean,
): Promise<GalleryFolderDTO[]> {
  const where = onlyVisible ? { visible: true } : undefined;
  const folders = await prisma.galleryFolder.findMany({
    where,
    orderBy: ORDER,
    include: { images: { where, orderBy: ORDER } },
  });

  return folders.map((folder) => ({
    id: folder.id,
    name: folder.name,
    visible: folder.visible,
    images: folder.images.map(toImageResponse),
  }));
}

// A escolha do banner fica numa linha própria de LandingSection (chave/JSON): sem migração.
// A landing ignora chaves que não são seções dela.
const BANNER_KEY = "galeria-banner";

export async function readBannerId(): Promise<string | null> {
  const row = await prisma.landingSection.findUnique({ where: { key: BANNER_KEY } });
  const imageId = (row?.content as { imageId?: unknown } | null | undefined)?.imageId;
  return typeof imageId === "string" ? imageId : null;
}

export async function writeBannerId(imageId: string | null) {
  const content = imageId ? { imageId } : {};
  await prisma.landingSection.upsert({
    where: { key: BANNER_KEY },
    create: { key: BANNER_KEY, order: 0, visible: false, content },
    update: { content },
  });
}

export async function findFolder(id: string) {
  const folder = await prisma.galleryFolder.findUnique({ where: { id } });
  if (!folder) {
    throw new HttpError(404, "FOLDER_NOT_FOUND", "Pasta não encontrada.");
  }
  return folder;
}

export async function findImage(id: string) {
  const image = await prisma.galleryImage.findUnique({ where: { id } });
  if (!image) {
    throw new HttpError(404, "IMAGE_NOT_FOUND", "Imagem não encontrada.");
  }
  return image;
}

export async function nextFolderOrder() {
  const { _max } = await prisma.galleryFolder.aggregate({ _max: { order: true } });
  return (_max.order ?? -1) + 1;
}

export async function nextImageOrder(folderId: string) {
  const { _max } = await prisma.galleryImage.aggregate({
    where: { folderId },
    _max: { order: true },
  });
  return (_max.order ?? -1) + 1;
}

export async function moveFolder(id: string, direction: "up" | "down") {
  const folders = await prisma.galleryFolder.findMany({
    orderBy: ORDER,
    select: { id: true },
  });
  const from = folders.findIndex((f) => f.id === id);
  const to = direction === "up" ? from - 1 : from + 1;
  if (from < 0 || to < 0 || to >= folders.length) return;

  [folders[from], folders[to]] = [folders[to], folders[from]];
  await prisma.$transaction(
    folders.map((f, order) =>
      prisma.galleryFolder.update({ where: { id: f.id }, data: { order } }),
    ),
  );
}
