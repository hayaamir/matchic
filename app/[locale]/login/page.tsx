import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { Link } from "@/i18n/navigation";
import { getCurrentUser } from "@/lib/dal/session/getCurrentUser.dal";
import { AuthForm } from "@/components/auth/AuthForm";
import { Portrait } from "@/components/ui/Portrait";
import { Ribbon } from "@/components/ui/Ribbon";

export const metadata: Metadata = { title: "כניסה" };

type Props = { searchParams: Promise<{ mode?: string; callbackUrl?: string }> };

const Login = async ({ searchParams }: Props) => {
  if (await getCurrentUser()) redirect("/he/dashboard");
  const { mode } = await searchParams;

  return (
    <main className="grid min-h-dvh lg:grid-cols-[1fr_1.1fr]">
      <div className="flex flex-col px-5 py-6 sm:px-12">
        <Link href="/" className="self-start">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/Matchic.png" alt="Matchic, לדף הבית" width={132} height={44} />
        </Link>
        <div className="m-auto w-full max-w-md py-8">
          <AuthForm initialMode={mode === "register" ? "register" : "login"} />
        </div>
      </div>
      <aside className="hidden flex-col justify-center bg-accent-soft p-16 lg:flex">
        <div className="flex items-center" aria-hidden="true">
          <Portrait name="ש" gender="female" className="size-28 text-5xl" />
          <Ribbon className="-mx-4 w-52" />
          <Portrait name="מ" gender="male" className="size-28 text-5xl" />
        </div>
        <p className="mt-12 max-w-lg font-display text-5xl leading-tight font-bold">
          עוד יישמע… קול ששון וקול שמחה, קול חתן וקול כלה.
        </p>
      </aside>
    </main>
  );
};

export default Login;
