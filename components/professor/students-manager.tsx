"use client";

import { useMemo, useState, type FormEvent } from "react";
import {
  Loader2,
  Pencil,
  Plus,
  Search,
  UserCheck,
  UserX,
  Users,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { apiFetch, readApiError } from "@/lib/api-client";
import type { PublicUser } from "@/lib/auth/types";

interface StudentsManagerProps {
  initialStudents: PublicUser[];
}

interface StudentFormState {
  name: string;
  email: string;
  password: string;
  active: boolean;
}

const EMPTY_FORM: StudentFormState = {
  name: "",
  email: "",
  password: "",
  active: true,
};

function sortByName(list: PublicUser[]): PublicUser[] {
  return [...list].sort((a, b) =>
    a.name.localeCompare(b.name, "pt-BR", { sensitivity: "base" }),
  );
}

function getInitial(name: string): string {
  return name.trim().charAt(0).toUpperCase() || "?";
}

export default function StudentsManager({ initialStudents }: StudentsManagerProps) {
  const [students, setStudents] = useState<PublicUser[]>(() =>
    sortByName(initialStudents),
  );
  const [search, setSearch] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<PublicUser | null>(null);
  const [form, setForm] = useState<StudentFormState>(EMPTY_FORM);
  const [dialogError, setDialogError] = useState<string | null>(null);
  const [pageError, setPageError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return students;

    return students.filter((student) =>
      `${student.name} ${student.email}`.toLowerCase().includes(query),
    );
  }, [students, search]);

  const activeCount = students.filter((student) => student.active).length;

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setDialogError(null);
    setDialogOpen(true);
  };

  const openEdit = (student: PublicUser) => {
    setEditing(student);
    setForm({
      name: student.name,
      email: student.email,
      password: "",
      active: student.active,
    });
    setDialogError(null);
    setDialogOpen(true);
  };

  const handleDialogChange = (open: boolean) => {
    setDialogOpen(open);
    if (!open) {
      setEditing(null);
      setDialogError(null);
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setDialogError(null);
    setSaving(true);

    try {
      const url = editing
        ? `/api/professor/alunos/${editing.id}`
        : "/api/professor/alunos";
      const method = editing ? "PATCH" : "POST";

      const payload = editing
        ? {
            name: form.name.trim(),
            email: form.email.trim(),
            active: form.active,
            ...(form.password ? { password: form.password } : {}),
          }
        : {
            name: form.name.trim(),
            email: form.email.trim(),
            password: form.password,
          };

      const response = await apiFetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        setDialogError(
          await readApiError(response, "Não foi possível salvar o aluno."),
        );
        return;
      }

      const data = (await response.json()) as { student: PublicUser };
      const saved = data.student;

      setStudents((previous) =>
        sortByName(
          editing
            ? previous.map((student) =>
                student.id === saved.id ? saved : student,
              )
            : [...previous, saved],
        ),
      );
      setDialogOpen(false);
      setEditing(null);
    } catch {
      setDialogError("Falha de conexão. Tente novamente.");
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (student: PublicUser) => {
    setPageError(null);
    setBusyId(student.id);

    try {
      const response = student.active
        ? await apiFetch(`/api/professor/alunos/${student.id}`, {
            method: "DELETE",
          })
        : await apiFetch(`/api/professor/alunos/${student.id}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ active: true }),
          });

      if (!response.ok) {
        setPageError(
          await readApiError(response, "Não foi possível atualizar o aluno."),
        );
        return;
      }

      const data = (await response.json()) as { student: PublicUser };
      const updated = data.student;

      setStudents((previous) =>
        previous.map((item) => (item.id === updated.id ? updated : item)),
      );
    } catch {
      setPageError("Falha de conexão. Tente novamente.");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-sm">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-500" />
          <Input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Buscar por nome ou e-mail..."
            className="h-10 border-white/10 bg-white/[0.04] pl-9 text-stone-200 placeholder:text-stone-600 focus-visible:ring-amber-500/30"
          />
        </div>

        <Button
          type="button"
          onClick={openCreate}
          className="h-10 gap-2 bg-amber-500 font-semibold text-zinc-900 hover:bg-amber-400"
        >
          <Plus className="h-4 w-4" /> Novo aluno
        </Button>
      </div>

      <p className="text-xs text-stone-500">
        {students.length} aluno{students.length !== 1 ? "s" : ""} cadastrado
        {students.length !== 1 ? "s" : ""} • {activeCount} ativo
        {activeCount !== 1 ? "s" : ""}
      </p>

      {pageError && (
        <p
          role="alert"
          className="rounded-lg border border-red-500/20 bg-red-500/10 px-3 py-2 text-sm text-red-300"
        >
          {pageError}
        </p>
      )}

      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-white/10 bg-[#121214] px-6 py-14 text-center">
          <Users className="h-9 w-9 text-stone-600" />
          <div>
            <p className="text-sm font-medium text-stone-300">
              {students.length === 0
                ? "Nenhum aluno cadastrado"
                : "Nenhum aluno encontrado"}
            </p>
            <p className="mt-1 text-xs text-stone-500">
              {students.length === 0
                ? "Crie o primeiro aluno para liberar o acesso à agenda."
                : "Tente ajustar o termo de busca."}
            </p>
          </div>
          {students.length === 0 && (
            <Button
              type="button"
              onClick={openCreate}
              className="mt-2 gap-2 bg-amber-500 font-semibold text-zinc-900 hover:bg-amber-400"
            >
              <Plus className="h-4 w-4" /> Cadastrar aluno
            </Button>
          )}
        </div>
      ) : (
        <ul className="flex flex-col gap-3">
          {filtered.map((student) => {
            const isBusy = busyId === student.id;

            return (
              <li
                key={student.id}
                className="flex flex-col gap-4 rounded-xl border border-white/10 bg-[#121214] p-4 transition-colors hover:border-white/20 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border text-sm font-semibold ${
                      student.active
                        ? "border-amber-500/30 bg-amber-500/10 text-amber-300"
                        : "border-stone-700 bg-white/[0.03] text-stone-500"
                    }`}
                    aria-hidden
                  >
                    {getInitial(student.name)}
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="truncate text-sm font-medium text-stone-100">
                        {student.name}
                      </p>
                      <span
                        className={`rounded-full border px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider ${
                          student.active
                            ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-300"
                            : "border-stone-700 bg-white/[0.03] text-stone-500"
                        }`}
                      >
                        {student.active ? "Ativo" : "Inativo"}
                      </span>
                    </div>
                    <p className="mt-0.5 truncate text-xs text-stone-500">
                      {student.email}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => openEdit(student)}
                    disabled={isBusy}
                    className="gap-1.5 border-white/10 bg-white/[0.04] text-stone-300 hover:bg-white/10 hover:text-stone-100"
                  >
                    <Pencil className="h-3.5 w-3.5" /> Editar
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => void handleToggleActive(student)}
                    disabled={isBusy}
                    className={`gap-1.5 ${
                      student.active
                        ? "border-red-500/20 bg-red-500/10 text-red-300 hover:bg-red-500/20 hover:text-red-200"
                        : "border-emerald-500/20 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20 hover:text-emerald-200"
                    }`}
                  >
                    {isBusy ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : student.active ? (
                      <UserX className="h-3.5 w-3.5" />
                    ) : (
                      <UserCheck className="h-3.5 w-3.5" />
                    )}
                    {student.active ? "Desativar" : "Reativar"}
                  </Button>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <Dialog open={dialogOpen} onOpenChange={handleDialogChange}>
        <DialogContent className="max-h-[90vh] overflow-y-auto border-white/10 bg-[#1a1a1d] text-stone-200 sm:max-w-[480px]">
          <DialogHeader>
            <DialogTitle className="text-stone-100">
              {editing ? "Editar aluno" : "Novo aluno"}
            </DialogTitle>
            <DialogDescription className="text-stone-500">
              {editing
                ? "Atualize os dados do aluno, redefina a senha ou altere o status do acesso."
                : "O aluno usará o e-mail e a senha inicial informados para entrar."}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4 py-2">
            <div className="grid gap-2">
              <Label htmlFor="student-name" className="text-stone-300">
                Nome
              </Label>
              <Input
                id="student-name"
                required
                minLength={2}
                maxLength={120}
                value={form.name}
                onChange={(event) =>
                  setForm((previous) => ({
                    ...previous,
                    name: event.target.value,
                  }))
                }
                placeholder="Ex: Maria Silva"
                className="border-white/10 bg-white/[0.04] text-stone-200 placeholder:text-stone-600 focus-visible:ring-amber-500/40"
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="student-email" className="text-stone-300">
                E-mail
              </Label>
              <Input
                id="student-email"
                type="email"
                required
                value={form.email}
                onChange={(event) =>
                  setForm((previous) => ({
                    ...previous,
                    email: event.target.value,
                  }))
                }
                placeholder="aluno@exemplo.com"
                className="border-white/10 bg-white/[0.04] text-stone-200 placeholder:text-stone-600 focus-visible:ring-amber-500/40"
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="student-password" className="text-stone-300">
                {editing ? "Nova senha (opcional)" : "Senha inicial"}
              </Label>
              <Input
                id="student-password"
                type="password"
                required={!editing}
                minLength={8}
                maxLength={72}
                autoComplete="new-password"
                value={form.password}
                onChange={(event) =>
                  setForm((previous) => ({
                    ...previous,
                    password: event.target.value,
                  }))
                }
                placeholder={
                  editing
                    ? "Deixe em branco para manter a senha atual"
                    : "Mínimo de 8 caracteres"
                }
                className="border-white/10 bg-white/[0.04] text-stone-200 placeholder:text-stone-600 focus-visible:ring-amber-500/40"
              />
              {editing && (
                <p className="text-xs text-stone-500">
                  Ao redefinir a senha, as sessões ativas deste aluno são encerradas.
                </p>
              )}
            </div>

            {editing && (
              <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2.5 text-sm text-stone-300">
                <input
                  type="checkbox"
                  checked={form.active}
                  onChange={(event) =>
                    setForm((previous) => ({
                      ...previous,
                      active: event.target.checked,
                    }))
                  }
                  className="h-4 w-4 accent-amber-500"
                />
                Aluno ativo (pode fazer login)
              </label>
            )}

            {dialogError && (
              <p
                role="alert"
                className="rounded-lg border border-red-500/20 bg-red-500/10 px-3 py-2 text-sm text-red-300"
              >
                {dialogError}
              </p>
            )}

            <DialogFooter className="gap-2 sm:gap-0">
              <Button
                type="button"
                variant="outline"
                onClick={() => handleDialogChange(false)}
                disabled={saving}
                className="border-white/10 bg-white/[0.04] text-stone-300 hover:bg-white/10 hover:text-stone-100"
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                disabled={saving}
                className="gap-2 bg-amber-500 font-semibold text-zinc-900 hover:bg-amber-400"
              >
                {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                {editing ? "Salvar alterações" : "Criar aluno"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
