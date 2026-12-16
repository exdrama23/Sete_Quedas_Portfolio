import { NextResponse, type NextRequest } from "next/server";

import { hashPassword } from "@/lib/auth/password";
import { ensureRole, requireApiUser } from "@/lib/auth/session";
import { handleApiError, parseJsonBody } from "@/lib/http";
import { prisma } from "@/lib/prisma";
import { toPublicUser } from "@/lib/serializers";
import { createStudentSchema } from "@/lib/validations/student";

export async function GET(request: NextRequest) {
  try {
    const auth = await requireApiUser(request);
    ensureRole(auth, ["PROFESSOR"]);

    const students = await prisma.user.findMany({
      where: { professorId: auth.id, role: "ALUNO" },
      orderBy: { name: "asc" },
    });

    return NextResponse.json({ students: students.map(toPublicUser) });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const auth = await requireApiUser(request);
    ensureRole(auth, ["PROFESSOR"]);

    const data = createStudentSchema.parse(await parseJsonBody(request));
    const passwordHash = await hashPassword(data.password);

    const student = await prisma.user.create({
      data: {
        name: data.name,
        email: data.email,
        passwordHash,
        role: "ALUNO",
        professorId: auth.id,
      },
    });

    return NextResponse.json(
      { student: toPublicUser(student) },
      { status: 201 },
    );
  } catch (error) {
    return handleApiError(error);
  }
}
