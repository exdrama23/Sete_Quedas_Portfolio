import type { Metadata } from "next"
import Link from "next/link"

import { Button } from "@/components/ui/button"

export const metadata: Metadata = {
  title: "Recuperar senha — Capoeira Angola",
  description: "Página de recuperação de senha (em construção).",
}

export default function ResetPasswordPage() {
  return (
    <main className="flex min-h-svh flex-col items-center justify-center gap-4 px-6 text-center">
      <h1 className="text-2xl font-semibold tracking-tight">
        Recuperação de senha em breve
      </h1>
      <p className="max-w-sm text-sm text-muted-foreground">
        A redefinição de senha ainda não está disponível. Fale com o contramestre
        para mais informações.
      </p>
      <Button asChild variant="outline">
        <Link href="/login">Voltar para o login</Link>
      </Button>
    </main>
  )
}
