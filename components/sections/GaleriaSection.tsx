import ScrollReveal from "@/components/ui/ScrollReveal"

const images = [
  { id: 1, h: "row-span-2", caption: "Roda de Capoeira" },
  { id: 2, h: "row-span-1", caption: "Berimbau em execucao" },
  { id: 3, h: "row-span-1", caption: "Ginga e movimento" },
  { id: 4, h: "row-span-1", caption: "Instrumentos" },
  { id: 5, h: "row-span-2", caption: "Mestre e aluno" },
  { id: 6, h: "row-span-1", caption: "Capoeira Angola" },
  { id: 7, h: "row-span-1", caption: "Roda ao ar livre" },
]

export default function GaleriaSection() {
  return (
    <ScrollReveal id="galeria" className="bg-stone-50 px-6 py-28">
      <div className="mx-auto max-w-6xl">
        <h2
          data-reveal
          data-reveal-type="rise"
          className="font-display text-5xl font-bold tracking-tight text-stone-900"
        >
          Galeria
        </h2>
        <div
          data-reveal
          data-reveal-type="rise"
          className="mt-2 h-1 w-16 rounded-full bg-amber-600"
        />

        <div className="mt-16 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {images.map((img) => (
            <div
              key={img.id}
              data-reveal
              data-reveal-type="zoom"
              className={`group relative cursor-pointer overflow-hidden rounded-2xl bg-stone-200 ${img.h}`}
              style={{ minHeight: img.h === "row-span-2" ? "320px" : "152px" }}
            >
              <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-amber-100 to-stone-200 p-4">
                <div className="text-center">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-amber-200/60">
                    <svg className="h-5 w-5 text-amber-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                  </div>
                </div>
              </div>
              <div className="absolute inset-0 flex items-end bg-gradient-to-t from-black/60 via-transparent to-transparent p-4 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                <p className="font-display-italic text-sm italic text-amber-200">
                  {img.caption}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </ScrollReveal>
  )
}
