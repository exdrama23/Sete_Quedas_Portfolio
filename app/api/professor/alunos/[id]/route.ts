import { NextResponse, type NextRequest } from "next/server";

import { hashPassword } from "@/lib/auth/password";
import { ensureRole, requireApiUser } from "@/lib/auth/session";
import { handleApiError, HttpError, parseJsonBody } from "@/lib/http";
import { prisma } from "@/lib/prisma";
import { toPublicUser } from "@/lib/serializers";
import { updateStudentSchema } from "@/lib/validations/student";

type RouteContext = { params: Promise<{ id: string }> };

async function findOwnedStudent(professorId: string, studentId: string) {
  const student = await prisma.user.findFirst({
    where: { id: studentId, professorId, role: "ALUNO" },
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
    const auth = await requireApiUser(request);
    ensureRole(auth, ["PROFESSOR"]);

    const { id } = await params;
    const student = await findOwnedStudent(auth.id, id);

    return NextResponse.json({ student: toPublicUser(student) });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(request: NextRequest, { params }: RouteContext) {
  try {
    const auth = await requireApiUser(request);
    ensureRole(auth, ["PROFESSOR"]);

    const { id } = await params;
    const student = await findOwnedStudent(auth.id, id);
    const data = updateStudentSchema.parse(await parseJsonBody(request));

    const passwordHash = data.password
      ? await hashPassword(data.password)
      : undefined;

    const shouldInvalidateSessions =
      Boolean(data.password) || data.active === false;

    const updated = await prisma.user.update({
      where: { id: student.id },
      data: {
        ...(data.name !== undefined ? { name: data.name } : {}),
        ...(data.email !== undefined ? { email: data.email } : {}),
        ...(data.active !== undefined ? { active: data.active } : {}),
        ...(passwordHash ? { passwordHash } : {}),
        ...(shouldInvalidateSessions
          ? { tokenVersion: { increment: 1 } }
          : {}),
      },
    });

    return NextResponse.json({ student: toPublicUser(updated) });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(request: NextRequest, { params }: RouteContext) {
  try {
    const auth = await requireApiUser(request);
    ensureRole(auth, ["PROFESSOR"]);

    const { id } = await params;
    const student = await findOwnedStudent(auth.id, id);

    const updated = await prisma.user.update({
      where: { id: student.id },
      data: {
        active: false,
        tokenVersion: { increment: 1 },
      },
    });

    return NextResponse.json({ student: toPublicUser(updated) });
  } catch (error) {
    return handleApiError(error);
  }
}
