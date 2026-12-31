import { optimizedImage } from "@/lib/image"
import type { LandingValues } from "@/lib/landing-sections"

const bold = (text: string) =>
  text.split(/\*\*(.+?)\*\*/g).map((part, i) => (i % 2 ? <strong key={i} className="text-amber-50">{part}</strong> : part))

function Photo({ src, width, alt, className }: { src: string; width: number; alt: string; className: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={optimizedImage(src, width)} alt={alt} loading="lazy" decoding="async" className={`h-full w-full object-cover ${className}`} />
}

/** Mesmo conteúdo da seção Aboult (components/sections/Aboult.tsx), na folha escura da landing. */
export default function Sobre({ content }: { content: LandingValues }) {
  return (
    <div className="mx-auto max-w-[1180px] px-5 pb-28 pt-20 text-amber-50 md:pt-28">
      <h2 className="mb-14 font-display text-[clamp(2.3rem,6vw,4.9rem)] font-semibold leading-[1.05] tracking-tight md:mb-20">
        {content.headline.split("\n").map((line, i) => (
          <span key={i} data-v3="title" className="block">{line}</span>
        ))}
      </h2>

      <div className="grid gap-12 md:grid-cols-2 lg:gap-20">
        <div className="flex flex-col gap-6">
          <div data-v3="rise" className="aspect-[4/3] overflow-hidden rounded-3xl bg-stone-900">
            <Photo src={content.image1} width={900} alt="Capoeira Sete Quedas" className="grayscale" />
          </div>
          <figure data-v3="rise" className="relative aspect-[3/4] overflow-hidden rounded-3xl bg-stone-900">
            <Photo src={content.image2} width={800} alt="Mestre Coragem e o Grupo Sete Quedas" className="grayscale" />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />
            <figcaption className="absolute bottom-8 left-8 right-8">
              <p className="font-display text-2xl leading-snug">&ldquo;{content.quote}&rdquo;</p>
              <span className="mt-4 block text-xs font-bold uppercase tracking-widest text-amber-500">— {content.quoteAuthor}</span>
            </figcaption>
          </figure>
        </div>

        <div className="flex flex-col justify-center gap-8 text-base leading-relaxed text-stone-300 md:text-lg">
          <p data-v3="rise">{bold(content.paragraph1)}</p>
          <div data-v3="rise" className="aspect-[16/9] overflow-hidden rounded-3xl bg-stone-900">
            <Photo src={content.image3} width={1200} alt="Rodas e Competições do Sete Quedas" className="" />
          </div>
          <p data-v3="rise">{bold(content.paragraph2)}</p>
          <p data-v3="rise">{bold(content.paragraph3)}</p>
          <div data-v3="rise" className="flex flex-wrap items-center gap-8 text-base font-medium text-amber-50">
            <a href="#historia" className="border-b-2 border-amber-500 pb-1 transition-colors hover:text-amber-300">{content.link1Label}</a>
            <a href="#eventos" className="border-b-2 border-stone-400 pb-1 transition-colors hover:text-stone-300">{content.link2Label}</a>
          </div>
        </div>
      </div>
    </div>
  )
}
