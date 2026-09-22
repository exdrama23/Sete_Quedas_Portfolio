export type GalleryCategory =
  | "Roda"
  | "Treino"
  | "Mestres"
  | "Instrumentos"
  | "Eventos";

export type GalleryImage = {
  id: string;
  title: string;
  desc: string;
  url: string;
  span: string;
  category: GalleryCategory;
};

const SPAN_CYCLE = [
  "md:col-span-2 md:row-span-2", 
  "md:col-span-1 md:row-span-1", 
  "md:col-span-1 md:row-span-1",
  "md:col-span-1 md:row-span-2", 
  "md:col-span-1 md:row-span-1", 
  "md:col-span-2 md:row-span-1", 
] as const;

function picsum(seed: number | string, w = 800, h = 600): string {
  return `https://picsum.photos/seed/${seed}/800/600`;
}

export const galleryImages: GalleryImage[] = [
  {
    id: "01",
    title: "Roda de Capoeira 01",
    desc: "Capoeira Angola • Sete Quedas",
    url: picsum("capoeira-roda-01"),
    span: SPAN_CYCLE[0],
    category: "Roda",
  },
  {
    id: "02",
    title: "Treino na Quadra 02",
    desc: "Fundamentos e Ginga • Treino",
    url: picsum("capoeira-treino-02"),
    span: SPAN_CYCLE[1],
    category: "Treino",
  },
  {
    id: "03",
    title: "Berimbau 03",
    desc: "Toque Angola • Instrumentos",
    url: picsum("capoeira-berimbau-03"),
    span: SPAN_CYCLE[2],
    category: "Instrumentos",
  },
  {
    id: "04",
    title: "Mestre 04",
    desc: "Sabedoria Ancestral • Mestres",
    url: picsum("capoeira-mestre-04"),
    span: SPAN_CYCLE[3],
    category: "Mestres",
  },
  {
    id: "05",
    title: "Evento 05",
    desc: "Batizado 2024 • Eventos",
    url: picsum("capoeira-evento-05"),
    span: SPAN_CYCLE[4],
    category: "Eventos",
  },
  {
    id: "06",
    title: "Roda ao Ar Livre 06",
    desc: "Praça Central • Roda",
    url: picsum("capoeira-roda-06"),
    span: SPAN_CYCLE[5],
    category: "Roda",
  },

  {
    id: "07",
    title: "Mestre 07",
    desc: "Roda de Mestres • Mestres",
    url: picsum("capoeira-mestre-07"),
    span: SPAN_CYCLE[0],
    category: "Mestres",
  },
  {
    id: "08",
    title: "Treino 08",
    desc: "Sequência de Angola • Treino",
    url: picsum("capoeira-treino-08"),
    span: SPAN_CYCLE[1],
    category: "Treino",
  },
  {
    id: "09",
    title: "Atabaque 09",
    desc: "Ritmo e Axé • Instrumentos",
    url: picsum("capoeira-atabaque-09"),
    span: SPAN_CYCLE[2],
    category: "Instrumentos",
  },
  {
    id: "10",
    title: "Roda 10",
    desc: "Jogo de Dentro • Roda",
    url: picsum("capoeira-roda-10"),
    span: SPAN_CYCLE[3],
    category: "Roda",
  },
  {
    id: "11",
    title: "Evento 11",
    desc: "Festival Cultural • Eventos",
    url: picsum("capoeira-evento-11"),
    span: SPAN_CYCLE[4],
    category: "Eventos",
  },
  {
    id: "12",
    title: "Ginga 12",
    desc: "Movimento base • Treino",
    url: picsum("capoeira-ginga-12"),
    span: SPAN_CYCLE[5],
    category: "Treino",
  },

  {
    id: "13",
    title: "Roda Noturna 13",
    desc: "Luz e Sombra • Roda",
    url: picsum("capoeira-roda-13"),
    span: SPAN_CYCLE[0],
    category: "Roda",
  },
  {
    id: "14",
    title: "Pandeiro 14",
    desc: "Instrumentos • Detalhe",
    url: picsum("capoeira-pandeiro-14"),
    span: SPAN_CYCLE[1],
    category: "Instrumentos",
  },
  {
    id: "15",
    title: "Mestre 15",
    desc: "História Viva • Mestres",
    url: picsum("capoeira-mestre-15"),
    span: SPAN_CYCLE[2],
    category: "Mestres",
  },
  {
    id: "16",
    title: "Treino 16",
    desc: "Acrobacia • Treino",
    url: picsum("capoeira-treino-16"),
    span: SPAN_CYCLE[3],
    category: "Treino",
  },
  {
    id: "17",
    title: "Evento 17",
    desc: "Formatura • Eventos",
    url: picsum("capoeira-evento-17"),
    span: SPAN_CYCLE[4],
    category: "Eventos",
  },
  {
    id: "18",
    title: "Instrumentos 18",
    desc: "Berimbau, Atabaque e Agogô",
    url: picsum("capoeira-instrumentos-18"),
    span: SPAN_CYCLE[5],
    category: "Instrumentos",
  },

  {
    id: "19",
    title: "Mestres 19",
    desc: "Encontro de Gerações • Mestres",
    url: picsum("capoeira-mestres-19"),
    span: SPAN_CYCLE[0],
    category: "Mestres",
  },
  {
    id: "20",
    title: "Roda 20",
    desc: "Chamada e Volta • Roda",
    url: picsum("capoeira-roda-20"),
    span: SPAN_CYCLE[1],
    category: "Roda",
  },
  {
    id: "21",
    title: "Treino 21",
    desc: "Esquiva e Defesa • Treino",
    url: picsum("capoeira-treino-21"),
    span: SPAN_CYCLE[2],
    category: "Treino",
  },
  {
    id: "22",
    title: "Evento 22",
    desc: "Oficina Aberta • Eventos",
    url: picsum("capoeira-evento-22"),
    span: SPAN_CYCLE[3],
    category: "Eventos",
  },
  {
    id: "23",
    title: "Detalhe 23",
    desc: "Mãos no Chão • Treino",
    url: picsum("capoeira-detalhe-23"),
    span: SPAN_CYCLE[4],
    category: "Treino",
  },
  {
    id: "24",
    title: "Roda 24",
    desc: "Axé Coletivo • Roda",
    url: picsum("capoeira-roda-24"),
    span: SPAN_CYCLE[5],
    category: "Roda",
  },
  {
    id: "25",
    title: "Instrumentos 25",
    desc: "Construção de Berimbau • Instrumentos",
    url: picsum("capoeira-berimbau-25"),
    span: SPAN_CYCLE[0],
    category: "Instrumentos",
  },
  {
    id: "26",
    title: "Mestre 26",
    desc: "Cantoria • Mestres",
    url: picsum("capoeira-cantoria-26"),
    span: SPAN_CYCLE[1],
    category: "Mestres",
  },
  {
    id: "27",
    title: "Evento 27",
    desc: "Mostra Cultural • Eventos",
    url: picsum("capoeira-evento-27"),
    span: SPAN_CYCLE[2],
    category: "Eventos",
  },
  {
    id: "28",
    title: "Treino 28",
    desc: "Rasteira • Treino",
    url: picsum("capoeira-treino-28"),
    span: SPAN_CYCLE[3],
    category: "Treino",
  },
  {
    id: "29",
    title: "Roda 29",
    desc: "Fechamento da Roda • Roda",
    url: picsum("capoeira-roda-29"),
    span: SPAN_CYCLE[4],
    category: "Roda",
  },
  {
    id: "30",
    title: "Celebração 30",
    desc: "Família Sete Quedas • Eventos",
    url: picsum("capoeira-celebra-30"),
    span: SPAN_CYCLE[5],
    category: "Eventos",
  },
];

export const GALLERY_CATEGORIES: (GalleryCategory | "Todos")[] = [
  "Todos",
  "Roda",
  "Treino",
  "Mestres",
  "Instrumentos",
  "Eventos",
];
