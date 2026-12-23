import type { Metadata } from "next";

import { ResetForm } from "@/components/auth/ResetForm";

export const metadata: Metadata = { title: "סיסמה חדשה", robots: { index: false } };

type Props = { params: Promise<{ token: string }> };

const ResetPage = async ({ params }: Props) => {
  const { token } = await params;

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center px-5">
      <h1 className="mb-7 text-4xl">בחירת סיסמה חדשה</h1>
      <ResetForm token={token} />
    </main>
  );
};

export default ResetPage;
