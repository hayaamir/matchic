import { ArrowLeft } from "lucide-react";

import { Link } from "@/i18n/navigation";
import { getCurrentUser } from "@/lib/dal/session/getCurrentUser.dal";
import { ContactForm } from "@/components/landing/ContactForm";
import { Journey } from "@/components/landing/Journey";
import { MatchGame } from "@/components/landing/MatchGame";
import { PasteDemo } from "@/components/landing/PasteDemo";
import { PrivacyReveal } from "@/components/landing/PrivacyReveal";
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
      <div className="relative isolate flex min-h-svh flex-col bg-wine text-cream">
        <Silk className="absolute inset-x-0 bottom-0 -z-10 h-[52%] w-full lg:inset-y-0 lg:-left-[45%] lg:right-auto lg:h-full lg:w-[145%]" />
        <header className="mx-auto flex w-full max-w-7xl items-center justify-between px-5 py-5 sm:px-10">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo-light.png" alt="Matchic" width={144} height={48} />
          <Link href={user ? "/dashboard" : "/login"} className="btn border border-cream/30 text-cream hover:bg-cream/10">
            {user ? "לאזור שלי" : "כניסה"}
          </Link>
        </header>
        <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col px-5 pt-6 pb-10 sm:px-10 lg:justify-end lg:pb-16">
          <h1 className="text-[clamp(3.4rem,10vw,9rem)] leading-[0.92]">
            <span className="block">הזיווג משמיים.</span>
            <span className="block">הסדר אצלך.</span>
          </h1>
          <p className="mt-6 max-w-lg text-lg leading-relaxed text-cream/85 sm:text-xl">
            המערכת לשדכניות: כל המשודכים, ההצעות והבירורים במקום אחד, עם התאמות מוסברות ושמירה על הפרטיות של כולם.
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <Link href={start.href} className="btn-cream px-7 text-base">
              {start.label} <ArrowLeft size={18} aria-hidden="true" />
            </Link>
            <a href="#try" className="btn text-base text-cream hover:bg-cream/10">לשדך עכשיו, בלי הרשמה</a>
          </div>
        </div>
      </div>

      <main>
        <section id="try" className="scroll-mt-4 bg-accent-soft py-20 sm:py-28">
          <div className="mx-auto max-w-6xl px-3 sm:px-8">
            <div className="mx-auto mb-12 max-w-2xl px-2 text-center">
              <h2 className="text-5xl sm:text-7xl">נו, מי עם מי?</h2>
              <p className="mt-4 text-lg text-ink-soft">
                שלוש בחורות, שלושה בחורים. האנשים מומצאים, אבל הציון וההסבר מגיעים ממנוע ההתאמות האמיתי.
              </p>
            </div>
            <MatchGame />
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-5 py-20 sm:px-8 sm:py-28">
          <h2 className="max-w-3xl text-4xl sm:text-6xl">הכרטיס מהוואטסאפ מסתדר לבד</h2>
          <p className="mt-4 mb-10 max-w-xl text-lg text-ink-soft">
            לא מקלידים שוב. מדביקים את ההודעה, והפרטים נכנסים לשדות הנכונים. אפשר לנסות גם עם טקסט משלך: הוא נשאר בדפדפן ולא נשלח לשום מקום.
          </p>
          <PasteDemo />
        </section>

        <section className="bg-paper py-20 sm:py-28">
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <h2 className="mb-14 text-center text-4xl sm:text-6xl">חוט אחד, מהרעיון עד החופה</h2>
            <Journey />
          </div>
        </section>

        <section className="bg-wine py-20 text-cream sm:py-28">
          <div className="mx-auto grid max-w-6xl items-center gap-14 px-5 sm:px-8 lg:grid-cols-2">
            <div>
              <h2 className="text-4xl sm:text-6xl">שם של בחורה לא מסתובב סתם</h2>
              <p className="mt-6 max-w-lg text-lg text-cream/85">
                לפעמים הצד השני נמצא אצל שדכנית אחרת. מחפשים גם שם, ורואים פרופיל אנונימי. השם, הטלפון והתמונות נפתחים רק אחרי שהשדכנית שמכירה אותה אישרה.
              </p>
              <p className="mt-4 max-w-lg text-lg text-cream/85">
                ההערות הפרטיות שלך לא עוברות לאף אחת, גם אחרי אישור.
              </p>
            </div>
            <PrivacyReveal />
          </div>
        </section>

        <section className="mx-auto max-w-3xl px-5 py-20 sm:px-8 sm:py-28">
          <h2 className="mb-8 text-4xl sm:text-6xl">מה ששואלות אותנו</h2>
          <div className="divide-y border-y">
            {questions.map(({ q, a }) => (
              <details key={q} className="group py-5">
                <summary className="flex list-none items-center justify-between gap-4 text-xl font-bold [&::-webkit-details-marker]:hidden">
                  {q}
                  <span aria-hidden="true" className="text-3xl leading-none font-normal text-accent-deep transition-transform group-open:rotate-45">+</span>
                </summary>
                <p className="mt-3 max-w-2xl text-lg text-ink-soft">{a}</p>
              </details>
            ))}
          </div>
        </section>

        <section id="contact" className="mx-auto mb-20 max-w-6xl px-5 sm:px-8">
          <div className="grid gap-10 rounded-[28px] bg-accent-soft p-6 sm:p-12 lg:grid-cols-2">
            <div>
              <h2 className="text-4xl sm:text-5xl">רוצה לשאול לפני?</h2>
              <p className="mt-4 text-lg text-ink-soft">כתבי כמה מילים ואיך נוח לך שנחזור אלייך.</p>
            </div>
            <ContactForm />
          </div>
        </section>

        <section className="relative isolate overflow-hidden bg-wine px-5 py-28 text-center text-cream sm:py-40">
          <Silk className="absolute inset-0 -z-10 size-full opacity-45" />
          <h2 className="mx-auto max-w-4xl text-5xl sm:text-7xl">מישהו מחכה שתחשבי עליו</h2>
          <Link href={start.href} className="btn-cream mt-9 px-8 text-lg">
            {start.label} <ArrowLeft size={18} aria-hidden="true" />
          </Link>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
};

export default Home;
