import type { Metadata } from "next";

import { openQuestionnaire } from "@/lib/dal/questionnaires/openQuestionnaire.dal";
import { Questionnaire } from "@/components/CandidateForm/Questionnaire";

const title = "שאלון היכרות";
const description = "שאלון אישי מהשדכנית שלך";

// The link travels by WhatsApp to the candidate, so its preview must not advertise the app for matchmakers.
export const metadata: Metadata = {
  title: { absolute: title },
  description,
  openGraph: { title, description, siteName: title, images: [{ url: "/share-questionnaire.jpg", width: 1200, height: 630, alt: title }] },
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
    <main className="flex min-h-dvh flex-col bg-paper">
      {link.state === "open" ? (
        <Questionnaire token={token} matchmaker={link.matchmaker} />
      ) : (
        <div className="m-auto max-w-lg px-6 py-16 text-center">
          <h1 className="font-letter text-4xl font-light sm:text-5xl">{closed[link.state].title}</h1>
          <p className="mt-4 text-lg text-ink-soft">{closed[link.state].text}</p>
        </div>
      )}
    </main>
  );
};

export default QuestionnairePage;
