import { notFound } from "next/navigation"
import Image from "next/image"
import Link from "next/link"
import { Globe } from "lucide-react"
import { mestres } from "@/data/mestres"

export function generateStaticParams() {
  return mestres.map((m) => ({ slug: m.slug }))
}

export default async function BiografiaPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const mestre = mestres.find((m) => m.slug === slug)
  if (!mestre) notFound()

  const imgUrl = mestre.image
    ? mestre.image.startsWith("http")
      ? mestre.image
      : `https://res.cloudinary.com/${mestre.image}`
    : null

  return (
    <div className="min-h-dvh bg-stone-950 font-sans">
      <header className="fixed top-0 z-50 flex h-16 w-full items-center justify-between bg-stone-950/90 px-6 backdrop-blur-sm md:px-12">
        <Link
          href="/#mestres"
          className="font-display text-lg tracking-wider text-amber-600 transition-colors hover:text-amber-400"
        >
          Capoeira Angola
        </Link>
        <Link
          href="/#mestres"
          className="text-sm uppercase tracking-[2px] text-stone-400 transition-colors hover:text-amber-600"
        >
          Voltar
        </Link>
      </header>

      <main className="grid min-h-dvh grid-cols-1 pt-16 md:grid-cols-2">
        <div className="flex items-center justify-center bg-[#1a3a2a] p-8 md:p-16">
          {imgUrl ? (
            <div className="relative aspect-[4/5] w-full max-w-[420px] overflow-hidden shadow-2xl">
              <Image
                src={imgUrl}
                alt={mestre.name}
                fill
                className="object-cover"
                priority
              />
            </div>
          ) : (
            <div className="flex aspect-[4/5] w-full max-w-[420px] items-center justify-center bg-stone-800/50">
              <span className="font-display text-4xl text-stone-600">
                {mestre.name.charAt(0)}
              </span>
            </div>
          )}
        </div>

        <div className="flex flex-col justify-center bg-stone-950 p-8 md:p-16">
          <h1 className="font-display text-4xl leading-tight text-amber-600 md:text-5xl">
            {mestre.name}
          </h1>

          <p className="mt-3 font-sans text-sm uppercase tracking-[3px] text-amber-400/80">
            {mestre.corda}
          </p>

          <div className="mt-8 space-y-4 border-t border-stone-800 pt-8">
            <p className="font-sans text-base leading-relaxed text-stone-300">
              {mestre.bio}
            </p>
          </div>

          {mestre.campeonatos.length > 0 && (
            <div className="mt-8 border-t border-stone-800 pt-8">
              <h2 className="font-sans text-xs uppercase tracking-[3px] text-stone-500">
                Principais conquistas
              </h2>
              <ul className="mt-4 space-y-2">
                {mestre.campeonatos.map((c, i) => (
                  <li key={i} className="flex items-start gap-3 font-sans text-sm text-stone-400">
                    <span className="mt-[5px] h-1.5 w-1.5 flex-shrink-0 rounded-full bg-amber-600" />
                    {c}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="mt-auto flex items-center gap-4 pt-12">
            {mestre.instagram && (
              <a
                href={mestre.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-stone-700 text-stone-400 transition-colors hover:border-amber-600 hover:text-amber-600"
                aria-label="Instagram"
              >
                <Globe className="h-4 w-4" />
              </a>
            )}
            {mestre.linkedin && (
              <a
                href={mestre.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-stone-700 text-stone-400 transition-colors hover:border-amber-600 hover:text-amber-600"
                aria-label="LinkedIn"
              >
                <Globe className="h-4 w-4" />
              </a>
            )}
            <Link
              href="/#mestres"
              className="ml-auto font-sans text-xs uppercase tracking-[2px] text-stone-500 transition-colors hover:text-amber-600"
            >
              Todos os mestres
            </Link>
          </div>
        </div>
      </main>
    </div>
  )
}
