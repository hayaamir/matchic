import { Link } from "@/i18n/navigation";

export const SiteFooter = () => {
  return (
    <footer className="border-t">
      <div className="mx-auto flex max-w-6xl flex-wrap justify-between gap-4 px-4 py-8 text-[15px] text-ink-soft sm:px-8">
        <span>© {new Date().getFullYear()} Matchic. כל הזכויות שמורות</span>
        <nav className="flex gap-6" aria-label="קישורי תחתית">
          <Link href="/privacy" className="hover:text-ink">פרטיות</Link>
          <Link href="/accessibility" className="hover:text-ink">נגישות</Link>
          <Link href="/#contact" className="hover:text-ink">יצירת קשר</Link>
        </nav>
      </div>
    </footer>
  );
};
