export interface NavItem {
  id: string
  label: string
  path: string
}

export const navItems: NavItem[] = [
  { id: "inicio",    label: "Inicio",     path: "/" },
  { id: "raizes",    label: "Raizes",     path: "/raizes" },
  // { id: "musicas",   label: "Musicas",    path: "/musicas" },
  { id: "calendario",label: "Calendario", path: "/calendario" },
  { id: "galeria",   label: "Galeria",    path: "/galeria" },
  { id: "eventos",   label: "Eventos",    path: "/eventos" },
]
