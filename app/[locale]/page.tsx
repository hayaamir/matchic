import { ArrowLeft } from "lucide-react";

import { Link } from "@/i18n/navigation";
import { getCurrentUser } from "@/lib/dal/session/getCurrentUser.dal";
import { ContactForm } from "@/components/landing/ContactForm";
import { Journey } from "@/components/landing/Journey";
import { MatchGame } from "@/components/landing/MatchGame";
import { PasteDemo } from "@/components/landing/PasteDemo";
import { PrivacyReveal } from "@/components/landing/PrivacyReveal";
import { QuestionnairePreview } from "@/components/landing/QuestionnairePreview";
import { SiteFooter } from "@/components/landing/SiteFooter";
import { Lchaim } from "@/components/ui/Lchaim";
import { Logo } from "@/components/ui/Logo";
import { Still } from "@/components/ui/Still";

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
      <main>
        <section className="field mt-2 flex flex-col bg-wine text-cream sm:mt-4 lg:min-h-[calc(100svh-2rem)]">
          <header className="flex items-center justify-between px-5 pt-5 sm:px-10 sm:pt-7">
            <Logo />
            <Link href={user ? "/dashboard" : "/login"} className="btn border border-cream/40 text-cream hover:bg-white/12">{user ? "לאזור שלי" : "כניסה לשדכניות"}</Link>
          </header>
          <h1 className="display mt-9 px-4 text-center text-[clamp(4.4rem,13.5vw,12.5rem)] sm:mt-4">נגיד לחיים?</h1>
          <div className="mt-auto grid items-end gap-x-8 px-6 pb-8 sm:px-10 sm:pb-11 lg:grid-cols-[1fr_minmax(0,40rem)_1fr]">
            <p className="mx-auto mt-5 max-w-md text-center text-lg text-pretty sm:text-xl lg:mx-0 lg:mt-0 lg:text-start">
              מערכת העבודה של השדכנית. המשודכים, ההצעות והבירורים במקום אחד, מהרעיון הראשון ועד הלחיים.
            </p>
            <Lchaim className="mx-auto w-full max-w-[40rem] max-lg:order-3 max-lg:mt-10 lg:-mt-6" />
            <div className="mt-7 flex flex-wrap items-center justify-center gap-2 lg:mt-0 lg:flex-col lg:items-end">
              <Link href={start.href} className="btn-apricot min-h-14 px-8 text-lg">
                {start.label} <ArrowLeft size={20} aria-hidden="true" />
              </Link>
              <a href="#try" className="btn min-h-13 text-cream hover:bg-white/12">לנסות בלי הרשמה</a>
            </div>
          </div>
        </section>

        <section id="try" className="mx-auto max-w-5xl scroll-mt-4 px-3 py-20 sm:px-8 sm:py-28">
          <div className="mx-auto mb-12 max-w-2xl px-2 text-center">
            <h2 className="display text-6xl sm:text-8xl">נו, מי עם מי?</h2>
            <p className="mt-5 text-lg text-ink-soft">
              שלוש בחורות, שלושה בחורים. האנשים מומצאים, הציון וההסבר מגיעים ממנוע ההתאמות האמיתי.
            </p>
          </div>
          <MatchGame />
        </section>

        <section className="field bg-apricot px-5 py-14 sm:px-10 sm:py-20">
          <div className="mx-auto max-w-6xl">
            <div className="mb-10 grid items-center gap-6 lg:grid-cols-[1.5fr_1fr]">
              <div>
                <h2 className="display text-5xl sm:text-7xl">הכרטיס מהוואטסאפ מסתדר לבד</h2>
                <p className="mt-5 max-w-xl text-lg">
                  מדביקים את ההודעה, והפרטים נכנסים לשדות הנכונים. אפשר לנסות גם עם טקסט משלך: הוא נשאר בדפדפן ולא נשלח לשום מקום.
                </p>
              </div>
              <Still name="cards" className="mx-auto h-auto w-56 sm:w-80" />
            </div>
            <PasteDemo />
          </div>
        </section>

        <section className="field mt-2 bg-blush px-5 py-14 sm:mt-4 sm:px-10 sm:py-20">
          <div className="mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-2">
            <div>
              <h2 className="display text-5xl sm:text-7xl">או שהמשודך ממלא, והכרטיס אצלך</h2>
              <p className="mt-6 max-w-lg text-lg">
                את שולחת קישור אישי בוואטסאפ. המשודך מקבל מכתב בשם שלך, ממלא מהטלפון בלי להירשם, ולא רואה את המערכת עצמה.
              </p>
              <p className="mt-4 max-w-lg text-lg">
                כשהוא מסיים מחכה לך כרטיס מלא, עם תמונות ואנשי קשר לבירורים. את עוברת עליו ומאשרת.
              </p>
            </div>
            <QuestionnairePreview />
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 py-20 sm:px-8 sm:py-28">
          <h2 className="display mb-10 max-w-3xl px-1 text-5xl sm:text-7xl">מהרעיון של הלילה ועד הלחיים</h2>
          <Journey />
        </section>

        <section className="field bg-silver px-5 py-14 sm:px-10 sm:py-20">
          <div className="mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-2">
            <div>
              <h2 className="display text-5xl sm:text-7xl">שם של בחורה לא מסתובב סתם</h2>
              <p className="mt-6 max-w-lg text-lg">
                לפעמים הצד השני נמצא אצל שדכנית אחרת. מחפשים גם שם, ורואים פרופיל אנונימי. השם, הטלפון והתמונות נפתחים רק אחרי שהשדכנית שמכירה אותה אישרה.
              </p>
              <p className="mt-4 max-w-lg text-lg">
                ההערות הפרטיות שלך לא עוברות לאף אחת, גם אחרי אישור.
              </p>
            </div>
            <PrivacyReveal />
          </div>
        </section>

        <section className="mx-auto grid max-w-6xl gap-8 px-5 py-20 sm:px-8 sm:py-28 lg:grid-cols-[1fr_1.7fr]">
          <h2 className="display text-5xl sm:text-6xl">מה ששואלות אותנו</h2>
          <div className="divide-y border-y">
            {questions.map(({ q, a }) => (
              <details key={q} className="group py-5">
                <summary className="flex list-none items-center justify-between gap-4 font-display text-2xl font-bold [&::-webkit-details-marker]:hidden">
                  {q}
                  <span aria-hidden="true" className="flex size-9 shrink-0 items-center justify-center rounded-full bg-accent-tint font-sans text-2xl leading-none transition-transform group-open:rotate-45">+</span>
                </summary>
                <p className="mt-3 max-w-2xl text-lg text-ink-soft">{a}</p>
              </details>
            ))}
          </div>
        </section>

        <section id="contact" className="field bg-paper px-5 py-14 sm:px-10 sm:py-20">
          <div className="mx-auto grid max-w-6xl items-center gap-10 lg:grid-cols-2">
            <div>
              <h2 className="display text-5xl sm:text-7xl">רוצה לשאול לפני?</h2>
              <p className="mt-4 text-lg">כתבי כמה מילים ואיך נוח לך שנחזור אלייך.</p>
              <Still name="phones" className="mt-6 h-auto w-52 sm:w-72" />
            </div>
            <ContactForm />
          </div>
        </section>

        <section className="field mt-2 grid items-center gap-8 bg-wine px-6 py-14 text-center text-cream sm:mt-4 sm:px-14 sm:py-20 lg:grid-cols-[1.3fr_1fr] lg:text-start">
          <div>
            <h2 className="display text-6xl sm:text-8xl">מישהו מחכה שתחשבי עליו</h2>
            <Link href={start.href} className="btn-apricot mt-9 min-h-14 px-9 text-lg">
              {start.label} <ArrowLeft size={20} aria-hidden="true" />
            </Link>
          </div>
          <Still name="chuppah" className="mx-auto h-auto w-full max-w-md" />
        </section>
      </main>
      <SiteFooter />
    </div>
  );
};

export default Home;
