import { Link } from "@/i18n/navigation";

const NotFound = () => {
  return (
    <main className="px-5 py-28 text-center">
      <h1 className="text-4xl">הדף לא נמצא</h1>
      <p className="mt-2 text-ink-soft">ייתכן שהפריט נמחק, או שאין לך הרשאה אליו.</p>
      <Link href="/" className="btn-primary mt-6">לדף הבית</Link>
    </main>
  );
};

export default NotFound;
