import { NextResponse, type NextRequest } from "next/server";

import { assertManageableUser, findGrantableRole } from "@/lib/access-roles";
import { hashPassword } from "@/lib/auth/password";
import { requireArea, type Access } from "@/lib/auth/session";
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

function assertNotSelf(access: Access, targetId: string) {
  if (targetId === access.userId) {
    throw new HttpError(409, "SELF_DEACTIVATION", "Você não pode desativar a própria conta.");
  }
}

/** Ativa ou desativa outro professor; devolve null se o alvo não for professor. */
async function setProfessorActive(id: string, active: boolean) {
  return prisma.$transaction(
    async (tx) => {
      const professor = await tx.user.findFirst({ where: { id, role: "PROFESSOR" } });
      if (!professor) return null;

      if (!active && professor.active) {
        const others = await tx.user.count({
          where: { role: "PROFESSOR", active: true, id: { not: id } },
        });
        if (others === 0) {
          throw new HttpError(409, "LAST_PROFESSOR", "Não é possível desativar o último professor ativo.");
        }
      }

      return tx.user.update({
        where: { id },
        data: { active, ...(active ? {} : { tokenVersion: { increment: 1 } }) },
        include: { accessRole: true },
      });
    },
    // Impede que dois professores se desativem ao mesmo tempo.
    { isolationLevel: "Serializable" },
  );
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
    const data = updateStudentSchema.parse(await parseJsonBody(request));
    if (data.active === false) assertNotSelf(access, id);

    if (access.isProfessor && data.active !== undefined && Object.keys(data).length === 1) {
      const professor = await setProfessorActive(id, data.active);
      if (professor) return NextResponse.json({ student: toPublicUser(professor) });
    }

    const student = await findOwnedStudent(access.ownerId, id);
    assertManageableUser(access, student);

    // Só ativar/desativar dispensa cargo; qualquer outra edição exige um.
    const editsProfile = Object.keys(data).some((key) => key !== "active");
    if (editsProfile && !data.accessRoleId && !student.accessRoleId) {
      throw new HttpError(400, "ROLE_REQUIRED", "Selecione um cargo para salvar o aluno.");
    }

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
    assertNotSelf(access, id);

    if (access.isProfessor) {
      const professor = await setProfessorActive(id, false);
      if (professor) return NextResponse.json({ student: toPublicUser(professor) });
    }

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
