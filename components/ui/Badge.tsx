import { cn } from "@/lib/utils";
import { labelOf, stageOptions, statusOptions } from "@/lib/labels";
import type { CandidateStatus, MatchStage } from "@/lib/schema";

const tones = {
  rose: "bg-accent-soft text-accent-deep",
  sage: "bg-sage-soft text-sage",
  amber: "bg-[#fbf1dc] text-[#7d5a12]",
  violet: "bg-[#eeebf4] text-[#5f5480]",
  gray: "bg-[#f1edeb] text-ink-soft",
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
    <span className={cn("inline-flex w-fit rounded-full px-2.5 py-0.5 text-[13px] font-medium whitespace-nowrap", tones[tone])}>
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
