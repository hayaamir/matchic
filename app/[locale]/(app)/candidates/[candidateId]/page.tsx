import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { Pencil } from "lucide-react";

import { Link } from "@/i18n/navigation";
import { ageFrom } from "@/lib/dates";
import { shareText } from "@/lib/shareText";
import { getCurrentUser } from "@/lib/dal/session/getCurrentUser.dal";
import { getCandidate } from "@/lib/dal/candidates/getCandidate.dal";
import { getMatches } from "@/lib/dal/matches/getMatches.dal";
import { getTasks } from "@/lib/dal/tasks/getTasks.dal";
import { PrintButton, ReviewBanner, ShareButton } from "@/components/candidates/CardActions";
import { OwnerPanel } from "@/components/candidates/OwnerPanel";
import { PhotoGallery } from "@/components/candidates/PhotoGallery";
import { ProfileDetails } from "@/components/candidates/ProfileDetails";
import { MatchRow } from "@/components/matches/MatchRow";
import { TaskForm } from "@/components/tasks/TaskForm";
import { TaskList } from "@/components/tasks/TaskList";
import { StatusBadge } from "@/components/ui/Badge";
import { Portrait } from "@/components/ui/Portrait";

export const metadata: Metadata = { title: "כרטיס משודך" };

type Props = { params: Promise<{ candidateId: string }> };

const CandidatePage = async ({ params }: Props) => {
  const user = await getCurrentUser();
  if (!user) redirect("/he/login");
  const { candidateId } = await params;
  const candidate = await getCandidate(user.id, candidateId);
  if (!candidate) notFound();

  const isOwner = candidate.access === "owner";
  const [matches, allTasks] = await Promise.all([
    getMatches(user.id, candidate.id),
    isOwner ? getTasks(user.id) : [],
  ]);
  const tasks = allTasks.filter((t) => t.candidate?.id === candidate.id);
  const name = `${candidate.firstName} ${candidate.lastName}`.trim();

  return (
    <>
      {isOwner && candidate.needsReview && <ReviewBanner id={candidate.id} />}
      {!isOwner && (
        <p className="mb-6 rounded-2xl bg-sage-soft px-5 py-4 text-sage">
          {candidate.access === "full"
            ? `הכרטיס שייך ל${candidate.owner?.name}${candidate.owner?.phone ? `, ${candidate.owner.phone}` : ""}. הוא פתוח לך כי ההיכרות אושרה.`
            : "תצוגה מקדימה. שם משפחה, פרטי קשר, בירורים ותמונות ייפתחו אחרי שתאשרי את הבקשה."}
        </p>
      )}

      <header className="mb-8 flex flex-wrap items-center gap-5">
        <Portrait name={candidate.firstName} gender={candidate.gender} photoId={candidate.candidateImages[0]?.id} className="size-24 text-4xl" />
        <div className="min-w-0 flex-1">
          <h1 className="display text-5xl break-words sm:text-6xl">{name}</h1>
          <p className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-ink-soft">
            <span>{[ageFrom(candidate.dateOfBirth), candidate.city].filter(Boolean).join(" · ")}</span>
            {candidate.phone && <a href={`tel:${candidate.phone}`} dir="ltr" className="link">{candidate.phone}</a>}
            {candidate.email && <a href={`mailto:${candidate.email}`} dir="ltr" className="link">{candidate.email}</a>}
            <StatusBadge status={candidate.status} />
          </p>
        </div>
      </header>
      {isOwner && (
        <div className="no-print mb-9 flex flex-wrap gap-2">
          <Link href={`/candidates/${candidate.id}/suggestions`} className="btn-primary">מציאת התאמות</Link>
          <Link href={`/network?for=${candidate.id}`} className="btn-line">חיפוש ברשת</Link>
          <Link href={`/candidates/${candidate.id}/edit`} className="btn-line"><Pencil size={16} aria-hidden="true" /> עריכה</Link>
          <ShareButton text={shareText(candidate)} />
          <PrintButton />
        </div>
      )}

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1fr_20rem]">
        <div className="grid content-start gap-9">
          <PhotoGallery candidateId={candidate.id} photoIds={candidate.candidateImages.map((i) => i.id)} name={candidate.firstName} editable={isOwner} />
          <ProfileDetails candidate={candidate} />
          <section className="no-print border-t pt-6">
            <h2 className="mb-3 text-2xl">הצעות</h2>
            {matches.length === 0 ? (
              <p className="text-ink-muted">עוד אין הצעות.</p>
            ) : (
              <ul className="divide-y overflow-hidden rounded-3xl border bg-white">
                {matches.map((m) => <li key={m.id}><MatchRow match={m} userId={user.id} /></li>)}
              </ul>
            )}
          </section>
          {isOwner && (
            <section className="no-print border-t pt-6">
              <h2 className="mb-3 text-2xl">משימות</h2>
              <TaskForm candidateId={candidate.id} />
              <TaskList tasks={tasks} />
            </section>
          )}
        </div>
        {isOwner && (
          <OwnerPanel id={candidate.id} status={candidate.status} privateNotes={candidate.privateNotes} networkVisible={candidate.networkVisible} tags={candidate.tags} />
        )}
      </div>
    </>
  );
};

export default CandidatePage;
