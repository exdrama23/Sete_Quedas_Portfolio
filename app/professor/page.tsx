import { redirect } from "next/navigation";

// A área do professor foi unificada no /dashboard, que exige o papel PROFESSOR.
export default function ProfessorPage() {
  redirect("/dashboard");
}
