import { ageFrom } from "@/lib/dates";
import { scoreMatch } from "@/lib/matching";
import { cn } from "@/lib/utils";
import { MatchReasons } from "@/components/matches/MatchReasons";
import { Portrait } from "@/components/ui/Portrait";
import { Silk } from "@/components/ui/Silk";
import { exampleMen, exampleWomen } from "./examples";

const card = "absolute rounded-3xl bg-white p-5 shadow-[0_30px_70px_-34px_rgb(70_40_60/0.35)] sm:p-6";

// Rises from his card, ties the loop of the logo above both, and comes down into hers.
const pairPath = "M27 37C28 22 40 4 54 3S62 10 56 14 54 21 64 17 90 6 94 28";

type PersonCardProps = { person: (typeof exampleMen)[number]; className: string };

const PersonCard = ({ person, className }: PersonCardProps) => {
  return (
    <div className={cn(card, "flex items-center gap-4", className)}>
      <Portrait name={person.firstName} gender={person.gender} className="size-14 text-2xl sm:size-16 sm:text-3xl" />
      <div>
        <p className="text-xl sm:text-2xl">{person.firstName}, {ageFrom(person.dateOfBirth)}</p>
        <p className="text-[15px] text-ink-soft">{person.line}</p>
      </div>
    </div>
  );
};

// Two real cards of the product, tied by the ribbon of the logo.
export const HeroPair = () => {
  const woman = exampleWomen[0];
  const man = exampleMen[1];
  const result = scoreMatch(man, woman);

  return (
    <figure className="relative isolate h-[27rem] sm:h-[34rem]">
      <Silk path={pairPath} thickness={0.075} className="absolute inset-x-[4%] top-0 -z-10 h-[62%] w-[92%] sm:h-[68%]" />
      <PersonCard person={woman} className="start-0 top-[36%] sm:top-[39%]" />
      <PersonCard person={man} className="end-0 top-[54%]" />
      {result && (
        <div className={cn(card, "start-4 bottom-0 flex items-center gap-4 sm:start-10 sm:bottom-2 sm:gap-5")}>
          <span className="text-4xl leading-none font-light text-accent-deep sm:text-5xl">{result.score}</span>
          <div className="max-w-60"><MatchReasons criteria={result.criteria} warnings={result.warnings} /></div>
        </div>
      )}
      <figcaption className="sr-only">דוגמה להתאמה במערכת. האנשים מומצאים.</figcaption>
    </figure>
  );
};
