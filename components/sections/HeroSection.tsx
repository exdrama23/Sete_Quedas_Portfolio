export default function HeroSection() {
  return (
    <header className="relative min-h-screen w-full overflow-hidden bg-stone-950">

      <div className="mx-auto flex min-h-screen max-w-[1740px] items-center px-8">
        <div className="absolute inset-y-0 right-0 w-[55%] overflow-hidden">
          <img
            src="https://res.cloudinary.com/dtskn1ns3/image/upload/v1776522091/29544da6-deca-4b53-b304-20cdac5b51c9.png"
            alt="Capoeira Sete Quedas"
            className="h-full w-full object-cover object-center brightness-50 contrast-110 saturate-75"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-stone-950 via-stone-950/70 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-stone-950/50 via-transparent to-stone-950/20" />
        </div>

        <div className="relative z-10 w-full max-w-2xl text-left">
          <p className="mb-4 text-sm font-medium uppercase tracking-[0.3em] text-amber-600">
            Arte &bull; Luta &bull; Tradição
          </p>

          <h1 className="font-display text-7xl font-bold leading-[0.9] tracking-tighter text-amber-50 md:text-[8rem]">
            GINGA <br />
            LIBERDADE <br />
            TRADIÇÃO
          </h1>

          <p className="mt-8 max-w-lg text-lg leading-relaxed text-stone-400">
            Mais do que uma luta, um diálogo do corpo com a alma.
            Na Sete Quedas, cada movimento conta a história da nossa resistência.
          </p>

          <div className="mt-10 flex flex-wrap gap-4 justify-start">
            <a href="#raizes" className="rounded-full bg-amber-600 px-8 py-3 text-sm font-semibold uppercase tracking-wider text-white transition hover:bg-amber-500">
              Conhecer mais
            </a>
            <a href="#contato" className="rounded-full border border-amber-700/40 px-8 py-3 text-sm font-semibold uppercase tracking-wider text-amber-200 transition hover:border-amber-500 hover:text-amber-100">
              Participe
            </a>
          </div>
        </div>

        <div className="absolute right-0 top-0 h-full w-1/2 opacity-20 md:opacity-100">

          <div className="h-full w-full bg-gradient-to-l from-amber-900/20 to-transparent" />
        </div>
      </div>

    </header>
  )
}