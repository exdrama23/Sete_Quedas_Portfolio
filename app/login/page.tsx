import type { Metadata } from "next"
import { redirect } from "next/navigation"

import SignIn from "@/components/ui/sign-in-3"
import { getVerifiedServerSession, loadAccess } from "@/lib/auth/session"
import { homePath } from "@/lib/auth/types"

export const metadata: Metadata = {
  title: "Entrar — Capoeira Angola",
  description: "Acesse sua conta para acompanhar aulas, eventos e a roda.",
}

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ redirect?: string | string[] }>
}) {
  const session = await getVerifiedServerSession()

  if (session) {
    redirect(homePath({ role: session.role, permissions: (await loadAccess(session)).permissions }))
  }

  const params = await searchParams
  const redirectTo =
    typeof params.redirect === "string" ? params.redirect : undefined

  return <SignIn redirectTo={redirectTo} />
}
