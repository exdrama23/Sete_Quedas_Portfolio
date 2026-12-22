import type { Metadata } from "next"

import { requirePageUser } from "@/lib/auth/session"

export const metadata: Metadata = {
  title: "Painel — Capoeira Angola",
  description: "Painel administrativo do grupo: alunos, galeria, eventos e conversas.",
  robots: { index: false, follow: false },
}

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  await requirePageUser(["PROFESSOR"])
  return children
}
