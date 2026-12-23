import { Link } from "@/i18n/navigation";
import { Silk } from "@/components/ui/Silk";

const NotFound = () => {
  return (
    <main className="relative isolate flex min-h-dvh flex-col items-center justify-center overflow-hidden bg-wine px-5 text-center text-cream">
      <Silk className="absolute inset-0 -z-10 size-full opacity-40" />
      <h1 className="text-5xl sm:text-7xl">החוט הזה לא מוביל לשום מקום</h1>
      <p className="mt-5 text-lg text-cream/85">ייתכן שהפריט נמחק, או שאין לך הרשאה אליו.</p>
      <Link href="/" className="btn-cream mt-8">לדף הבית</Link>
    </main>
  );
};

export default NotFound;
