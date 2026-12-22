/**
 * Ajusta URLs de imagem para entregar só o tamanho necessário.
 *
 * - Cloudinary: adiciona `f_auto,q_auto,w_<largura>` (WebP/AVIF + compressão).
 * - Unsplash: normaliza `w`, `q` e `auto=format`.
 * - Picsum: troca as dimensões mantendo a proporção original.
 *
 * URLs já transformadas ou de outros domínios são devolvidas intactas.
 */
export function optimizedImage(url: string, width: number, quality = 70): string {
  if (!url) return url

  if (url.includes("res.cloudinary.com")) {
    const marker = "/image/upload/"
    const at = url.indexOf(marker)
    if (at < 0) return url
    const firstSegment = url.slice(at + marker.length).split("/")[0] ?? ""
    const alreadyTransformed = /(^|,)(f_|q_|w_|c_|dpr_|ar_|e_)/.test(firstSegment)
    if (alreadyTransformed) return url
    return url.replace(marker, `${marker}f_auto,q_auto,w_${width},c_limit/`)
  }

  if (url.includes("images.unsplash.com")) {
    try {
      const parsed = new URL(url)
      parsed.searchParams.set("auto", "format")
      parsed.searchParams.set("fit", "crop")
      parsed.searchParams.set("q", String(quality))
      parsed.searchParams.set("w", String(width))
      return parsed.toString()
    } catch {
      return url
    }
  }

  if (url.includes("picsum.photos/seed/")) {
    const match = url.match(/^(.*\/seed\/[^/]+\/)(\d+)\/(\d+)$/)
    if (!match) return url
    const ratio = Number(match[3]) / Number(match[2])
    return `${match[1]}${width}/${Math.round(width * ratio)}`
  }

  return url
}
