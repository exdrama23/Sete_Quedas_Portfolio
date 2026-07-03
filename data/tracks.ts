export interface Track {
  id: number
  title: string
  artist: string
  duration: string
  cover: string
  audioUrl?: string
}

export const TRACKS: Track[] = [
  {
    id: 1,
    title: "Paranauê",
    artist: "Grupo de Capoeira Angola Pelourinho",
    duration: "3:11",
    cover: "https://images.unsplash.com/photo-1759352856072-985a4ddab82d?w=400&q=80",
    audioUrl: "https://folkways-media.si.edu/audio/samples/smithsonian_folkways/SFW40465/SFW40465_30.mp3",
  },
  {
    id: 2,
    title: "Ai, Ai, Aidê",
    artist: "Grupo de Capoeira Angola Pelourinho",
    duration: "1:41",
    cover: "https://images.unsplash.com/photo-1759352447652-dfedcece14c9?w=400&q=80",
    audioUrl: "https://folkways-media.si.edu/audio/samples/smithsonian_folkways/SFW40465/SFW40465_38.mp3",
  },
  {
    id: 3,
    title: "A Manteiga Derramou",
    artist: "Grupo de Capoeira Angola Pelourinho",
    duration: "1:49",
    cover: "https://images.unsplash.com/photo-1583166614297-a97b68d5cead?w=400&q=80",
    audioUrl: "https://folkways-media.si.edu/audio/samples/smithsonian_folkways/SFW40465/SFW40465_21.mp3",
  },
  {
    id: 4,
    title: "Dona Maria, Como Vai Você",
    artist: "Tradicional",
    duration: "5:45",
    cover: "https://images.unsplash.com/photo-1573820290191-3e1215f7a71c?w=400&q=80",
  },
  {
    id: 5,
    title: "Capoeira Que Vem da Bahia",
    artist: "Tradicional",
    duration: "2:30",
    cover: "https://images.unsplash.com/photo-1759352430310-275503e7df4a?w=400&q=80",
  },
]