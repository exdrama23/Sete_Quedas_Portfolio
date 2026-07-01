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
    image: "dtskn1ns3/image/upload/v1782923474/e38b399e-f1dc-4557-9d47-51626a3fc873.png",
    bio: "Mestre Anum é referência na Capoeira Angola, com décadas de dedicação à preservação da tradição e ao ensino dos fundamentos da arte.",
    corda: "Corda Verde — 15 anos de trajetória",
    campeonatos: ["Campeonato Nacional de Capoeira 2018", "Festival Internacional de Angola 2020", "Torneio Regional Sudeste 2022"],
    instagram: "https://instagram.com/mestreanum",
    linkedin: "https://linkedin.com/in/mestreanum",
  },
  {
    id: "2",
    name: "Mestre Renato",
    slug: toSlug("Mestre Renato"),
    image: "dtskn1ns3/image/upload/v1782923474/e38b399e-f1dc-4557-9d47-51626a3fc873.png",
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
    image: "dtskn1ns3/image/upload/v1776513123/6e51270b-a68e-42f5-9474-ac600d876d9d.png",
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
    image: "",
    bio: "Mestre Piraja dedica sua vida ao fortalecimento da capoeira como ferramenta de transformação social e cultural.",
    corda: "Corda Azul — 10 anos de trajetória",
    campeonatos: ["Torneio Regional 2021", "Roda Cultural 2022"],
  },
  {
    id: "5",
    name: "Mestre Jurandir",
    slug: toSlug("Mestre Jurandir"),
    image: "",
    bio: "Mestre Jurandir combina técnica apurada com uma visão contemporânea da capoeira, formando novas gerações de capoeiristas.",
    corda: "Corda Verde — 14 anos de trajetória",
    campeonatos: ["Campeonato Brasileiro 2020", "Festival de Capoeira 2022"],
    instagram: "https://instagram.com/mestrejurandir",
  },
  {
    id: "6",
    name: "Mestre Antonio",
    slug: toSlug("Mestre Antonio"),
    image: "",
    bio: "Mestre Antonio é guardião dos saberes ancestrais da capoeira, mantendo viva a essência da luta dançada.",
    corda: "Corda Marrom — 25 anos de trajetória",
    campeonatos: ["Mestre Homenageado 2019", "Congresso de Capoeira Angola 2021", "Festival Internacional 2023"],
    linkedin: "https://linkedin.com/in/mestreantonio",
  },
  {
    id: "7",
    name: "Mestre Carlos",
    slug: toSlug("Mestre Carlos"),
    image: "",
    bio: "Mestre Carlos inspira seus alunos com sua paixão pela capoeira, unindo tradição e inovação em cada roda.",
    corda: "Corda Verde — 11 anos de trajetória",
    campeonatos: ["Campeonato Regional 2021"],
    instagram: "https://instagram.com/mestrecarlos",
  },
  {
    id: "8",
    name: "Mestre Marcos",
    slug: toSlug("Mestre Marcos"),
    image: "",
    bio: "Mestre Marcos tem como missão difundir a Capoeira Angola pelo mundo, com mais de 20 anos de ensino e prática.",
    corda: "Corda Amarela — 20 anos de trajetória",
    campeonatos: ["Torneio Internacional 2018", "Festival Angola Viva 2020"],
    instagram: "https://instagram.com/mestremarcos",
    linkedin: "https://linkedin.com/in/mestremarcos",
  },
  {
    id: "9",
    name: "Mestre Paulo",
    slug: toSlug("Mestre Paulo"),
    image: "",
    bio: "Mestre Paulo é reconhecido por sua habilidade técnica e seu compromisso com a formação de novos mestres.",
    corda: "Corda Azul — 13 anos de trajetória",
    campeonatos: ["Campeonato Nacional 2021", "Roda dos Mestres 2023"],
  },
  {
    id: "10",
    name: "Mestre Luiz",
    slug: toSlug("Mestre Luiz"),
    image: "",
    bio: "Mestre Luiz carrega a ginga como filosofia de vida, ensinando capoeira com leveza, respeito e disciplina.",
    corda: "Corda Verde — 16 anos de trajetória",
    campeonatos: ["Festival de Capoeira 2020", "Encontro de Mestres 2022"],
    instagram: "https://instagram.com/mestreluiz",
  },
]
