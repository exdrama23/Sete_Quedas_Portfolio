// Sem dependências de servidor: usado pelas rotas, pelo proxy e pelo painel.
export const AREAS = ["calendario", "eventos", "galeria", "alunos", "landing", "musicas"] as const;
export const LEVELS = ["nenhum", "ver", "editar"] as const;

export type Area = (typeof AREAS)[number];
export type Level = (typeof LEVELS)[number];
export type Permissions = Record<Area, Level>;

export const AREA_LABELS: Record<Area, string> = {
  calendario: "Calendário",
  eventos: "Eventos",
  galeria: "Galeria",
  alunos: "Alunos",
  landing: "Landing page",
  musicas: "Músicas",
};

/** Lê o JSON do banco (ou de um formulário): o que não for reconhecido vira "nenhum". */
export function toPermissions(value: unknown): Permissions {
  const source = (value ?? {}) as Record<string, unknown>;
  return Object.fromEntries(
    AREAS.map((area) => [area, LEVELS.find((level) => level === source[area]) ?? "nenhum"]),
  ) as Permissions;
}

export const ALL_PERMISSIONS = toPermissions(
  Object.fromEntries(AREAS.map((area) => [area, "editar"])),
);

const rank = (level: Level) => LEVELS.indexOf(level);

export function can(
  permissions: Permissions | null | undefined,
  area: Area,
  level: Exclude<Level, "nenhum">,
): boolean {
  return rank(permissions?.[area] ?? "nenhum") >= rank(level);
}

/** `permissions` não passa de `limit` em nenhuma área. */
export function isWithin(permissions: Permissions, limit: Permissions): boolean {
  return AREAS.every((area) => rank(permissions[area]) <= rank(limit[area]));
}

export function hasAnyArea(permissions: Permissions | null | undefined): boolean {
  return AREAS.some((area) => can(permissions, area, "ver"));
}
