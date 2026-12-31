import { optimizedImage } from "@/lib/image"
import type { LandingValues } from "@/lib/landing-sections"

const bubble = "absolute z-20 rounded-2xl px-4 py-2.5 text-sm font-semibold shadow-xl"

export default function Hero({ content }: { content: LandingValues }) {
  return (
    <header data-v3="hero" className="sticky top-0 flex min-h-svh items-end overflow-hidden bg-stone-950 text-amber-50 motion-reduce:relative lg:items-center">
      <div data-v3="hero-body" className="absolute inset-0">
        {content.image && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={optimizedImage(content.image, 1600)}
            alt=""
            fetchPriority="high"
            className="h-full w-full object-cover object-[75%_50%] brightness-75 saturate-90"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-b from-stone-950/20 to-stone-950/95 to-60% lg:bg-gradient-to-r lg:from-stone-950/95 lg:from-25% lg:to-stone-950/20" />
      </div>

      <svg aria-hidden viewBox="0 0 1440 700" preserveAspectRatio="none" fill="none" strokeWidth="2" className="absolute inset-0 h-full w-full opacity-70">
        <path data-v3="rope" d="M-40 560C300 380 620 700 900 470S1300 300 1490 380" className="stroke-amber-500" />
        <path data-v3="rope" d="M-40 620C380 460 600 640 940 520S1280 420 1490 260" className="stroke-amber-50/70" />
      </svg>

      <p data-v3="bubble" className={`${bubble} right-4 top-24 bg-amber-50 text-stone-900 lg:right-[8%] lg:top-[30%]`}>Bora pra roda?</p>
      <p data-v3="bubble" className={`${bubble} right-11 top-40 bg-amber-500 text-stone-950 lg:right-[22%] lg:top-[52%]`}>Axé!</p>
      <p data-v3="bubble" className={`${bubble} right-[5%] top-[70%] hidden bg-amber-50 text-stone-900 lg:block`}>O berimbau já chamou.</p>

      <div className="relative z-10 mx-auto w-full max-w-[1180px] px-5 pb-28 pt-56 lg:py-32">
        <p data-v3="hero-fade" className="mb-3.5 text-xs font-medium uppercase tracking-[0.3em] text-amber-500">{content.kicker}</p>
        <h1 className="font-display text-[clamp(3.1rem,9vw,8rem)] font-bold leading-[0.95] tracking-tighter">
          {[content.line1, content.line2, content.line3].map((line, i) => (
            <span key={i} className="block overflow-hidden pb-2">
              <span data-v3="hero-line" className={`block ${i === 1 ? "text-transparent [-webkit-text-stroke:2px_#fffbeb]" : ""}`}>
                {line}
              </span>
            </span>
          ))}
        </h1>
        <p data-v3="hero-fade" className="mt-5 max-w-lg text-base leading-relaxed text-stone-300 md:text-lg">{content.text}</p>
        <div data-v3="hero-fade" className="mt-7 flex flex-wrap gap-3">
          <a href="#contato" className="rounded-full bg-amber-500 px-7 py-3.5 text-sm font-bold uppercase tracking-wider text-stone-950 hover:bg-amber-400">
            {content.ctaSecondary}
          </a>
          <a href="#sobre" className="rounded-full border border-amber-700/50 px-7 py-3.5 text-sm font-bold uppercase tracking-wider text-amber-200 hover:border-amber-500">
            {content.ctaPrimary}
          </a>
        </div>
      </div>
    </header>
  )
}
