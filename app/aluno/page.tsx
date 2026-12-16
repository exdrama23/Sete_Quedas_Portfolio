import Link from "next/link";
import { CalendarDays, GraduationCap, Mail, UserRound } from "lucide-react";

import ChangePasswordForm from "@/components/profile/change-password-form";
import Navigation from "@/components/ui/Navigation";
import { requirePageUser } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";

export const metadata = {
  title: "Área do Aluno | Capoeira Sete Quedas",
};

export default async function AlunoPage() {
  const user = await requirePageUser(["ALUNO"]);

  const [professor, eventCount] = await Promise.all([
    user.professorId
      ? prisma.user.findUnique({
          where: { id: user.professorId },
          select: { name: true, email: true },
        })
      : Promise.resolve(null),
    user.professorId
      ? prisma.classEvent.count({ where: { professorId: user.professorId } })
      : Promise.resolve(0),
  ]);

  const firstName = user.name.split(" ")[0];

  return (
    <>
      <Navigation />
      <main className="relative min-h-dvh overflow-hidden bg-[#09090B] px-6 pb-20 pt-28 text-stone-200">
        <div
          className="pointer-events-none absolute right-1/4 top-0 h-[700px] w-[700px] rounded-full bg-amber-500/10 blur-[120px]"
          aria-hidden
        />
        <div
          className="pointer-events-none absolute bottom-0 left-0 h-[500px] w-[500px] rounded-full bg-orange-500/10 blur-[120px]"
          aria-hidden
        />

        <div className="relative z-10 mx-auto flex max-w-4xl flex-col gap-10">
          <header className="flex flex-col gap-3">
            <span className="text-xs font-medium uppercase tracking-[0.25em] text-amber-400/80">
              Área do Aluno
            </span>
            <h1 className="font-display text-4xl font-semibold tracking-tight text-stone-100 md:text-5xl">
              Olá, {firstName}
            </h1>
            <p className="max-w-2xl text-sm leading-relaxed text-stone-400">
              Acompanhe a agenda de aulas do seu professor e mantenha seus dados
              de acesso em dia.
            </p>
          </header>

          <section
            className="grid gap-4 sm:grid-cols-2"
            aria-label="Dados do aluno"
          >
            <div className="rounded-2xl border border-white/10 bg-[#121214] p-5">
              <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-stone-500">
                <UserRound className="h-4 w-4 text-amber-400" /> Seus dados
              </div>
              <p className="mt-3 text-lg font-medium text-stone-100">
                {user.name}
              </p>
              <p className="mt-1 flex items-center gap-2 text-sm text-stone-400">
                <Mail className="h-3.5 w-3.5 text-stone-500" /> {user.email}
              </p>
              <p className="mt-3 text-xs leading-relaxed text-stone-500">
                Seu cadastro é gerenciado pelo professor. Fale com ele caso
                precise alterar nome, e-mail ou reativar o acesso.
              </p>
            </div>

            <div className="flex flex-col rounded-2xl border border-white/10 bg-[#121214] p-5">
              <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-stone-500">
                <GraduationCap className="h-4 w-4 text-amber-400" /> Seu professor
              </div>
              <p className="mt-3 text-lg font-medium text-stone-100">
                {professor?.name ?? "Professor não vinculado"}
              </p>
              <p className="mt-1 text-sm text-stone-400">
                {professor?.email ?? "Procure o professor para regularizar seu acesso."}
              </p>
              <p className="mt-3 text-xs text-stone-500">
                {eventCount} aula{eventCount !== 1 ? "s" : ""} na agenda do grupo.
              </p>
            </div>
          </section>

          <section className="rounded-2xl border border-amber-500/20 bg-amber-500/10 p-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-amber-500/30 bg-amber-500/10 text-amber-300">
                  <CalendarDays className="h-4 w-4" />
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-amber-50">
                    Agenda de aulas
                  </h2>
                  <p className="mt-1 text-sm text-amber-100/70">
                    Veja dias, horários, categorias e cordas das próximas aulas.
                  </p>
                </div>
              </div>
              <Link
                href="/calendario"
                className="inline-flex h-10 shrink-0 items-center justify-center rounded-full bg-amber-500 px-6 text-sm font-semibold text-zinc-900 transition-colors hover:bg-amber-400"
              >
                Ver agenda
              </Link>
            </div>
          </section>

          <section aria-labelledby="security-heading">
            <h2 id="security-heading" className="sr-only">
              Segurança
            </h2>
            <ChangePasswordForm />
          </section>
        </div>
      </main>
    </>
  );
}
