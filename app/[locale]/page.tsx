import { ArrowLeft } from "lucide-react";

import { Link } from "@/i18n/navigation";
import { getCurrentUser } from "@/lib/dal/session/getCurrentUser.dal";
import { ContactForm } from "@/components/landing/ContactForm";
import { HeroPair } from "@/components/landing/HeroPair";
import { Journey } from "@/components/landing/Journey";
import { MatchGame } from "@/components/landing/MatchGame";
import { PasteDemo } from "@/components/landing/PasteDemo";
import { PrivacyReveal } from "@/components/landing/PrivacyReveal";
import { QuestionnairePreview } from "@/components/landing/QuestionnairePreview";
import { SiteFooter } from "@/components/landing/SiteFooter";
import { Silk } from "@/components/ui/Silk";

const questions = [
  { q: "אני לא טכנולוגית. אסתדר?", a: "אם את שולחת הודעות בוואטסאפ, כן. מדביקים כרטיס, והפרטים מסתדרים לבד. הכול בעברית, בכתב גדול, ועובד מהטלפון." },
  { q: "מי יכול לראות את המשודכים שלי?", a: "רק את. כרטיס נכנס לרשת רק אם סימנת אותו, וגם אז שדכניות אחרות רואות גיל, אזור, סגנון ומגזר. שם, טלפון ותמונות נפתחים רק כשאישרת." },
  { q: "המערכת מחליטה במקומי?", a: "היא מציעה ומסבירה למה, ואת מחליטה. אפשר לפתוח גם הצעה שהציון שלה נמוך, כי יש דברים שרק את יודעת על האנשים." },
  { q: "ואם ארצה להפסיק?", a: "מורידים את כל המשודכים לקובץ אקסל ומוחקים את החשבון מההגדרות. המידע שלך נשאר שלך." },
  { q: "יש לי כבר מאות כרטיסים. להקליד הכול?", a: "לא צריך. מדביקים כל כרטיס כמו שהוא והפרטים מסתדרים לבד, או לשלוח למשודכים קישור לשאלון שהם ממלאים בעצמם." },
];

const Home = async () => {
  const user = await getCurrentUser();
  const start = user ? { href: "/dashboard", label: "לאזור שלי" } : { href: "/login?mode=register", label: "פתיחת חשבון" };

  return (
    <div className="overflow-x-clip">
      <header className="mx-auto flex w-full max-w-7xl items-center justify-between px-5 py-5 sm:px-10">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/Matchic.png" alt="Matchic" width={138} height={46} />
        <Link href={user ? "/dashboard" : "/login"} className="btn-line">{user ? "לאזור שלי" : "כניסה לשדכניות"}</Link>
      </header>

      <main>
        <section className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-5 pt-8 pb-20 sm:px-10 lg:min-h-[calc(100svh-6rem)] lg:grid-cols-[1.05fr_1fr] lg:gap-6 lg:pt-0">
          <div>
            <h1 className="display text-[clamp(3.1rem,6.6vw,6.1rem)]">
              <span className="block">הזיווג משמיים.</span>
              <span className="block">הסדר אצלך.</span>
            </h1>
            <p className="mt-7 max-w-lg text-lg text-pretty leading-relaxed text-ink-soft sm:text-xl">
              מערכת העבודה של השדכנית. המשודכים, ההצעות והבירורים במקום אחד, עם התאמות מוסברות ופרטיות מלאה.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-2">
              <Link href={start.href} className="btn-primary min-h-13 px-8 text-base">
                {start.label} <ArrowLeft size={18} aria-hidden="true" />
              </Link>
              <a href="#try" className="btn-quiet min-h-13 px-5 text-base">לנסות בלי הרשמה</a>
            </div>
          </div>
          <HeroPair />
        </section>

        <section id="try" className="scroll-mt-4 bg-mist py-24 sm:py-32">
          <div className="mx-auto max-w-5xl px-3 sm:px-8">
            <div className="mx-auto mb-14 max-w-2xl px-2 text-center">
              <h2 className="display text-5xl sm:text-6xl">נו, מי עם מי?</h2>
              <p className="mt-5 text-lg text-ink-soft">
                שלוש בחורות, שלושה בחורים. האנשים מומצאים, הציון וההסבר מגיעים ממנוע ההתאמות האמיתי.
              </p>
            </div>
            <MatchGame />
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-5 py-24 sm:px-8 sm:py-32">
          <h2 className="display max-w-2xl text-4xl sm:text-6xl">הכרטיס מהוואטסאפ מסתדר לבד</h2>
          <p className="mt-5 mb-12 max-w-xl text-lg text-ink-soft">
            מדביקים את ההודעה, והפרטים נכנסים לשדות הנכונים. אפשר לנסות גם עם טקסט משלך: הוא נשאר בדפדפן ולא נשלח לשום מקום.
          </p>
          <PasteDemo />
        </section>

        <section className="bg-accent-soft py-24 sm:py-32">
          <div className="mx-auto grid max-w-6xl items-center gap-14 px-5 sm:px-8 lg:grid-cols-2">
            <div>
              <h2 className="display text-4xl sm:text-6xl">או שהמשודך ממלא, והכרטיס אצלך</h2>
              <p className="mt-6 max-w-lg text-lg text-ink-soft">
                את שולחת קישור אישי בוואטסאפ. המשודך מקבל שאלון נקי בשם שלך, ממלא מהטלפון בלי להירשם, ולא רואה את המערכת עצמה.
              </p>
              <p className="mt-4 max-w-lg text-lg text-ink-soft">
                כשהוא מסיים מחכה לך כרטיס מלא, עם תמונות ואנשי קשר לבירורים. את עוברת עליו ומאשרת.
              </p>
            </div>
            <QuestionnairePreview />
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-5 py-24 sm:px-8 sm:py-32">
          <h2 className="display mb-16 max-w-3xl text-4xl sm:text-6xl">חוט אחד, מהרעיון עד החופה</h2>
          <Journey />
        </section>

        <section className="bg-mist py-24 sm:py-32">
          <div className="mx-auto grid max-w-6xl items-center gap-14 px-5 sm:px-8 lg:grid-cols-2">
            <div>
              <h2 className="display text-4xl sm:text-6xl">שם של בחורה לא מסתובב סתם</h2>
              <p className="mt-6 max-w-lg text-lg text-ink-soft">
                לפעמים הצד השני נמצא אצל שדכנית אחרת. מחפשים גם שם, ורואים פרופיל אנונימי. השם, הטלפון והתמונות נפתחים רק אחרי שהשדכנית שמכירה אותה אישרה.
              </p>
              <p className="mt-4 max-w-lg text-lg text-ink-soft">
                ההערות הפרטיות שלך לא עוברות לאף אחת, גם אחרי אישור.
              </p>
            </div>
            <PrivacyReveal />
          </div>
        </section>

        <section className="mx-auto grid max-w-6xl gap-10 px-5 py-24 sm:px-8 sm:py-32 lg:grid-cols-[1fr_1.7fr]">
          <h2 className="display text-4xl sm:text-5xl">מה ששואלות אותנו</h2>
          <div className="divide-y border-y">
            {questions.map(({ q, a }) => (
              <details key={q} className="group py-5">
                <summary className="flex list-none items-center justify-between gap-4 text-xl [&::-webkit-details-marker]:hidden">
                  {q}
                  <span aria-hidden="true" className="text-3xl leading-none font-light text-accent-deep transition-transform group-open:rotate-45">+</span>
                </summary>
                <p className="mt-3 max-w-2xl text-lg text-ink-soft">{a}</p>
              </details>
            ))}
          </div>
        </section>

        <section id="contact" className="border-t">
          <div className="mx-auto grid max-w-6xl gap-10 px-5 py-24 sm:px-8 lg:grid-cols-2">
            <div>
              <h2 className="display text-4xl sm:text-5xl">רוצה לשאול לפני?</h2>
              <p className="mt-4 text-lg text-ink-soft">כתבי כמה מילים ואיך נוח לך שנחזור אלייך.</p>
            </div>
            <ContactForm />
          </div>
        </section>

        <section className="relative isolate overflow-hidden bg-mist px-5 pt-24 pb-72 text-center sm:pt-32 sm:pb-80">
          <Silk className="absolute inset-x-0 bottom-0 -z-10 h-72 w-full sm:h-80" thickness={0.2} />
          <h2 className="display mx-auto max-w-4xl text-5xl sm:text-7xl">מישהו מחכה שתחשבי עליו</h2>
          <Link href={start.href} className="btn-primary mt-10 min-h-13 px-9 text-lg">
            {start.label} <ArrowLeft size={18} aria-hidden="true" />
          </Link>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
};

export default Home;
