import { createHash } from "node:crypto";

import { HttpError } from "@/lib/http";

const FOLDER = "sete-quedas/galeria";

export function getCloudinaryConfig() {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;

  if (!cloudName || !apiKey || !apiSecret) {
    throw new HttpError(
      500,
      "CLOUDINARY_NOT_CONFIGURED",
      "Cloudinary não configurado no servidor. Defina CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY e CLOUDINARY_API_SECRET.",
    );
  }

  return { cloudName, apiKey, apiSecret };
}

async function signedRequest(
  action: "upload" | "destroy",
  params: Record<string, string>,
  file?: File,
  resourceType: "image" | "video" = "image",
) {
  const { cloudName, apiKey, apiSecret } = getCloudinaryConfig();
  const signed: Record<string, string> = {
    ...params,
    timestamp: String(Math.floor(Date.now() / 1000)),
  };
  const toSign = Object.keys(signed)
    .sort()
    .map((key) => `${key}=${signed[key]}`)
    .join("&");

  const body = new FormData();
  for (const [key, value] of Object.entries(signed)) body.append(key, value);
  body.append("api_key", apiKey);
  body.append(
    "signature",
    createHash("sha1").update(toSign + apiSecret).digest("hex"),
  );
  if (file) body.append("file", file);

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${cloudName}/${resourceType}/${action}`,
    { method: "POST", body },
  );
  if (!response.ok) {
    const data = (await response.json().catch(() => null)) as {
      error?: { message?: string };
    } | null;
    throw new Error(
      `Cloudinary ${action} ${response.status}: ${data?.error?.message ?? "sem detalhes"}`,
    );
  }
  return response.json();
}

export async function uploadImage(
  file: File,
  folder = FOLDER,
): Promise<{ url: string; publicId: string }> {
  const data = (await signedRequest(
    "upload",
    { allowed_formats: "jpg,png,webp", folder },
    file,
  )) as { secure_url: string; public_id: string };

  return { url: data.secure_url, publicId: data.public_id };
}

/** Apaga no Cloudinary sem interromper a operação: falhas só vão para o log. */
export async function destroyImages(publicIds: (string | null)[]) {
  for (const publicId of publicIds) {
    if (!publicId) continue;
    try {
      await signedRequest("destroy", { public_id: publicId });
    } catch (error) {
      console.error("[cloudinary] Falha ao apagar imagem:", publicId, error);
    }
  }
}

export const EVENTS_FOLDER = "sete-quedas/eventos";

export function destroyEventImages(images: { publicId?: string }[]) {
  return destroyImages(
    images.map(({ publicId }) => (publicId?.startsWith(`${EVENTS_FOLDER}/`) ? publicId : null)),
  );
}

export const SONGS_FOLDER = "sete-quedas/musicas";

/** A Cloudinary trata áudio como resource_type "video". */
export async function uploadAudio(file: File): Promise<{ url: string; publicId: string }> {
  const data = (await signedRequest(
    "upload",
    { allowed_formats: "mp3,wav,ogg,m4a,aac,flac", folder: SONGS_FOLDER },
    file,
    "video",
  )) as { secure_url: string; public_id: string };

  return { url: data.secure_url, publicId: data.public_id };
}

export async function destroyAudio(publicId: string) {
  try {
    await signedRequest("destroy", { public_id: publicId }, undefined, "video");
  } catch (error) {
    console.error("[cloudinary] Falha ao apagar áudio:", publicId, error);
  }
}
