import { Link } from "@/i18n/navigation";
import { Logo } from "@/components/ui/Logo";
import { SiteFooter } from "./SiteFooter";

type TextPageProps = {
  title: string;
  intro: string;
  sections: { title: string; text: string }[];
};

export const TextPage = ({ title, intro, sections }: TextPageProps) => {
  return (
    <>
      <header className="field mt-2 bg-wine text-cream sm:mt-4">
        <div className="mx-auto max-w-2xl px-5 pt-6 pb-12">
          <Link href="/" className="inline-block">
            <Logo alt="Matchic, לדף הבית" />
          </Link>
          <h1 className="display mt-12 text-5xl sm:text-7xl">{title}</h1>
          <p className="mt-4 text-lg">{intro}</p>
        </div>
      </header>
      <main className="mx-auto max-w-2xl px-5 pt-3 pb-16">
        {sections.map((s) => (
          <section key={s.title} className="mt-9">
            <h2 className="text-2xl">{s.title}</h2>
            <p className="mt-2">{s.text}</p>
          </section>
        ))}
        <p className="mt-9">
          לשאלות ולבקשות: <Link href="/#contact" className="link">יצירת קשר</Link>
        </p>
      </main>
      <SiteFooter />
    </>
  );
};
