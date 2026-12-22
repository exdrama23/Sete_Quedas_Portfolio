// Conteúdo do site compartilhado entre o painel (/dashboard) e as páginas públicas.
// Sem backend: a fonte é o localStorage do navegador (mesma origem).
// Para produção multi-usuário, troque as funções read*/notify por chamadas de API.

import { galleryImages } from "@/data/gallery"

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

export interface GalleryItem {
  id: string
  src: string
  alt: string
  category: string
  visible: boolean
}

export interface EventItem {
  id: string
  title: string
  date: string // YYYY-MM-DD
  time: string
  location: string
  image: string
  description: string
  published: boolean
  capacity?: number
}

export interface RsvpAttendee {
  id: string
  name: string
  at: string
}

export type RsvpMap = Record<string, RsvpAttendee[]>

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
}

/** Chaves versionadas para evitar conflito com formatos antigos. */
export const SITE_KEYS = {
  landing: "cp-landing-v2",
  gallery: "cp-gallery-v2",
  events: "cp-events-v2",
  rsvps: "cp-rsvps-v1",
  myRsvps: "cp-my-rsvp-v1",
  songs: "cp-songs-v1",
} as const

/** Evento disparado ao salvar no painel (mesma aba). */
export const SITE_CONTENT_EVENT = "cp-content-updated"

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

/** Galeria inicial = a galeria real do site, para o painel editar o que já existe. */
export const DEFAULT_GALLERY: GalleryItem[] = galleryImages.map((g) => ({
  id: g.id,
  src: g.url,
  alt: g.title,
  category: g.category,
  visible: true,
}))

const evImg = (seed: string) => `https://picsum.photos/seed/${seed}/1200/900`

/** Eventos iniciais (compartilhados entre o painel e a página pública). */
export const DEFAULT_EVENTS: EventItem[] = [
  {
    id: "e1",
    title: "Roda de Angola na Praça",
    date: "2026-12-19",
    time: "17:00",
    location: "Praça Central · Nossa Senhora do Socorro",
    image: evImg("roda-praca-sete-quedas"),
    description:
      "Roda aberta ao público com batizado de cordas, apresentação dos alunos e convidados. Traga sua energia e venha gingar com a gente.",
    published: true,
    capacity: 80,
  },
  {
    id: "e2",
    title: "Oficina de Berimbau",
    date: "2027-01-10",
    time: "09:00",
    location: "Sede do Grupo · Marcos Freire II",
    image: evImg("oficina-berimbau-sete-quedas"),
    description:
      "Aprenda os toques, a afinação e a manutenção do berimbau com os mestres do grupo. Vagas limitadas, instrumentos disponíveis no local.",
    published: true,
    capacity: 30,
  },
  {
    id: "e3",
    title: "Encontro de Grupos",
    date: "2027-02-07",
    time: "14:00",
    location: "Ginásio Municipal · Aracaju",
    image: evImg("encontro-grupos-sete-quedas"),
    description:
      "Integração entre grupos de capoeira da região, com oficinas, rodas e apresentações culturais durante todo o dia.",
    published: false,
    capacity: 200,
  },
]

/** Inscrições iniciais de demonstração (mesmas chaves usadas pelo painel). */
export const DEFAULT_RSVPS: RsvpMap = {
  e1: [
    { id: "r1", name: "Ana Beatriz", at: "2026-12-01T10:12:00.000Z" },
    { id: "r2", name: "Bruno Lima", at: "2026-12-01T14:03:00.000Z" },
    { id: "r3", name: "Carla Souza", at: "2026-12-02T09:40:00.000Z" },
    { id: "r4", name: "Diego Alves", at: "2026-12-03T18:22:00.000Z" },
    { id: "r5", name: "Elisa Rocha", at: "2026-12-04T11:05:00.000Z" },
    { id: "r6", name: "Felipe Dias", at: "2026-12-05T16:47:00.000Z" },
    { id: "r7", name: "Gabriela Nunes", at: "2026-12-06T08:30:00.000Z" },
    { id: "r8", name: "Henrique Melo", at: "2026-12-07T20:15:00.000Z" },
  ],
  e2: [
    { id: "r9", name: "Ana Beatriz", at: "2026-12-02T10:00:00.000Z" },
    { id: "r10", name: "Bruno Lima", at: "2026-12-02T10:05:00.000Z" },
    { id: "r11", name: "Elisa Rocha", at: "2026-12-03T15:30:00.000Z" },
    { id: "r12", name: "Carla Souza", at: "2026-12-04T09:10:00.000Z" },
  ],
  e3: [{ id: "r13", name: "Diego Alves", at: "2026-12-05T12:00:00.000Z" }],
}

/** Faixas iniciais. Áudios reais de demonstração; substitua no painel. */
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

export function readGallery(): GalleryItem[] {
  const stored = readJSON(SITE_KEYS.gallery)
  if (Array.isArray(stored)) {
    return stored
      .filter((x): x is GalleryItem => !!x && typeof x === "object" && "src" in x)
      .map((x) => ({
        id: String(x.id ?? ""),
        src: String(x.src),
        alt: String(x.alt ?? ""),
        category: String(x.category ?? "Galeria"),
        visible: x.visible !== false,
      }))
  }
  return DEFAULT_GALLERY
}

export function readEvents(): EventItem[] {
  const stored = readJSON(SITE_KEYS.events)
  if (Array.isArray(stored)) {
    return stored
      .filter((x): x is EventItem => !!x && typeof x === "object" && "id" in x && "title" in x)
      .map((x) => ({
        id: String(x.id),
        title: String(x.title ?? ""),
        date: String(x.date ?? ""),
        time: String(x.time ?? ""),
        location: String(x.location ?? ""),
        image: String(x.image ?? ""),
        description: String(x.description ?? ""),
        published: x.published !== false,
        capacity: typeof x.capacity === "number" ? x.capacity : undefined,
      }))
  }
  return DEFAULT_EVENTS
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

export function readRsvps(): RsvpMap {  const stored = readJSON(SITE_KEYS.rsvps)
  if (stored && typeof stored === "object" && !Array.isArray(stored)) {
    const out: RsvpMap = {}
    for (const [eventId, list] of Object.entries(stored as Record<string, unknown>)) {
      if (!Array.isArray(list)) continue
      out[eventId] = list
        .filter((x): x is RsvpAttendee => !!x && typeof x === "object" && "name" in x)
        .map((x) => ({
          id: String(x.id ?? ""),
          name: String(x.name ?? ""),
          at: String(x.at ?? ""),
        }))
    }
    return out
  }
  return DEFAULT_RSVPS
}

export function writeRsvps(map: RsvpMap) {
  if (!canStore()) return
  try {
    window.localStorage.setItem(SITE_KEYS.rsvps, JSON.stringify(map))
  } catch {
    /* quota cheia — ignora no demo */
  }
  notifySiteContent()
}

export function rsvpCounts(map: RsvpMap): Record<string, number> {
  const out: Record<string, number> = {}
  for (const [eventId, list] of Object.entries(map)) out[eventId] = list.length
  return out
}

/** Nome com que este navegador confirmou presença em cada evento. */
export function readMyRsvps(): Record<string, string> {
  const stored = readJSON(SITE_KEYS.myRsvps)
  if (stored && typeof stored === "object" && !Array.isArray(stored)) {
    return stored as Record<string, string>
  }
  return {}
}

export function writeMyRsvps(map: Record<string, string>) {
  if (!canStore()) return
  try {
    window.localStorage.setItem(SITE_KEYS.myRsvps, JSON.stringify(map))
  } catch {
    /* ignora */
  }
}

/** Avisa consumidores da mesma aba que o conteúdo mudou. */
export function notifySiteContent() {
  if (typeof window === "undefined") return
  window.dispatchEvent(new Event(SITE_CONTENT_EVENT))
}
