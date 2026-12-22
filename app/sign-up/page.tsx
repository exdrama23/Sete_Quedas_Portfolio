import type { Metadata } from "next"
import Link from "next/link"

import { Button } from "@/components/ui/button"

export const metadata: Metadata = {
  title: "Criar conta — Capoeira Angola",
  description: "Página de cadastro (em construção).",
}

export default function SignUpPage() {
  return (
    <main className="flex min-h-svh flex-col items-center justify-center gap-4 px-6 text-center">
      <h1 className="text-2xl font-semibold tracking-tight">Cadastro em breve</h1>
      <p className="max-w-sm text-sm text-muted-foreground">
        A criação de conta ainda não está disponível. Em breve você poderá se
        juntar à roda.
      </p>
      <Button asChild variant="outline">
        <Link href="/login">Voltar para o login</Link>
      </Button>
    </main>
  )
}
