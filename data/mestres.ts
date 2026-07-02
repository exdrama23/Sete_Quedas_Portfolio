function toSlug(name: string) {
  return name.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "")
}

export interface Mestre {
  id: string
  name: string
  slug: string
  image?: string
  bio: string
  corda: string
  campeonatos: string[]
  instagram?: string
  linkedin?: string
}

export const mestres: Mestre[] = [
  {
    id: "1",
    name: "Mestre Anum",
    slug: toSlug("Mestre Anum"),
    image: "dtskn1ns3/image/upload/v1783003659/2146d253-746b-45f2-ac79-cef539f1380a.png",
    bio: "Mestre Anum é referência na Capoeira Angola, com décadas de dedicação à preservação da tradição e ao ensino dos fundamentos da arte.",
    corda: "Corda Branca — 15 anos de trajetória",
    campeonatos: ["Campeonato Nacional de Capoeira 2018", "Festival Internacional de Angola 2020", "Torneio Regional Sudeste 2022"],
    instagram: "https://instagram.com/mestreanum",
    linkedin: "https://linkedin.com/in/mestreanum",
  },
  {
    id: "2",
    name: "Mestre Renato",
    slug: toSlug("Mestre Renato"),
    image: "dtskn1ns3/image/upload/v1783003752/55d20934-951c-48a6-ac28-0846ed3902c8.png",
    bio: "Mestre Renato carrega a força da capoeira tradicional em cada movimento, transmitindo sabedoria e disciplina a seus alunos.",
    corda: "Corda Azul — 12 anos de trajetória",
    campeonatos: ["Campeonato Estadual 2019", "Roda de Mestres 2021"],
    instagram: "https://instagram.com/mestrerrenato",
    linkedin: "https://linkedin.com/in/mestrerrenato",
  },
  {
    id: "3",
    name: "Mestre Torneiro",
    slug: toSlug("Mestre Torneiro"),
    image: "dtskn1ns3/image/upload/v1783003806/9a00dece-f779-43f1-9e6f-6660ace59545.png",
    bio: "Mestre Torneiro é conhecido por sua musicalidade única e profundo conhecimento dos ritmos e cantos da Capoeira Angola.",
    corda: "Corda Amarela — 18 anos de trajetória",
    campeonatos: ["Prêmio Mestre Bimba 2017", "Festival de Música de Capoeira 2019", "Encontro Nacional de Angola 2023"],
    instagram: "https://instagram.com/mestretorneiro",
    linkedin: "https://linkedin.com/in/mestretorneiro",
  },
  {
    id: "4",
    name: "Mestre Piraja",
    slug: toSlug("Mestre Piraja"),
    image: "dtskn1ns3/image/upload/v1783003878/dbb1f48b-9978-4925-9ba3-cd1038d5d4be.png",
    bio: "Mestre Piraja dedica sua vida ao fortalecimento da capoeira como ferramenta de transformação social e cultural.",
    corda: "Corda Azul — 10 anos de trajetória",
    campeonatos: ["Torneio Regional 2021", "Roda Cultural 2022"],
  },
  {
    id: "5",
    name: "Mestre Jurandir",
    slug: toSlug("Mestre Jurandir"),
    image: "dtskn1ns3/image/upload/v1783003929/6d94f759-f86f-4a5e-947d-cb1faa73506b.png",
    bio: "Mestre Jurandir combina técnica apurada com uma visão contemporânea da capoeira, formando novas gerações de capoeiristas.",
    corda: "Corda Verde — 14 anos de trajetória",
    campeonatos: ["Campeonato Brasileiro 2020", "Festival de Capoeira 2022"],
    instagram: "https://instagram.com/mestrejurandir",
  },
  {
    id: "6",
    name: "Mestre Antonio",
    slug: toSlug("Mestre Antonio"),
    image: "dtskn1ns3/image/upload/v1783003983/0260956b-84af-4f68-9134-a5d59b44af7e.png",
    bio: "Mestre Antonio é guardião dos saberes ancestrais da capoeira, mantendo viva a essência da luta dançada.",
    corda: "Corda Marrom — 25 anos de trajetória",
    campeonatos: ["Mestre Homenageado 2019", "Congresso de Capoeira Angola 2021", "Festival Internacional 2023"],
    linkedin: "https://linkedin.com/in/mestreantonio",
  },
]
