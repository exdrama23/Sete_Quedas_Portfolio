import { isWithin, toPermissions } from "@/lib/auth/permissions";
import { forbidden, type Access } from "@/lib/auth/session";
import { HttpError } from "@/lib/http";
import { prisma } from "@/lib/prisma";

export function toAccessRoleResponse(role: { id: string; name: string; permissions: unknown }) {
  return { id: role.id, name: role.name, permissions: toPermissions(role.permissions) };
}

/** Cargo do escopo do solicitante que não passa das permissões dele. */
export async function findGrantableRole(access: Access, id: string) {
  const role = await prisma.accessRole.findFirst({
    where: { id, professorId: access.ownerId },
  });
  if (!role) throw new HttpError(404, "ROLE_NOT_FOUND", "Cargo não encontrado.");
  if (!isWithin(toPermissions(role.permissions), access.permissions)) throw forbidden();
  return role;
}

/** Fora o professor, ninguém mexe na própria conta nem em quem pode mais que si. */
export function assertManageableUser(
  access: Access,
  target: { id: string; accessRole: { permissions: unknown } | null },
): void {
  if (access.isProfessor) return;
  if (
    target.id === access.userId ||
    !isWithin(toPermissions(target.accessRole?.permissions), access.permissions)
  ) {
    throw forbidden();
  }
}
