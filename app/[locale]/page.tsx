import { ArrowLeft, CalendarCheck, EyeOff, FileText, Lock } from "lucide-react";

import { Link } from "@/i18n/navigation";
import { getCurrentUser } from "@/lib/dal/session/getCurrentUser.dal";
import { ContactForm } from "@/components/landing/ContactForm";
import { SiteFooter } from "@/components/landing/SiteFooter";
import { Badge } from "@/components/ui/Badge";
import { Portrait } from "@/components/ui/Portrait";
import { Ribbon } from "@/components/ui/Ribbon";

const steps = [
  { title: "המשודך ממלא שאלון", text: "שולחים קישור אישי בוואטסאפ. התשובות נכנסות לבד לכרטיס מסודר, ואת רק עוברת ומאשרת." },
  { title: "המערכת מציעה, את מחליטה", text: "כל הצעה מגיעה עם ציון והסבר: מה מתאים, מה פחות, ומה כדאי לברר לפני שמרימים טלפון." },
  { title: "ההצעה מתקדמת מול העיניים", text: "מהרעיון, דרך הבירורים והפגישות, ועד מזל טוב. עם תזכורת לכל טלפון שהבטחת להחזיר." },
];

const Home = async () => {
  const user = await getCurrentUser();

  return (
    <div className="overflow-x-clip">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-8">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/Matchic.png" alt="Matchic" width={132} height={44} />
        <Link href={user ? "/dashboard" : "/login"} className="btn-line">
          {user ? "לאזור שלי" : "כניסה"}
        </Link>
      </header>

      <main>
        <section className="mx-auto grid max-w-6xl items-center gap-12 px-4 pt-10 pb-20 sm:px-8 lg:grid-cols-[1.1fr_1fr] lg:pt-16 lg:pb-28">
          <div>
            <h1 className="text-[44px] leading-[1.05] sm:text-6xl lg:text-7xl">
              <span className="block">את מכירה את האנשים.</span> אנחנו זוכרים את הפרטים.
            </h1>
            <p className="mt-6 max-w-xl text-lg text-ink-soft">
              Matchic היא המחברת של השדכנית, רק חכמה יותר: כל המשודכים, ההצעות והבירורים במקום אחד, מסודר ופרטי.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link href={user ? "/dashboard" : "/login?mode=register"} className="btn-rose px-7 text-base">
                {user ? "לאזור שלי" : "פתיחת חשבון"}
                <ArrowLeft size={18} aria-hidden="true" />
              </Link>
              <a href="#how" className="btn-quiet">איך זה עובד</a>
            </div>
          </div>

          <figure className="relative mx-auto w-full max-w-md" aria-label="דוגמה להצעה במערכת">
            <div className="flex items-start justify-between rounded-[28px] bg-accent-soft px-6 pt-12 pb-28 sm:px-10">
              <figcaption className="sr-only">דוגמה: הצעה בין מענדל לשירה עם ציון התאמה</figcaption>
              <div className="flex flex-col items-center gap-3">
                <Portrait name="שירה" gender="female" className="size-24 text-4xl sm:size-28" />
                <b className="font-display text-xl">שירה, 23</b>
              </div>
              <Ribbon className="mt-7 -mx-5 w-32 shrink sm:w-44" />
              <div className="flex flex-col items-center gap-3">
                <Portrait name="מענדל" gender="male" className="size-24 text-4xl sm:size-28" />
                <b className="font-display text-xl">מענדל, 25</b>
              </div>
            </div>
            <div className="relative mx-5 -mt-20 rounded-2xl border bg-white p-5 shadow-[0_18px_40px_-20px_rgb(150_82_90/0.35)]">
              <div className="flex items-center justify-between">
                <span className="font-display text-3xl font-bold">87% התאמה</span>
                <Badge tone="amber">בבירורים</Badge>
              </div>
              <ul className="mt-3 space-y-1.5 text-[15px] text-ink-soft">
                <li>שניהם רוצים שליחות</li>
                <li>סגנון חסידי, פער של שנתיים</li>
                <li className="text-accent-deep">לברר: אזור מגורים אחרי החתונה</li>
              </ul>
            </div>
          </figure>
        </section>

        <section id="how" className="bg-paper py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-8">
            <h2 className="max-w-xl text-4xl sm:text-5xl">מהשאלון ועד לחופה</h2>
            <ol className="mt-12 grid gap-10 md:grid-cols-3">
              {steps.map((step, i) => (
                <li key={step.title} className="border-t-2 border-accent pt-5">
                  <span className="font-display text-lg text-accent-deep">{i + 1}</span>
                  <h3 className="mt-1 text-xl font-bold">{step.title}</h3>
                  <p className="mt-2 text-ink-soft">{step.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="mx-auto grid max-w-6xl gap-12 px-4 py-20 sm:px-8 lg:grid-cols-2">
          <div>
            <h2 className="text-4xl sm:text-5xl">שיתוף בין שדכניות, בלי לחשוף אף אחד</h2>
            <p className="mt-5 text-lg text-ink-soft">
              לפעמים הצד השני נמצא אצל שדכנית אחרת. אפשר לחפש גם שם, ולראות רק גיל, אזור וסגנון. שם, טלפון ותמונה
              נפתחים רק אחרי שהשדכנית השנייה אישרה.
            </p>
          </div>
          <ul className="grid gap-6 sm:grid-cols-2">
            {[
              { icon: EyeOff, title: "אנונימי עד אישור", text: "המשודכים שלך לא מופיעים בשום רשימה פתוחה." },
              { icon: Lock, title: "התמונות נעולות", text: "אין קישור ציבורי. כל צפייה עוברת בדיקת הרשאה." },
              { icon: FileText, title: "ההערות רק שלך", text: "מה שכתבת לעצמך לא עובר לאף שדכנית." },
              { icon: CalendarCheck, title: "מעקב מלא", text: "רואים מי ביקש, מי אישר ומתי." },
            ].map(({ icon: Icon, title, text }) => (
              <li key={title}>
                <Icon size={24} className="text-accent-deep" aria-hidden="true" />
                <h3 className="mt-2 font-bold">{title}</h3>
                <p className="text-ink-soft">{text}</p>
              </li>
            ))}
          </ul>
        </section>

        <section id="contact" className="mx-auto mb-20 max-w-6xl px-4 sm:px-8">
          <div className="grid gap-10 rounded-[28px] bg-accent-soft p-6 sm:p-12 lg:grid-cols-2">
            <div>
              <h2 className="text-4xl">שאלה לפני שמתחילים?</h2>
              <p className="mt-4 text-lg text-ink-soft">כתבי לנו כמה מילים ואיך נוח לך שנחזור אלייך.</p>
            </div>
            <ContactForm />
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
};

export default Home;
