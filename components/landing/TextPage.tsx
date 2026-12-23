import { Link } from "@/i18n/navigation";
import { SiteFooter } from "./SiteFooter";

type TextPageProps = {
  title: string;
  intro: string;
  sections: { title: string; text: string }[];
};

export const TextPage = ({ title, intro, sections }: TextPageProps) => {
  return (
    <>
      <header className="bg-wine text-cream">
        <div className="mx-auto max-w-2xl px-5 pt-6 pb-12">
          <Link href="/" className="inline-block">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo-light.png" alt="Matchic, לדף הבית" width={126} height={42} />
          </Link>
          <h1 className="mt-10 text-5xl sm:text-6xl">{title}</h1>
          <p className="mt-4 text-lg text-cream/85">{intro}</p>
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
