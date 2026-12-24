import { cn } from "@/lib/utils";
import { labelOf, stageOptions, statusOptions } from "@/lib/labels";
import type { CandidateStatus, MatchStage } from "@/lib/schema";

const tones = {
  rose: "bg-blush text-ink",
  sage: "bg-sage-soft text-sage",
  amber: "bg-accent-tint text-ink",
  violet: "bg-wine text-cream",
  gray: "bg-silver text-ink",
};

const statusTone: Record<CandidateStatus, keyof typeof tones> = {
  active: "rose",
  in_inquiry: "amber",
  in_date: "sage",
  found_match: "violet",
  on_hold: "gray",
};
const stageTone: Record<MatchStage, keyof typeof tones> = {
  idea: "gray",
  offered: "rose",
  inquiries: "amber",
  dating: "sage",
  engaged: "violet",
  declined: "gray",
};

type BadgeProps = { tone: keyof typeof tones; children: React.ReactNode };

export const Badge = ({ tone, children }: BadgeProps) => {
  return (
    <span className={cn("inline-flex w-fit rounded-full px-2.5 py-0.5 text-[13px] font-semibold whitespace-nowrap", tones[tone])}>
      {children}
    </span>
  );
};

export const StatusBadge = ({ status }: { status: CandidateStatus }) => {
  return <Badge tone={statusTone[status]}>{labelOf(statusOptions, status)}</Badge>;
};

export const StageBadge = ({ stage }: { stage: MatchStage }) => {
  return <Badge tone={stageTone[stage]}>{labelOf(stageOptions, stage)}</Badge>;
};
