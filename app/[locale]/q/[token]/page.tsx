import type { Metadata } from "next";

import { openQuestionnaire } from "@/lib/dal/questionnaires/openQuestionnaire.dal";
import { Questionnaire } from "@/components/CandidateForm/Questionnaire";
import { Silk } from "@/components/ui/Silk";

export const metadata: Metadata = {
  title: "שאלון היכרות",
  description: "שאלון אישי וסודי מהשדכנית שלך",
  robots: { index: false },
};
export const dynamic = "force-dynamic";

const closed = {
  missing: { title: "הקישור לא נמצא", text: "בדקו שהעתקתם את כולו, או בקשו מהשדכנית קישור חדש." },
  expired: { title: "תוקף הקישור עבר", text: "בקשו מהשדכנית לשלוח קישור חדש." },
  done: { title: "השאלון כבר נשלח", text: "אם צריך לתקן משהו, פנו ישירות לשדכנית." },
};

type Props = { params: Promise<{ token: string }> };

const QuestionnairePage = async ({ params }: Props) => {
  const { token } = await params;
  const link = await openQuestionnaire(token);

  return (
    <>
      <header className="relative isolate h-40 overflow-hidden bg-wine sm:h-52">
        <Silk className="absolute inset-0 -z-10 size-full" thickness={0.24} />
        <div className="mx-auto max-w-2xl px-5 pt-6">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo-light.png" alt="Matchic" width={120} height={40} />
        </div>
      </header>
      <main className="mx-auto max-w-2xl px-5 py-8 sm:py-12">
      {link.state === "open" ? (
        <Questionnaire token={token} matchmaker={link.matchmaker} />
      ) : (
        <div className="py-16 text-center">
          <h1 className="text-4xl">{closed[link.state].title}</h1>
          <p className="mt-3 text-ink-soft">{closed[link.state].text}</p>
        </div>
      )}
      </main>
    </>
  );
};

export default QuestionnairePage;
