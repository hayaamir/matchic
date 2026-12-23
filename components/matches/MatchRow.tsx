import { Link } from "@/i18n/navigation";
import { ageFrom } from "@/lib/schema";
import { relativeDay } from "@/lib/dates";
import type { MatchListItem } from "@/lib/dal/matches/getMatches.dal";
import { StageBadge } from "@/components/ui/Badge";
import { Portrait } from "@/components/ui/Portrait";

type MatchRowProps = { match: MatchListItem; userId: string };

export const MatchRow = ({ match, userId }: MatchRowProps) => {
  const { candidateA: man, candidateB: woman } = match;
  const partner = [match.userA, match.userB].find((u) => u.id !== userId);

  return (
    <Link href={`/matches/${match.id}`} className="flex items-center gap-3 px-4 py-3 hover:bg-paper">
      <span className="flex -space-x-3 -space-x-reverse">
        <Portrait name={man.firstName} gender="male" photoId={man.candidateImages[0]?.id} className="border-2 border-white" />
        <Portrait name={woman.firstName} gender="female" photoId={woman.candidateImages[0]?.id} className="border-2 border-white" />
      </span>
      <span className="min-w-0 flex-1">
        <b className="block truncate">{man.firstName} {man.lastName} ו{woman.firstName} {woman.lastName}</b>
        <span className="block truncate text-sm text-ink-muted">
          {ageFrom(man.dateOfBirth)} ו-{ageFrom(woman.dateOfBirth)}
          {partner && ` · עם ${partner.name}`} · {relativeDay(match.updatedAt)}
        </span>
      </span>
      <StageBadge stage={match.stage} />
    </Link>
  );
};
