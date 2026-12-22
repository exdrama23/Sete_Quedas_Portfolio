import type { Metadata } from "next"

import SignIn from "@/components/ui/sign-in-3"

export const metadata: Metadata = {
  title: "Entrar — Capoeira Angola",
  description: "Acesse sua conta para acompanhar aulas, eventos e a roda.",
}

export default function LoginPage() {
  return <SignIn />
}
