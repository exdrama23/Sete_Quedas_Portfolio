import { NextResponse, type NextRequest } from "next/server";

import { assertManageableUser, findGrantableRole } from "@/lib/access-roles";
import { hashPassword } from "@/lib/auth/password";
import { requireArea } from "@/lib/auth/session";
import { handleApiError, HttpError, parseJsonBody } from "@/lib/http";
import { prisma } from "@/lib/prisma";
import { toPublicUser } from "@/lib/serializers";
import { updateStudentSchema } from "@/lib/validations/student";

type RouteContext = { params: Promise<{ id: string }> };

async function findOwnedStudent(professorId: string, studentId: string) {
  const student = await prisma.user.findFirst({
    where: { id: studentId, professorId, role: "ALUNO" },
    include: { accessRole: true },
  });

  if (!student) {
    throw new HttpError(
      404,
      "STUDENT_NOT_FOUND",
      "Aluno não encontrado.",
    );
  }

  return student;
}

export async function GET(request: NextRequest, { params }: RouteContext) {
  try {
    const { ownerId } = await requireArea(request, "alunos", "ver");

    const { id } = await params;
    const student = await findOwnedStudent(ownerId, id);

    return NextResponse.json({ student: toPublicUser(student) });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(request: NextRequest, { params }: RouteContext) {
  try {
    const access = await requireArea(request, "alunos", "editar");

    const { id } = await params;
    const student = await findOwnedStudent(access.ownerId, id);
    assertManageableUser(access, student);
    const data = updateStudentSchema.parse(await parseJsonBody(request));

    const roleChanged =
      data.accessRoleId !== undefined && data.accessRoleId !== student.accessRoleId;
    if (roleChanged && data.accessRoleId) await findGrantableRole(access, data.accessRoleId);

    const passwordHash = data.password
      ? await hashPassword(data.password)
      : undefined;

    const shouldInvalidateSessions =
      Boolean(data.password) || data.active === false || roleChanged;

    const updated = await prisma.user.update({
      where: { id: student.id },
      data: {
        ...(data.name !== undefined ? { name: data.name } : {}),
        ...(data.email !== undefined ? { email: data.email } : {}),
        ...(data.active !== undefined ? { active: data.active } : {}),
        ...(passwordHash ? { passwordHash } : {}),
        ...(roleChanged ? { accessRoleId: data.accessRoleId } : {}),
        ...(shouldInvalidateSessions
          ? { tokenVersion: { increment: 1 } }
          : {}),
      },
      include: { accessRole: true },
    });

    return NextResponse.json({ student: toPublicUser(updated) });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(request: NextRequest, { params }: RouteContext) {
  try {
    const access = await requireArea(request, "alunos", "editar");

    const { id } = await params;
    const student = await findOwnedStudent(access.ownerId, id);
    assertManageableUser(access, student);

    const updated = await prisma.user.update({
      where: { id: student.id },
      data: {
        active: false,
        tokenVersion: { increment: 1 },
      },
      include: { accessRole: true },
    });

    return NextResponse.json({ student: toPublicUser(updated) });
  } catch (error) {
    return handleApiError(error);
  }
}
