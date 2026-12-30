import { hasAnyArea, type Permissions } from "./permissions";

export type Role = "PROFESSOR" | "ALUNO";

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  role: Role;
  professorId: string | null;
}

export interface PublicUser extends SessionUser {
  active: boolean;
  createdAt: string;
  accessRoleId?: string | null;
  accessRoleName?: string | null;
  /** Só de quem tem cargo. */
  permissions?: Permissions | null;
}

export interface AuthTokenPayload extends SessionUser {
  tokenVersion: number;
}

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
  accessMaxAge: number;
  refreshMaxAge: number;
}

export const ROLE_HOME: Record<Role, string> = {
  PROFESSOR: "/dashboard",
  ALUNO: "/aluno",
};

export function homePath(user: { role: Role; permissions?: Permissions | null }): string {
  return hasAnyArea(user.permissions) ? "/dashboard" : ROLE_HOME[user.role];
}
