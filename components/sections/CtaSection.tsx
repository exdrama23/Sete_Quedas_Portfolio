import type { LandingValues } from "@/lib/landing-sections"

export default function CtaSection({ content }: { content: LandingValues }) {
  return (
    <section id="contato" className="bg-stone-50 px-6 py-28 text-center">
      <div className="mx-auto max-w-2xl">
        <h2
          data-reveal
          className="font-display text-5xl font-bold tracking-tight text-stone-900"
        >
          {content.title}
        </h2>
        <p data-reveal className="mt-4 text-lg text-stone-500">
          {content.text}
        </p>
        <div data-reveal className="mt-10 flex flex-wrap justify-center gap-4">
          <a
            href={`mailto:${content.email}`}
            className="rounded-full bg-amber-600 px-10 py-4 text-sm font-semibold uppercase tracking-wider text-white shadow-lg transition hover:bg-amber-500"
          >
            {content.primaryLabel}
          </a>
          <a
            href="#"
            className="rounded-full border border-stone-300 px-10 py-4 text-sm font-semibold uppercase tracking-wider text-stone-700 transition hover:border-stone-400 hover:text-stone-900"
          >
            {content.secondaryLabel}
          </a>
        </div>
      </div>
    </section>
  )
}
