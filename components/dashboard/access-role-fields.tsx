"use client"

import { AREA_LABELS, AREAS, can, LEVELS, type Level, type Permissions } from "@/lib/auth/permissions"

export interface AccessRoleDraft {
  /** Sem id, é um cargo novo. */
  id?: string
  name: string
  permissions: Permissions
}

const LEVEL_LABELS: Record<Level, string> = { nenhum: "Nenhum", ver: "Ver", editar: "Editar" }

/** Nome e nível por área. `limit` são as permissões de quem está concedendo. */
export default function AccessRoleFields({ draft, limit, onChange }: { draft: AccessRoleDraft; limit: Permissions; onChange: (draft: AccessRoleDraft) => void }) {
  return (
    <fieldset className="grid min-w-0 gap-2 rounded-xl p-3 sm:col-span-2" style={{ border: "1px solid var(--cp-border)" }}>
      <legend className="px-1 text-[12.5px] font-semibold">{draft.id ? "Editar cargo" : "Novo cargo"}</legend>
      <label className="grid gap-1.5 text-[12.5px] font-medium" style={{ color: "var(--cp-muted)" }}>
        Nome do cargo
        <input className="cp-input" value={draft.name} onChange={(e) => onChange({ ...draft, name: e.target.value })} maxLength={40} placeholder="Monitor" required />
      </label>
      {AREAS.map((area) => (
        <label key={area} className="flex items-center justify-between gap-3 text-[13px]">
          {AREA_LABELS[area]}
          <select
            className="cp-input max-w-[160px]"
            value={draft.permissions[area]}
            onChange={(e) => onChange({ ...draft, permissions: { ...draft.permissions, [area]: e.target.value as Level } })}
          >
            {LEVELS.map((level) => (
              <option key={level} value={level} disabled={level !== "nenhum" && !can(limit, area, level)}>{LEVEL_LABELS[level]}</option>
            ))}
          </select>
        </label>
      ))}
      {draft.id && <p className="text-[12px]" style={{ color: "var(--cp-faint)" }}>A mudança vale para todos que têm este cargo, que precisarão entrar de novo.</p>}
    </fieldset>
  )
}
