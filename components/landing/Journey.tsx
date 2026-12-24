import { cn } from "@/lib/utils";
import { Still } from "@/components/ui/Still";

const stages = [
  { title: "רעיון", text: "שני שמות שעלו לך בראש באמצע הלילה. פותחים הצעה, והיא לא תישכח עד הבוקר.", tone: "bg-silver" },
  { title: "הוצע", text: "שולחים את הכרטיס בוואטסאפ בלחיצה, בלי פרטי קשר ובלי ההערות שלך.", tone: "bg-accent-soft" },
  { title: "בבירורים", text: "כל טלפון נרשם ביומן: עם מי דיברת, מה נאמר, ולמי הבטחת לחזור מחר.", tone: "bg-accent-tint" },
  { title: "בפגישות", text: "תזכורת למחרת לשאול את שני הצדדים איך היה. אפשר גם ישר ליומן Google.", tone: "bg-blush" },
  { title: "לחיים!", text: "מזל טוב! הכרטיסים מתעדכנים לבד, וההצלחה נשמרת אצלך.", tone: "bg-wine text-cream" },
];

export const Journey = () => {
  return (
    <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {stages.map((stage, i) => {
        const isLast = i === stages.length - 1;
        return (
          <li key={stage.title} className={cn("flex min-h-52 flex-col justify-between gap-8 rounded-[2rem] p-6", stage.tone, isLast && "relative overflow-hidden sm:col-span-2 sm:min-h-72 sm:p-9 lg:col-span-4")}>
            <h3 className={cn("text-4xl", isLast && "display text-6xl sm:text-8xl")}>{stage.title}</h3>
            <p className={cn("text-lg", isLast && "max-w-64")}>{stage.text}</p>
            {isLast && <Still name="cups" className="pointer-events-none absolute end-4 top-5 h-auto w-1/2 max-w-sm max-sm:w-40 max-sm:-end-3" />}
          </li>
        );
      })}
    </ol>
  );
};
