import Link from "next/link";
import { CalendarDays, UserCheck, Users } from "lucide-react";

import ChangePasswordForm from "@/components/profile/change-password-form";
import StudentsManager from "@/components/professor/students-manager";
import Navigation from "@/components/ui/Navigation";
import { requirePageUser } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";
import { toPublicUser } from "@/lib/serializers";

export const metadata = {
  title: "Painel do Professor | Capoeira Sete Quedas",
};

export default async function ProfessorPage() {
  const user = await requirePageUser(["PROFESSOR"]);

  const students = await prisma.user.findMany({
    where: { professorId: user.id, role: "ALUNO" },
    orderBy: { name: "asc" },
  });

  const initialStudents = students.map(toPublicUser);
  const activeCount = initialStudents.filter((student) => student.active).length;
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

        <div className="relative z-10 mx-auto flex max-w-6xl flex-col gap-10">
          <header className="flex flex-col gap-3">
            <span className="text-xs font-medium uppercase tracking-[0.25em] text-amber-400/80">
              Painel do Professor
            </span>
            <h1 className="font-display text-4xl font-semibold tracking-tight text-stone-100 md:text-5xl">
              Olá, {firstName}
            </h1>
            <p className="max-w-2xl text-sm leading-relaxed text-stone-400">
              Cadastre e gerencie os alunos do seu grupo. A agenda de aulas é
              compartilhada com os alunos ativos e pode ser editada na página de
              calendário.
            </p>
          </header>

          <section className="grid gap-4 sm:grid-cols-3" aria-label="Resumo">
            <div className="rounded-2xl border border-white/10 bg-[#121214] p-5">
              <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-stone-500">
                <Users className="h-4 w-4 text-amber-400" /> Alunos
              </div>
              <p className="mt-3 text-3xl font-semibold text-stone-100">
                {initialStudents.length}
              </p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-[#121214] p-5">
              <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-stone-500">
                <UserCheck className="h-4 w-4 text-emerald-400" /> Ativos
              </div>
              <p className="mt-3 text-3xl font-semibold text-stone-100">
                {activeCount}
              </p>
            </div>

            <Link
              href="/calendario"
              className="group flex flex-col justify-between rounded-2xl border border-amber-500/20 bg-amber-500/10 p-5 transition-colors hover:border-amber-500/40 hover:bg-amber-500/15"
            >
              <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-amber-300/80">
                <CalendarDays className="h-4 w-4" /> Agenda de aulas
              </div>
              <div className="mt-3 flex items-center justify-between gap-3">
                <span className="text-sm font-medium text-amber-100">
                  Gerenciar calendário
                </span>
                <span className="text-amber-400 transition-transform group-hover:translate-x-1">
                  →
                </span>
              </div>
            </Link>
          </section>

          <section className="flex flex-col gap-4" aria-labelledby="students-heading">
            <div>
              <h2
                id="students-heading"
                className="font-display text-2xl font-semibold tracking-tight text-stone-100"
              >
                Alunos
              </h2>
              <p className="mt-1 text-sm text-stone-500">
                Alunos são cadastrados por você e entram com e-mail e senha.
              </p>
            </div>
            <StudentsManager initialStudents={initialStudents} />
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
