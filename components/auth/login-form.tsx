"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { KeyRound, Loader2, LogIn } from "lucide-react";

import { useAuth } from "@/components/providers/AuthProvider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ROLE_HOME, type PublicUser } from "@/lib/auth/types";

interface LoginFormProps {
  redirectTo?: string;
}

function getSafeRedirect(redirectTo: string | undefined, fallback: string) {
  if (
    redirectTo &&
    redirectTo.startsWith("/") &&
    !redirectTo.startsWith("//") &&
    !redirectTo.includes("\\")
  ) {
    return redirectTo;
  }
  return fallback;
}

export default function LoginForm({ redirectTo }: LoginFormProps) {
  const router = useRouter();
  const { setUser } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = (await response.json().catch(() => null)) as
        | { user?: PublicUser; error?: { message?: string } }
        | null;

      if (!response.ok || !data?.user) {
        setError(data?.error?.message ?? "Não foi possível entrar.");
        return;
      }

      setUser(data.user);
      const roleHome = ROLE_HOME[data.user.role];
      router.replace(getSafeRedirect(redirectTo, roleHome));
      router.refresh();
    } catch {
      setError("Falha de conexão. Tente novamente.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#121214] p-8 shadow-2xl shadow-black/50">
      <div className="mb-8 flex flex-col items-center text-center">
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-amber-500/30 bg-amber-500/10 text-amber-400">
          <KeyRound className="h-5 w-5" />
        </div>
        <h1 className="font-display text-3xl font-semibold tracking-tight text-stone-100">
          Entrar na área
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-stone-400">
          Professores gerenciam alunos e a agenda. Alunos acompanham as aulas
          do seu professor.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        <div className="grid gap-2">
          <Label htmlFor="email" className="text-stone-300">
            E-mail
          </Label>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="voce@exemplo.com"
            className="h-11 border-white/10 bg-white/[0.04] text-stone-100 placeholder:text-stone-600 focus-visible:ring-amber-500/40"
          />
        </div>

        <div className="grid gap-2">
          <Label htmlFor="password" className="text-stone-300">
            Senha
          </Label>
          <Input
            id="password"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Sua senha"
            className="h-11 border-white/10 bg-white/[0.04] text-stone-100 placeholder:text-stone-600 focus-visible:ring-amber-500/40"
          />
        </div>

        {error && (
          <p
            role="alert"
            className="rounded-lg border border-red-500/20 bg-red-500/10 px-3 py-2 text-sm text-red-300"
          >
            {error}
          </p>
        )}

        <Button
          type="submit"
          disabled={submitting}
          className="h-11 gap-2 bg-amber-500 font-semibold text-zinc-900 hover:bg-amber-400"
        >
          {submitting ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <LogIn className="h-4 w-4" />
          )}
          {submitting ? "Entrando..." : "Entrar"}
        </Button>
      </form>

      <p className="mt-6 text-center text-xs leading-relaxed text-stone-500">
        Alunos sem acesso devem procurar o professor para realizar o cadastro.{" "}
        <Link href="/" className="text-amber-400 hover:text-amber-300">
          Voltar ao site
        </Link>
      </p>
    </div>
  );
}
