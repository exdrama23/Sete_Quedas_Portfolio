import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Painel — Capoeira Angola",
  description: "Painel administrativo do grupo: alunos, galeria, eventos e conversas.",
  robots: { index: false, follow: false },
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return children
}
