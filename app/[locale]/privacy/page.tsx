import type { Metadata } from "next";

import { Link } from "@/i18n/navigation";
import { SiteFooter } from "@/components/landing/SiteFooter";

export const metadata: Metadata = { title: "פרטיות" };

const sections = [
  { title: "איזה מידע נשמר", text: "פרטי השדכנית שנרשמה, והפרטים שהמשודך מסר בשאלון או שהשדכנית הזינה: רקע, משפחה, העדפות, אנשי קשר לבירורים ותמונות. לא מבקשים מספר תעודת זהות." },
  { title: "מי רואה אותו", text: "השדכנית שמנהלת את הכרטיס. אם היא פתחה את הכרטיס לרשת, שדכניות מאושרות שמחפשות התאמה רואות גיל, אזור, סגנון ומגזר בלבד. הפרטים המלאים נפתחים רק לשדכנית שקיבלה אישור, ובלי ההערות הפרטיות." },
  { title: "בקשת היכרות", text: "כששדכנית מבקשת היכרות עבור משודך שלה, השדכנית השנייה רואה את הפרופיל שלו בלי שם משפחה, פרטי קשר, אנשי קשר ותמונות. אחרי אישור, הפרופיל המלא נפתח לשני הצדדים." },
  { title: "איפה הוא נשמר", text: "במסד נתונים בענן, בחיבור מוצפן. סיסמאות נשמרות בצורה שלא ניתן לקרוא. אין פרסומות ואין מכירת מידע." },
  { title: "תיקון ומחיקה", text: "כל משודך יכול לבקש מהשדכנית שלו לראות, לתקן או למחוק את הפרטים. מחיקה מסירה את הכרטיס, התמונות וההצעות. שדכנית יכולה למחוק את החשבון שלה בהגדרות, יחד עם כל המשודכים שלה." },
];

const PrivacyPage = () => {
  return (
    <>
      <main className="mx-auto max-w-2xl px-5 py-12">
        <Link href="/" className="link">לדף הבית</Link>
        <h1 className="mt-6 text-5xl">פרטיות</h1>
        <p className="mt-4 text-lg text-ink-soft">שידוך מתחיל באמון. זה מה שאנחנו עושים עם המידע.</p>
        {sections.map((s) => (
          <section key={s.title} className="mt-9">
            <h2 className="text-2xl">{s.title}</h2>
            <p className="mt-2">{s.text}</p>
          </section>
        ))}
        <p className="mt-9">
          לשאלות: <Link href="/#contact" className="link">יצירת קשר</Link>
        </p>
      </main>
      <SiteFooter />
    </>
  );
};

export default PrivacyPage;
