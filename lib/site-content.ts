// Conteúdo do site e leitura dos dados antigos do localStorage (usados só na importação).

export interface LandingContent {
  heroKicker: string
  heroLine1: string
  heroLine2: string
  heroLine3: string
  heroText: string
  heroCtaPrimary: string
  heroCtaSecondary: string
  heroImage: string
  aboutHeadline: string
  aboutText: string
  aboutImage: string
}

export interface Song {
  id: string
  title: string
  artist: string
  year: string
  style: string
  image: string
  audio: string
  description: string
  published: boolean
  /** O professor confirma que detém os direitos / autorização de uso. */
  rights: boolean
  /** Áudio hospedado fora da Cloudinary (URL informada pelo professor). */
  external?: boolean
}

/** Chaves versionadas para evitar conflito com formatos antigos. */
export const SITE_KEYS = {
  landing: "cp-landing-v2",
  songs: "cp-songs-v1",
} as const

export const DEFAULT_LANDING: LandingContent = {
  heroKicker: "Arte • Luta • Tradição",
  heroLine1: "GINGANDO",
  heroLine2: "LIBERDADE",
  heroLine3: "TRADIÇÃO",
  heroText:
    "Mais do que uma luta, um diálogo do corpo com a alma. Na Sete Quedas, cada movimento conta a história da nossa resistência.",
  heroCtaPrimary: "Conhecer mais",
  heroCtaSecondary: "Participe",
  heroImage:
    "https://res.cloudinary.com/dtskn1ns3/image/upload/v1782936682/background4_qhgd09.png",
  aboutHeadline: "Mais de três décadas\npreservando a cultura\nda Capoeira.",
  aboutText:
    "Fundada em 11 de abril de 1988, no Conjunto Marcos Freire II, em Nossa Senhora do Socorro (Sergipe), a Associação de Capoeira Sete Quedas nasceu para defender e preservar a riqueza da cultura afro-brasileira. Liderada pelo Mestre Edson (Mestre Coragem), a associação tornou-se um refúgio de cidadania, transformando o esporte em uma verdadeira ferramenta de educação.",
  aboutImage:
    "https://images.unsplash.com/photo-1541701494587-cb58502866ab?q=80&w=2000&auto=format&fit=crop",
}

export const DEFAULT_SONGS: Song[] = [
  {
    id: "song1",
    title: "Paranauê",
    artist: "Grupo de Capoeira Angola Pelourinho",
    year: "2003",
    style: "Angola · Tradicional",
    image: "https://images.unsplash.com/photo-1759352856072-985a4ddab82d?w=640&q=80",
    audio: "https://folkways-media.si.edu/audio/samples/smithsonian_folkways/SFW40465/SFW40465_30.mp3",
    description: "Toque de angola, canto de roda e resposta do coro. Uma das ladainhas mais conhecidas do repertório.",
    published: true,
    rights: true,
  },
  {
    id: "song2",
    title: "Ai, Ai, Aidê",
    artist: "Grupo de Capoeira Angola Pelourinho",
    year: "2003",
    style: "Corrido",
    image: "https://images.unsplash.com/photo-1759352447652-dfedcece14c9?w=640&q=80",
    audio: "https://folkways-media.si.edu/audio/samples/smithsonian_folkways/SFW40465/SFW40465_38.mp3",
    description: "Corrido de roda com berimbau e atabaque. Chame o coro e responda no tempo da ginga.",
    published: true,
    rights: true,
  },
  {
    id: "song3",
    title: "A Manteiga Derramou",
    artist: "Grupo de Capoeira Angola Pelourinho",
    year: "2003",
    style: "Corrido",
    image: "https://images.unsplash.com/photo-1583166614297-a97b68d5cead?w=640&q=80",
    audio: "https://folkways-media.si.edu/audio/samples/smithsonian_folkways/SFW40465/SFW40465_21.mp3",
    description: "Clássico brincalhão da capoeira, puxado pelo berimbau gunga e respondido pela roda inteira.",
    published: true,
    rights: true,
  },
  {
    id: "song4",
    title: "Dona Maria, Como Vai Você",
    artist: "Tradicional · Sete Quedas",
    year: "2020",
    style: "Angola",
    image: "https://images.unsplash.com/photo-1573820290191-3e1215f7a71c?w=640&q=80",
    audio: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3",
    description: "Ladainha de saudação à dona da casa, entoada na abertura das rodas do grupo.",
    published: true,
    rights: true,
  },
  {
    id: "song5",
    title: "Capoeira Que Vem da Bahia",
    artist: "Tradicional · Sete Quedas",
    year: "2021",
    style: "Regional",
    image: "https://images.unsplash.com/photo-1759352430310-275503e7df4a?w=640&q=80",
    audio: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3",
    description: "Homenagem às raízes baianas, com axé e energia para levantar a roda.",
    published: true,
    rights: true,
  },
  {
    id: "song6",
    title: "Ginga Sete Quedas",
    artist: "Mestre João · Sete Quedas",
    year: "2026",
    style: "Autoral",
    image: "https://picsum.photos/seed/ginga-sete-quedas/640/640",
    audio: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-6.mp3",
    description: "Composição autoral do grupo, feita para as rodas de encerramento e batizados.",
    published: true,
    rights: true,
  },
]

function canStore() {
  return typeof window !== "undefined" && !!window.localStorage
}

function readJSON<T>(key: string): unknown {
  if (!canStore()) return null
  try {
    const raw = window.localStorage.getItem(key)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function readLanding(): LandingContent {
  const stored = readJSON(SITE_KEYS.landing)
  if (stored && typeof stored === "object") {
    return { ...DEFAULT_LANDING, ...(stored as Partial<LandingContent>) }
  }
  return DEFAULT_LANDING
}

export function readSongs(): Song[] {
  const stored = readJSON(SITE_KEYS.songs)
  if (Array.isArray(stored)) {
    return stored
      .filter((x): x is Song => !!x && typeof x === "object" && "id" in x && "title" in x)
      .map((x) => ({
        id: String(x.id),
        title: String(x.title ?? ""),
        artist: String(x.artist ?? ""),
        year: String(x.year ?? ""),
        style: String(x.style ?? ""),
        image: String(x.image ?? ""),
        audio: String(x.audio ?? ""),
        description: String(x.description ?? ""),
        published: x.published !== false,
        rights: x.rights !== false,
      }))
  }
  return DEFAULT_SONGS
}
