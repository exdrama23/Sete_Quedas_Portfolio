import { redirect } from "next/navigation";

import LoginForm from "@/components/auth/login-form";
import Navigation from "@/components/ui/Navigation";
import { getVerifiedServerSession } from "@/lib/auth/session";
import { ROLE_HOME } from "@/lib/auth/types";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ redirect?: string | string[] }>;
}) {
  const session = await getVerifiedServerSession();

  if (session) {
    redirect(ROLE_HOME[session.role]);
  }

  const params = await searchParams;
  const redirectTo =
    typeof params.redirect === "string" ? params.redirect : undefined;

  return (
    <>
      <Navigation />
      <main className="relative flex min-h-dvh items-center justify-center overflow-hidden bg-[#09090B] px-6 pb-16 pt-28 text-stone-200">
        <div
          className="pointer-events-none absolute right-1/4 top-0 h-[700px] w-[700px] rounded-full bg-amber-500/10 blur-[120px]"
          aria-hidden
        />
        <div
          className="pointer-events-none absolute bottom-0 left-0 h-[500px] w-[500px] rounded-full bg-orange-500/10 blur-[120px]"
          aria-hidden
        />
        <div className="relative z-10 flex w-full justify-center">
          <LoginForm redirectTo={redirectTo} />
        </div>
      </main>
    </>
  );
}
