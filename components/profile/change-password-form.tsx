"use client";

import { useState, type FormEvent } from "react";
import { KeyRound, Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { apiFetch, readApiError } from "@/lib/api-client";
import { newPasswordSchema } from "@/lib/validations/auth";

export default function ChangePasswordForm() {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setSuccess(null);

    const passwordCheck = newPasswordSchema.safeParse(newPassword);
    if (!passwordCheck.success) {
      setError(passwordCheck.error.issues[0].message);
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("A confirmação da nova senha não confere.");
      return;
    }

    setSaving(true);

    try {
      const response = await apiFetch("/api/auth/password", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });

      if (!response.ok) {
        setError(await readApiError(response, "Não foi possível alterar a senha."));
        return;
      }

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setSuccess("Senha alterada com sucesso.");
    } catch {
      setError("Falha de conexão. Tente novamente.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="rounded-2xl border border-white/10 bg-[#121214] p-6">
      <div className="mb-6 flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-amber-500/30 bg-amber-500/10 text-amber-400">
          <KeyRound className="h-4 w-4" />
        </div>
        <div>
          <h2 className="text-lg font-semibold text-stone-100">Alterar senha</h2>
          <p className="mt-1 text-sm text-stone-500">
            Ao trocar a senha, as outras sessões abertas perdem o acesso no
            próximo refresh.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-3">
        <div className="grid gap-2">
          <Label htmlFor="current-password" className="text-stone-300">
            Senha atual
          </Label>
          <Input
            id="current-password"
            type="password"
            required
            autoComplete="current-password"
            value={currentPassword}
            onChange={(event) => setCurrentPassword(event.target.value)}
            className="h-10 border-white/10 bg-white/[0.04] text-stone-200 focus-visible:ring-amber-500/40"
          />
        </div>

        <div className="grid gap-2">
          <Label htmlFor="new-password" className="text-stone-300">
            Nova senha
          </Label>
          <Input
            id="new-password"
            type="password"
            required
            minLength={8}
            maxLength={72}
            autoComplete="new-password"
            value={newPassword}
            onChange={(event) => setNewPassword(event.target.value)}
            className="h-10 border-white/10 bg-white/[0.04] text-stone-200 focus-visible:ring-amber-500/40"
          />
        </div>

        <div className="grid gap-2">
          <Label htmlFor="confirm-password" className="text-stone-300">
            Confirmar nova senha
          </Label>
          <Input
            id="confirm-password"
            type="password"
            required
            minLength={8}
            maxLength={72}
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            className="h-10 border-white/10 bg-white/[0.04] text-stone-200 focus-visible:ring-amber-500/40"
          />
        </div>

        {error && (
          <p
            role="alert"
            className="rounded-lg border border-red-500/20 bg-red-500/10 px-3 py-2 text-sm text-red-300 sm:col-span-3"
          >
            {error}
          </p>
        )}

        {success && (
          <p
            role="status"
            className="rounded-lg border border-emerald-500/20 bg-emerald-500/10 px-3 py-2 text-sm text-emerald-300 sm:col-span-3"
          >
            {success}
          </p>
        )}

        <div className="sm:col-span-3">
          <Button
            type="submit"
            disabled={saving}
            className="gap-2 bg-amber-500 font-semibold text-zinc-900 hover:bg-amber-400"
          >
            {saving && <Loader2 className="h-4 w-4 animate-spin" />}
            {saving ? "Salvando..." : "Salvar nova senha"}
          </Button>
        </div>
      </form>
    </div>
  );
}
