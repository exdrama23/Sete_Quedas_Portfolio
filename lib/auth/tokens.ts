import { SignJWT, jwtVerify } from "jose";

import type { AuthTokenPayload, Role, TokenPair } from "./types";

const ISSUER = "capoeira-sete-quedas";
const ACCESS_AUDIENCE = "sq-api";
const REFRESH_AUDIENCE = "sq-refresh";

function parseTtl(value: string | undefined, fallback: number): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? Math.floor(parsed) : fallback;
}

export const ACCESS_TOKEN_MAX_AGE = parseTtl(
  process.env.JWT_ACCESS_TTL_SECONDS,
  60 * 15,
);

export const REFRESH_TOKEN_MAX_AGE = parseTtl(
  process.env.JWT_REFRESH_TTL_SECONDS,
  60 * 60 * 24 * 7,
);

function getSecret(kind: "access" | "refresh"): Uint8Array {
  const raw =
    kind === "access"
      ? process.env.JWT_ACCESS_SECRET
      : process.env.JWT_REFRESH_SECRET;

  if (!raw || raw.length < 32) {
    throw new Error(
      `${kind === "access" ? "JWT_ACCESS_SECRET" : "JWT_REFRESH_SECRET"} deve ter ao menos 32 caracteres.`,
    );
  }

  return new TextEncoder().encode(raw);
}

async function signToken(
  user: AuthTokenPayload,
  kind: "access" | "refresh",
  maxAge: number,
): Promise<string> {
  return new SignJWT({
    role: user.role,
    email: user.email,
    name: user.name,
    professorId: user.professorId,
    tokenVersion: user.tokenVersion,
    type: kind,
  })
    .setProtectedHeader({ alg: "HS256", typ: "JWT" })
    .setIssuer(ISSUER)
    .setAudience(kind === "access" ? ACCESS_AUDIENCE : REFRESH_AUDIENCE)
    .setSubject(user.id)
    .setIssuedAt()
    .setExpirationTime(Math.floor(Date.now() / 1000) + maxAge)
    .sign(getSecret(kind));
}

async function verifyToken(
  token: string,
  kind: "access" | "refresh",
): Promise<AuthTokenPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getSecret(kind), {
      issuer: ISSUER,
      audience: kind === "access" ? ACCESS_AUDIENCE : REFRESH_AUDIENCE,
      algorithms: ["HS256"],
    });

    if (
      payload.type !== kind ||
      typeof payload.sub !== "string" ||
      typeof payload.email !== "string" ||
      typeof payload.name !== "string" ||
      (payload.role !== "PROFESSOR" && payload.role !== "ALUNO")
    ) {
      return null;
    }

    return {
      id: payload.sub,
      email: payload.email,
      name: payload.name,
      role: payload.role as Role,
      professorId:
        typeof payload.professorId === "string" ? payload.professorId : null,
      tokenVersion:
        typeof payload.tokenVersion === "number" ? payload.tokenVersion : 0,
    };
  } catch {
    return null;
  }
}

export function verifyAccessToken(token: string) {
  return verifyToken(token, "access");
}

export function verifyRefreshToken(token: string) {
  return verifyToken(token, "refresh");
}

export async function createTokenPair(
  user: AuthTokenPayload,
): Promise<TokenPair> {
  const [accessToken, refreshToken] = await Promise.all([
    signToken(user, "access", ACCESS_TOKEN_MAX_AGE),
    signToken(user, "refresh", REFRESH_TOKEN_MAX_AGE),
  ]);

  return {
    accessToken,
    refreshToken,
    accessMaxAge: ACCESS_TOKEN_MAX_AGE,
    refreshMaxAge: REFRESH_TOKEN_MAX_AGE,
  };
}
