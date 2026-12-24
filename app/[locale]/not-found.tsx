import { Link } from "@/i18n/navigation";
import { Still } from "@/components/ui/Still";

const NotFound = () => {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center bg-blush px-5 py-10 text-center text-ink">
      <Still name="phones" className="h-auto w-[min(70vw,24rem)]" />
      <h1 className="display mt-6 text-6xl sm:text-8xl">אין קו</h1>
      <p className="mt-4 text-lg">העמוד לא נמצא. ייתכן שהפריט נמחק, או שאין לך הרשאה אליו.</p>
      <Link href="/" className="btn-primary mt-8">לדף הבית</Link>
    </main>
  );
};

export default NotFound;
