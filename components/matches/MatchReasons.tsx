import { criterionLabels } from "@/lib/matching";
import type { CriterionResult } from "@/lib/matching";

type MatchReasonsProps = { criteria: CriterionResult[]; warnings?: string[] };

const names = (list: CriterionResult[]) => list.map((c) => criterionLabels[c.key]).join(", ");

export const MatchReasons = ({ criteria, warnings = [] }: MatchReasonsProps) => {
  const known = criteria.filter((c) => c.score !== null);
  const good = known.filter((c) => c.score! >= 0.8);
  const partial = known.filter((c) => c.score! >= 0.4 && c.score! < 0.8);
  const poor = known.filter((c) => c.score! < 0.4);
  const missing = criteria.filter((c) => c.score === null && c.key !== "height");

  return (
    <div className="space-y-0.5 text-[15px]">
      {good.length > 0 && <p className="text-sage"><b>מתאים:</b> {names(good)}</p>}
      {partial.length > 0 && <p className="text-ink-soft"><b>חלקי:</b> {names(partial)}</p>}
      {poor.length > 0 && <p className="text-danger"><b>פחות מתאים:</b> {names(poor)}</p>}
      {warnings.map((w) => <p key={w} className="text-accent-deep"><b>לברר:</b> {w}</p>)}
      {missing.length > 0 && <p className="text-ink-muted">חסר מידע: {names(missing)}</p>}
    </div>
  );
};
