import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { Link } from "@/i18n/navigation";
import { getCurrentUser } from "@/lib/dal/session/getCurrentUser.dal";
import { AuthForm } from "@/components/auth/AuthForm";
import { Lchaim } from "@/components/ui/Lchaim";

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
          <img src="/Matchic.png" alt="Matchic, לדף הבית" width={132} height={44} className="mix-blend-multiply" />
        </Link>
        <div className="m-auto w-full max-w-md py-8">
          <AuthForm initialMode={mode === "register" ? "register" : "login"} />
        </div>
      </div>
      <aside className="m-3 hidden flex-col items-center justify-center gap-10 rounded-[2.75rem] bg-wine p-12 text-center text-cream lg:flex">
        <Lchaim className="w-full max-w-xl" />
        <p className="max-w-lg font-display text-4xl leading-tight font-bold">
          עוד יישמע… קול ששון וקול שמחה, קול חתן וקול כלה.
        </p>
      </aside>
    </main>
  );
};

export default Login;
