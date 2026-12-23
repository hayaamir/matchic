"use client";

import { useState } from "react";

import { addMatchNoteAction } from "@/lib/actions/matches.actions";
import { useAction } from "@/components/ui/useAction";

export const NoteForm = ({ matchId }: { matchId: string }) => {
  const [text, setText] = useState("");
  const { isPending, run } = useAction();

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        run(() => addMatchNoteAction(matchId, text), () => setText(""));
      }}
    >
      <textarea value={text} onChange={(e) => setText(e.target.value)} rows={3} maxLength={2000} required aria-label="הערה ליומן" placeholder="מה נאמר בשיחה? מה התברר?" className="control" />
      <button className="btn-line mt-2" disabled={isPending || !text.trim()}>הוספה ליומן</button>
    </form>
  );
};
