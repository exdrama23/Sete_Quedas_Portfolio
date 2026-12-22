"use client"

import { useId, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { EyeIcon, EyeOffIcon, StarIcon, UserIcon } from "lucide-react"

import { AvatarPhoto } from "@/components/ui/sign-in-3-utils/avatar"
import { Button } from "@/components/ui/sign-in-3-utils/button"
import { Checkbox } from "@/components/ui/sign-in-3-utils/checkbox"
import {
  Field,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/sign-in-3-utils/field"
import { Input } from "@/components/ui/sign-in-3-utils/input"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/sign-in-3-utils/input-group"
import { useAuth } from "@/components/providers/AuthProvider"
import { ROLE_HOME, type PublicUser } from "@/lib/auth/types"
import { FancyButton } from "@/components/ui/fancy-button"
import { Icons } from "@/components/ui/sign-in-3-utils/icons"

type SocialProvider = {
  label: string
  icon: React.ComponentType<React.HTMLAttributes<SVGElement>>
}

const providers: SocialProvider[] = [
  { label: "Google", icon: Icons.Google },
  { label: "Apple", icon: Icons.Apple },
  { label: "GitHub", icon: Icons.GitHub },
]

export function SignIn({ redirectTo }: { redirectTo?: string }) {
  const id = useId()
  const router = useRouter()
  const { setUser } = useAuth()
  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)
    setSubmitting(true)
    const form = new FormData(event.currentTarget)

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: form.get("email"),
          password: form.get("password"),
        }),
      })
      const data = (await response.json().catch(() => null)) as
        | { user?: PublicUser; error?: { message?: string } }
        | null

      if (!response.ok || !data?.user) {
        setError(data?.error?.message ?? "Não foi possível entrar.")
        return
      }

      setUser(data.user)
      const safe =
        redirectTo?.startsWith("/") &&
        !redirectTo.startsWith("//") &&
        !redirectTo.includes("\\")
      router.replace(safe ? redirectTo! : ROLE_HOME[data.user.role])
      router.refresh()
    } catch {
      setError("Falha de conexão. Tente novamente.")
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main
      aria-label="Entrar"
      className="grid min-h-svh w-full grid-cols-1 bg-background text-foreground motion-reduce:**:animate-none motion-reduce:**:transition-none lg:grid-cols-2 lg:p-2"
    >
      <section className="flex flex-col items-center justify-center px-6 py-10">
        <div className="flex w-full max-w-sm flex-col items-center gap-8">
          <div className="flex flex-col items-center gap-4">
            <div className="relative flex size-14 items-center justify-center">
              <div className="absolute inset-0 scale-125 rounded-full bg-primary/10 [mask-image:linear-gradient(to_bottom,black_20%,transparent_100%)]" />
              <div className="relative z-10 flex size-14 items-center justify-center rounded-full bg-card ring-1 ring-inset ring-primary/10">
                <UserIcon aria-hidden="true" className="size-6 text-primary" />
              </div>
            </div>
            <div className="text-center">
              <h1 className="text-xl font-semibold tracking-tight text-balance sm:text-2xl">
                Entre na sua conta
              </h1>
              <p className="text-base text-muted-foreground">
                Informe seus dados para acessar.
              </p>
            </div>
          </div>

          <div className="flex w-full flex-col gap-6">
            <form onSubmit={handleSubmit} noValidate>
              <FieldGroup className="gap-3">
                <Field className="gap-1">
                  <FieldLabel htmlFor={`${id}-email`}>E-mail</FieldLabel>
                  <Input
                    id={`${id}-email`}
                    name="email"
                    type="email"
                    autoComplete="email"
                    placeholder="voce@exemplo.com"
                    className="h-10 bg-transparent"
                  />
                </Field>

                <Field className="gap-1">
                  <div className="flex items-center justify-between">
                    <FieldLabel htmlFor={`${id}-password`}>Senha</FieldLabel>
                    <Button
                      variant="link"
                      className="h-auto p-0"
                      asChild
                    >
                      <Link href="/reset-password">Esqueceu a senha?</Link>
                    </Button>
                  </div>
                  <InputGroup className="h-10 bg-transparent">
                    <InputGroupInput
                      id={`${id}-password`}
                      name="password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="current-password"
                      placeholder="••••••••••"
                      className="h-10 bg-transparent pr-9"
                    />
                    <InputGroupAddon align="inline-end">
                      <InputGroupButton
                        size="icon-xs"
                        type="button"
                        onClick={() => setShowPassword((show) => !show)}
                        aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
                      >
                        {showPassword ? (
                          <EyeOffIcon aria-hidden="true" />
                        ) : (
                          <EyeIcon aria-hidden="true" />
                        )}
                      </InputGroupButton>
                    </InputGroupAddon>
                  </InputGroup>
                </Field>

                <div className="flex items-center gap-1.5">
                  <Checkbox id={`${id}-remember`} name="remember" />
                  <FieldLabel htmlFor={`${id}-remember`} className="text-sm">
                    Manter conectado
                  </FieldLabel>
                </div>

                <FancyButton type="submit" size="lg" className="mt-1 w-full" disabled={submitting}>
                  {submitting ? "Entrando..." : "Entrar"}
                </FancyButton>

                {error && (
                  <p role="alert" className="text-center text-xs text-destructive">
                    {error}
                  </p>
                )}
              </FieldGroup>
            </form>

            <div className="relative text-center text-xs text-muted-foreground uppercase before:absolute before:inset-x-0 before:top-1/2 before:h-px before:bg-border/50 before:content-['']">
              <span className="relative bg-background px-2">ou continue com</span>
            </div>

            <div className="flex flex-col gap-3 *:w-full *:[&>svg]:size-5">
              {providers.map(({ icon: Icon, label }) => (
                <Button key={label} type="button" variant="outline" size="lg">
                  <Icon aria-hidden="true" />
                  Continuar com {label}
                </Button>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-center gap-x-1 gap-y-0.5 text-sm text-muted-foreground">
              <span>Ainda não tem conta?</span>
              <Button variant="link" className="h-auto p-0" asChild>
                <Link href="/sign-up">Cadastre-se</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      <div className="relative flex flex-col justify-end overflow-hidden rounded-4xl bg-muted p-12 max-lg:hidden">
        <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-primary/25 via-primary/10 to-transparent" />
        <div className="relative flex flex-col gap-6">
          <div className="flex gap-0.5">
            {[1, 2, 3, 4, 5].map((rating) => (
              <StarIcon
                aria-hidden="true"
                key={rating}
                className="size-4 fill-primary text-primary"
              />
            ))}
          </div>
          <p className="text-lg leading-relaxed">
            &ldquo;A roda me ensinou que ninguém joga sozinho. Aqui encontrei{" "}
            <span className="font-medium text-primary">disciplina e comunidade</span>{" "}
            no mesmo lugar.&rdquo;
          </p>
          <div className="flex items-center gap-3">
            <AvatarPhoto
              className="size-10"
              src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=96&q=80"
              alt="Retrato de aluno"
              fallback="A"
            />
            <div>
              <p className="text-sm font-semibold">Aluno de Capoeira Angola</p>
              <p className="text-xs text-muted-foreground">Praticante há 3 anos</p>
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}

export default SignIn
