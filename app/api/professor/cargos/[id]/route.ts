import { NextResponse, type NextRequest } from "next/server";

import { findGrantableRole, toAccessRoleResponse } from "@/lib/access-roles";
import { AREAS, isWithin, toPermissions } from "@/lib/auth/permissions";
import { forbidden, requireArea } from "@/lib/auth/session";
import { handleApiError, HttpError, parseJsonBody } from "@/lib/http";
import { prisma } from "@/lib/prisma";
import { accessRoleSchema } from "@/lib/validations/access-role";

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(request: NextRequest, { params }: RouteContext) {
  try {
    const access = await requireArea(request, "alunos", "editar");
    const { id } = await params;
    const existing = await findGrantableRole(access, id);
    const data = accessRoleSchema.parse(await parseJsonBody(request));
    if (
      !access.isProfessor &&
      (existing.id === access.accessRoleId || !isWithin(data.permissions, access.permissions))
    ) {
      throw forbidden();
    }

    const duplicate = await prisma.accessRole.findFirst({
      where: { professorId: access.ownerId, name: data.name, NOT: { id } },
    });
    if (duplicate) throw new HttpError(409, "ROLE_EXISTS", "Já existe um cargo com esse nome.");

    const before = toPermissions(existing.permissions);
    const changed = AREAS.some((area) => before[area] !== data.permissions[area]);
    const [role] = await prisma.$transaction([
      prisma.accessRole.update({ where: { id }, data }),
      // permissões novas derrubam as sessões antigas de quem tem o cargo
      prisma.user.updateMany({
        where: { accessRoleId: changed ? id : "" },
        data: { tokenVersion: { increment: 1 } },
      }),
    ]);
    return NextResponse.json({ role: toAccessRoleResponse(role) });
  } catch (error) {
    return handleApiError(error);
  }
}
