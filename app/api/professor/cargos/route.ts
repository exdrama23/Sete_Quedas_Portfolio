import { NextResponse, type NextRequest } from "next/server";

import { toAccessRoleResponse } from "@/lib/access-roles";
import { isWithin } from "@/lib/auth/permissions";
import { forbidden, requireArea } from "@/lib/auth/session";
import { handleApiError, HttpError, parseJsonBody } from "@/lib/http";
import { prisma } from "@/lib/prisma";
import { accessRoleSchema } from "@/lib/validations/access-role";

export async function GET(request: NextRequest) {
  try {
    const { ownerId } = await requireArea(request, "alunos", "ver");
    const roles = await prisma.accessRole.findMany({
      where: { professorId: ownerId },
      orderBy: { name: "asc" },
    });
    return NextResponse.json({ roles: roles.map(toAccessRoleResponse) });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const access = await requireArea(request, "alunos", "editar");
    const data = accessRoleSchema.parse(await parseJsonBody(request));
    if (!isWithin(data.permissions, access.permissions)) throw forbidden();

    if (await prisma.accessRole.findFirst({ where: { professorId: access.ownerId, name: data.name } })) {
      throw new HttpError(409, "ROLE_EXISTS", "Já existe um cargo com esse nome.");
    }

    const role = await prisma.accessRole.create({
      data: { ...data, professorId: access.ownerId },
    });
    return NextResponse.json({ role: toAccessRoleResponse(role) }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
