const stages = [
  { title: "רעיון", text: "שני שמות שעלו לך בראש באמצע הלילה. פותחים הצעה, והיא לא תישכח עד הבוקר." },
  { title: "הוצע", text: "שולחים את הכרטיס בוואטסאפ בלחיצה, בלי פרטי קשר ובלי ההערות שלך." },
  { title: "בבירורים", text: "כל טלפון נרשם ביומן: עם מי דיברת, מה נאמר, ולמי הבטחת לחזור מחר." },
  { title: "בפגישות", text: "תזכורת למחרת לשאול את שני הצדדים איך היה. אפשר גם ישר ליומן Google." },
  { title: "מאורסים", text: "מזל טוב! הכרטיסים מתעדכנים לבד, וההצלחה נשמרת אצלך." },
];

export const Journey = () => {
  return (
    <ol className="grid lg:grid-cols-5">
      {stages.map((stage, i) => {
        const isLast = i === stages.length - 1;
        return (
          <li key={stage.title} className="relative border-s border-accent-tint ps-7 pb-10 last:pb-0 lg:border-s-0 lg:border-t lg:ps-0 lg:pe-8 lg:pt-8 lg:pb-0">
            <span aria-hidden="true" className={`absolute -start-[7px] top-2 size-[13px] rounded-full border border-accent-deep lg:start-0 lg:-top-[7px] ${isLast ? "bg-accent-deep" : "bg-white"}`} />
            <h3 className="text-2xl">{stage.title}</h3>
            <p className="mt-2 text-ink-soft">{stage.text}</p>
          </li>
        );
      })}
    </ol>
  );
};
