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
  PROFESSOR: "/professor",
  ALUNO: "/aluno",
};
