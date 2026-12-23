const stages = [
  { title: "רעיון", text: "שני שמות שעלו לך בראש באמצע הלילה. פותחים הצעה, והיא לא תישכח עד הבוקר." },
  { title: "הוצע", text: "שולחים את הכרטיס בוואטסאפ בלחיצה, בלי פרטי קשר ובלי ההערות שלך." },
  { title: "בבירורים", text: "כל טלפון נרשם ביומן: עם מי דיברת, מה נאמר, ולמי הבטחת לחזור מחר." },
  { title: "בפגישות", text: "קובעים לעצמך תזכורת למחרת, לשאול את שני הצדדים איך היה. אפשר גם ישר ליומן Google." },
  { title: "מאורסים", text: "מזל טוב! הכרטיסים מתעדכנים לבד, וההצלחה נשמרת אצלך." },
];

export const Journey = () => {
  return (
    <ol className="journey relative mx-auto max-w-4xl">
      <svg viewBox="0 0 100 500" preserveAspectRatio="none" fill="none" aria-hidden="true" className="absolute inset-y-0 start-0 h-full w-16 md:start-1/2 md:w-40 md:translate-x-1/2">
        <path d="M50 0C50 40 10 50 12 90S92 150 88 195 8 250 14 300 90 350 84 400 50 460 50 500" stroke="var(--mc-accent-tint)" strokeWidth="6" vectorEffect="non-scaling-stroke" />
        <path className="journey-thread" d="M50 0C50 40 10 50 12 90S92 150 88 195 8 250 14 300 90 350 84 400 50 460 50 500" stroke="var(--mc-accent-deep)" strokeWidth="6" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
      </svg>
      {stages.map((stage, i) => (
        <li key={stage.title} className={`relative py-9 ps-24 md:w-1/2 md:py-6 md:ps-0 ${i % 2 ? "md:ms-auto md:ps-28" : "md:pe-28"}`}>
          <h3 className="font-display text-4xl font-bold sm:text-5xl">{stage.title}</h3>
          <p className="mt-2 text-lg text-ink-soft">{stage.text}</p>
        </li>
      ))}
    </ol>
  );
};
