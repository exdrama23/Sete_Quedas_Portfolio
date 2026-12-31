import { optimizedImage } from "@/lib/image"
import type { LandingValues } from "@/lib/landing-sections"

const bold = (text: string) =>
  text.split(/\*\*(.+?)\*\*/g).map((part, i) => (i % 2 ? <strong key={i} className="text-amber-50">{part}</strong> : part))

const CHAPTERS = [
  { mark: "1988", title: "O começo", text: "paragraph1", image: "image1" },
  { mark: "7x", title: "Nas rodas e torneios", text: "paragraph2", image: "image2" },
  { mark: "Axé", title: "Gingando para a Vida", text: "paragraph3", image: "image3" },
]

/** Sem animação os capítulos ficam empilhados; `data-pinned` (posto pelo LandingMotion) sobrepõe todos na mesma cena. */
export default function Sobre({ content }: { content: LandingValues }) {
  return (
    <div className="text-amber-50">
      <div className="mx-auto max-w-[1180px] px-5 pb-10 pt-20 md:pt-28">
        <h2 className="font-display text-[clamp(2.3rem,6vw,4.9rem)] font-semibold leading-[1.05] tracking-tight">
          {content.headline.split("\n").map((line, i) => (
            <span key={i} data-v3="title" className="block">{line}</span>
          ))}
        </h2>
        <blockquote data-v3="rise" className="mt-10 border-l-4 border-amber-500 pl-5">
          <p className="font-display text-2xl md:text-3xl">&ldquo;{content.quote}&rdquo;</p>
          <cite className="mt-3 block text-xs font-bold uppercase not-italic tracking-widest text-amber-500">{content.quoteAuthor}</cite>
        </blockquote>
      </div>

      <div data-v3="story" className="group mx-auto bg-stone-950 grid max-w-[1180px] gap-10 px-5 pb-28 data-[pinned]:h-svh data-[pinned]:grid-rows-[minmax(0,38%)_1fr] data-[pinned]:gap-5 data-[pinned]:pb-6 data-[pinned]:pt-20 lg:data-[pinned]:grid-cols-2 lg:data-[pinned]:grid-rows-1 lg:data-[pinned]:gap-16">
        <div className="contents group-data-[pinned]:grid group-data-[pinned]:min-h-0">
          {CHAPTERS.map((chapter, i) => (
            <figure
              key={chapter.image}
              data-v3="story-photo"
              style={{ order: i * 2 }}
              className="aspect-[4/3] min-h-0 overflow-hidden rounded-3xl bg-stone-900 group-data-[pinned]:aspect-auto group-data-[pinned]:h-full group-data-[pinned]:[grid-area:1/1]"
            >
              {content[chapter.image] ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={optimizedImage(content[chapter.image], 1200)} alt="Capoeira Sete Quedas" loading="lazy" className="h-full w-full object-cover" />
              ) : (
                <p className="flex h-full items-center justify-center border-2 border-dashed border-stone-600 text-stone-400">[FOTO]</p>
              )}
            </figure>
          ))}
        </div>
        <div className="contents group-data-[pinned]:grid group-data-[pinned]:min-h-0 lg:group-data-[pinned]:content-center">
          {CHAPTERS.map((chapter, i) => (
            <article key={chapter.text} data-v3="story-text" style={{ order: i * 2 + 1 }} className="min-h-0 group-data-[pinned]:[grid-area:1/1]">
              <b className="block font-display text-5xl leading-none text-amber-500 md:text-8xl">{chapter.mark}</b>
              <h3 className="mb-3 mt-2 font-display text-2xl md:text-4xl">{chapter.title}</h3>
              <p className="text-sm leading-relaxed text-stone-300 md:text-base">{bold(content[chapter.text])}</p>
            </article>
          ))}
        </div>
      </div>
    </div>
  )
}
