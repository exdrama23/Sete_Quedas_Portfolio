import { NextResponse, type NextRequest } from "next/server";

import { findGrantableRole } from "@/lib/access-roles";
import { hashPassword } from "@/lib/auth/password";
import { requireArea } from "@/lib/auth/session";
import { handleApiError, parseJsonBody } from "@/lib/http";
import { prisma } from "@/lib/prisma";
import { toPublicUser } from "@/lib/serializers";
import { createStudentSchema } from "@/lib/validations/student";

export async function GET(request: NextRequest) {
  try {
    const { ownerId } = await requireArea(request, "alunos", "ver");

    const students = await prisma.user.findMany({
      where: { professorId: ownerId, role: "ALUNO" },
      include: { accessRole: true },
      orderBy: { name: "asc" },
    });

    return NextResponse.json({ students: students.map(toPublicUser) });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const access = await requireArea(request, "alunos", "editar");

    const data = createStudentSchema.parse(await parseJsonBody(request));
    if (data.accessRoleId) await findGrantableRole(access, data.accessRoleId);
    const passwordHash = await hashPassword(data.password);

    const student = await prisma.user.create({
      data: {
        name: data.name,
        email: data.email,
        passwordHash,
        role: "ALUNO",
        professorId: access.ownerId,
        accessRoleId: data.accessRoleId ?? null,
      },
      include: { accessRole: true },
    });

    return NextResponse.json(
      { student: toPublicUser(student) },
      { status: 201 },
    );
  } catch (error) {
    return handleApiError(error);
  }
}
