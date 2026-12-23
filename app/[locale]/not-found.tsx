import { Link } from "@/i18n/navigation";
import { Silk } from "@/components/ui/Silk";

const NotFound = () => {
  return (
    <main className="relative isolate flex min-h-dvh flex-col items-center overflow-hidden bg-mist px-5 pt-[50dvh] pb-10 text-center text-ink">
      <Silk className="absolute inset-x-0 top-[4dvh] -z-10 h-[42dvh] w-full" thickness={0.16} />
      <h1 className="display text-5xl sm:text-7xl">החוט הזה לא מוביל לשום מקום</h1>
      <p className="mt-5 text-lg text-ink-soft">ייתכן שהפריט נמחק, או שאין לך הרשאה אליו.</p>
      <Link href="/" className="btn-primary mt-8">לדף הבית</Link>
    </main>
  );
};

export default NotFound;
